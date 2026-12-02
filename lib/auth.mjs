import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { accountState, effectiveCredential, mfaRequired } from './account-security.mjs';
import { operatorRecord } from './operator-record.mjs';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';

const derive = promisify(scrypt);
export const sessionName = 'midpoint_speed_session';
export const sessionDuration = 8 * 60 * 60;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64)).toString('hex');
}

export async function authenticate(username, password) {
  const operator = await operatorRecord(username);
  const state = operator ? await accountState(username) : null;
  const record = effectiveCredential(operator, state);
  const [salt, hash] = (record ?? '0'.repeat(32) + ':' + '0'.repeat(128)).split(':');
  const got = await derive(password, salt, 64);
  return timingSafeEqual(got, Buffer.from(hash, 'hex')) && record ? { credential: record, needsMfa: mfaRequired(operator) || Boolean(state?.totp_seed) } : null;
}

function sign(payload, credential, factor) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  return createHmac('sha256', secret).update(payload + ':' + credential + (factor ? ':' + factor : '')).digest('base64url');
}

export function issueSession(username, credential, factor) {
  const session = {
    username,
    mfa: Boolean(factor),
    expires: Math.floor(Date.now() / 1000) + sessionDuration,
    csrf: randomBytes(24).toString('base64url')
  };
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
  return payload + '.' + sign(payload, credential, factor);
}

export async function currentSession() {
  const token = (await cookies()).get(sessionName)?.value;
  if (!token || token.length > 1000) return null;
  const [payload, signature, extra] = token.split('.');
  if (!signature || extra !== undefined) return null;
  let data;
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  } catch {
    return null;
  }
  if (!data || !validUsername(data.username) || typeof data.csrf !== 'string' ||
      !Number.isSafeInteger(data.expires) || data.expires <= Date.now() / 1000) return null;
  const operator = await operatorRecord(data.username);
  if (!operator) return null;
  const state = await accountState(data.username);
  if ((mfaRequired(operator) || state?.totp_seed || data.mfa) && (data.mfa !== true || !state?.totp_seed)) return null;
  const credential = effectiveCredential(operator, state);
  const expected = Buffer.from(sign(payload, credential, state?.totp_seed));
  const supplied = Buffer.from(signature);
  return expected.length === supplied.length && timingSafeEqual(expected, supplied) ? data : null;
}

export function validUsername(username) {
  return typeof username === 'string' && /^[a-z0-9][a-z0-9._-]{1,63}$/.test(username);
}

export function sameOrigin(request) {
  const configured = process.env.PUBLIC_ORIGIN;
  return !!configured && request.headers.get('origin') === new URL(configured).origin;
}

export async function readForm(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded' ||
      !request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 8192) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  } finally {
    reader.releaseLock();
  }
}
