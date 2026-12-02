import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import nodemailer from 'nodemailer';
import { Secret, TOTP } from 'otpauth';
import { database, initialize, transaction } from './db.mjs';
import { operatorRecord } from './operator-record.mjs';

export const challengeCookie = 'midpoint_speed_challenge';
export const challengeSeconds = 600;
export const mfaRequired = (operator) => process.env.OPERATOR_MFA_REQUIRED === 'true' || operator?.mfaRequired === true;
export const recoveryEnabled = () => Boolean(process.env.OPERATOR_SMTP_URL && process.env.OPERATOR_MAIL_FROM);
export const digest = (value) => createHash('sha256').update(value).digest('hex');
const randomToken = () => randomBytes(32).toString('base64url');
export const validToken = (token) => typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);

export async function accountState(username) {
  await initialize();
  const { rows } = await database().query('SELECT * FROM operator_security WHERE username = $1', [username]);
  return rows[0];
}

export function effectiveCredential(record, state) {
  if (!record) return null;
  return state?.base_hash === digest(record.credential) && state.password_hash
    ? state.password_hash : record.credential;
}

function key(purpose) {
  const secret = process.env.OPERATOR_TOTP_SECRET;
  if (!secret || secret.length < 32) throw new Error('OPERATOR_TOTP_SECRET must be at least 32 characters');
  return createHmac('sha256', secret).update(purpose).digest();
}

function encryptSeed(seed) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key('operator-totp-v1'), iv);
  const ciphertext = Buffer.concat([cipher.update(seed, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64url');
}

function decryptSeed(encrypted) {
  const data = Buffer.from(encrypted, 'base64url');
  const cipher = createDecipheriv('aes-256-gcm', key('operator-totp-v1'), data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]).toString('utf8');
}

export function authenticator(username, seed) {
  return new TOTP({ issuer: 'Midpoint Speed Monitoring', label: username, secret: Secret.fromBase32(seed) });
}

async function sendAccountMail(to, subject, message) {
  const options = new URL(process.env.OPERATOR_SMTP_URL);
  const secure = options.protocol === 'smtps:';
  if (!secure && options.protocol !== 'smtp:') throw new Error('Invalid operator SMTP protocol');
  const transport = nodemailer.createTransport({
    host: options.hostname,
    port: options.port ? Number(options.port) : secure ? 465 : 587,
    secure,
    requireTLS: !secure,
    auth: options.username ? { user: decodeURIComponent(options.username), pass: decodeURIComponent(options.password) } : undefined,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000
  });
  await transport.sendMail({ from: process.env.OPERATOR_MAIL_FROM, to, subject, text: message });
}

async function lockAccount(client, username) {
  await client.query('INSERT INTO operator_security (username) VALUES ($1) ON CONFLICT DO NOTHING', [username]);
  const { rows } = await client.query('SELECT * FROM operator_security WHERE username = $1 FOR UPDATE', [username]);
  return rows[0];
}

export async function beginChallenge(username, credential) {
  const record = await operatorRecord(username);
  const token = randomToken();
  const initial = await transaction(async (client) => {
    const state = await lockAccount(client, username);
    if (effectiveCredential(record, state) !== credential || state.otp_blocked_until > new Date()) return null;
    if (!state.totp_seed && (!record.email || !recoveryEnabled() || state.enrollment_sent_at > new Date(Date.now() - 60000))) return null;
    const enrollment = state.totp_seed ? null : {
      code: String(randomInt(10000000, 100000000)),
      seed: encryptSeed(new Secret({ size: 20 }).base32)
    };
    await client.query(`UPDATE operator_security SET challenge_hash = $2, challenge_credential = $3,
      challenge_expires = now() + interval '10 minutes', enrollment_seed = $4, enrollment_code = $5, enrollment_email = $6,
      enrollment_sent_at = CASE WHEN $4::text IS NULL THEN enrollment_sent_at ELSE now() END WHERE username = $1`,
    [username, digest(token), digest(credential), enrollment?.seed ?? null,
      enrollment ? createHmac('sha256', key('operator-enrollment-v1')).update(token + enrollment.code).digest('hex') : null, enrollment ? record.email : null]);
    return { enrollment };
  });
  if (!initial) return null;
  if (initial.enrollment) {
    try {
      await sendAccountMail(record.email, 'Midpoint Speed Monitoring authenticator setup',
        `Your setup code is ${initial.enrollment.code}. Enter it with the code from your authenticator app within 10 minutes.`);
    } catch {
      console.error('Operator authenticator setup email failed');
      return null;
    }
  }
  return token;
}

async function challengeState(token) {
  if (!validToken(token)) return null;
  await initialize();
  const { rows } = await database().query(
    'SELECT * FROM operator_security WHERE challenge_hash = $1 AND challenge_expires > now()', [digest(token)]);
  return rows[0];
}

export async function challengeDetails(token) {
  const state = await challengeState(token);
  if (!state || state.otp_blocked_until > new Date()) return null;
  const record = await operatorRecord(state.username);
  const credential = effectiveCredential(record, state);
  if (!credential || state.challenge_credential !== digest(credential) || (state.enrollment_seed && state.enrollment_email !== record.email)) return null;
  return { username: state.username, seed: state.enrollment_seed ? decryptSeed(state.enrollment_seed) : null };
}

export async function completeChallenge(token, code, emailCode) {
  if (!/^\d{6}$/.test(code ?? '')) return null;
  const pending = await challengeState(token);
  if (!pending) return null;
  return transaction(async (client) => {
    const state = await lockAccount(client, pending.username);
    const record = await operatorRecord(state.username);
    const credential = effectiveCredential(record, state);
    const now = Date.now();
    if (!credential || state.challenge_hash !== digest(token) || state.challenge_credential !== digest(credential) ||
        state.challenge_expires <= now || state.otp_blocked_until > now) return null;
    const seed = state.totp_seed ?? state.enrollment_seed;
    const delta = authenticator(state.username, decryptSeed(seed)).validate({ token: code, timestamp: now, window: 1 });
    const step = delta === null ? null : Math.floor(now / 30000) + delta;
    const emailProof = state.totp_seed || (state.enrollment_email === record.email &&
      timingSafeEqual(Buffer.from(state.enrollment_code, 'hex'),
        createHmac('sha256', key('operator-enrollment-v1')).update(token + (emailCode ?? '')).digest()));
    if (!emailProof || step === null || (state.last_totp_step !== null && step <= Number(state.last_totp_step))) {
      const failures = state.otp_blocked_until ? 1 : state.otp_failures + 1;
      await client.query(`UPDATE operator_security SET otp_failures = $2,
        otp_blocked_until = CASE WHEN $2 >= 5 THEN now() + interval '10 minutes' END WHERE username = $1`,
      [state.username, failures]);
      return null;
    }
    await client.query(`UPDATE operator_security SET totp_seed = $2, last_totp_step = $3, challenge_hash = NULL,
      enrollment_seed = NULL, enrollment_code = NULL, enrollment_email = NULL, otp_failures = 0, otp_blocked_until = NULL WHERE username = $1`,
    [state.username, seed, step]);
    return { username: state.username, credential, factor: seed };
  });
}

export async function requestReset(username) {
  if (!recoveryEnabled()) return;
  const record = await operatorRecord(username);
  if (!record?.email) return;
  await initialize();
  const token = randomToken();
  const created = await transaction(async (client) => {
    const state = await lockAccount(client, username);
    if (state.reset_sent_at > new Date(Date.now() - 120000)) return false;
    await client.query(`UPDATE operator_security SET reset_hash = $2, reset_base_hash = $3,
      reset_email = $4, reset_expires = now() + interval '20 minutes', reset_sent_at = now() WHERE username = $1`,
    [username, digest(token), digest(record.credential), record.email]);
    return true;
  });
  if (!created) return;
  const link = new URL('/reset-password', process.env.PUBLIC_ORIGIN);
  link.searchParams.set('token', token);
  try {
    await sendAccountMail(record.email, 'Reset your Midpoint Speed Monitoring password',
      `Open this link within 20 minutes to choose a new password:\n\n${link}\n\nIf you did not request a reset, ignore this email.`);
  } catch {
    console.error('Operator password reset email failed');
  }
}

export async function consumeReset(token, passwordHash) {
  if (!validToken(token)) return false;
  await initialize();
  return transaction(async (client) => {
    const { rows } = await client.query(
      'SELECT * FROM operator_security WHERE reset_hash = $1 AND reset_expires > now() FOR UPDATE', [digest(token)]);
    const state = rows[0];
    if (!state) return false;
    const record = await operatorRecord(state.username);
    if (!record?.email || state.reset_email !== record.email || state.reset_base_hash !== digest(record.credential)) return false;
    await client.query(`UPDATE operator_security SET password_hash = $2, base_hash = $3, reset_hash = NULL,
      challenge_hash = NULL, enrollment_seed = NULL, enrollment_code = NULL, enrollment_email = NULL WHERE username = $1`,
    [state.username, passwordHash, state.reset_base_hash]);
    return true;
  });
}
