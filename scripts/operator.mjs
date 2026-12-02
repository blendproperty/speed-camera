import { randomBytes, scryptSync } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';

const [, , username, operation, email] = process.argv;
if (!username || !/^[a-z0-9][a-z0-9._-]{1,63}$/.test(username) || !['add', 'remove', 'email', 'require-mfa', 'reset-authenticator'].includes(operation)) {
  throw new Error('Usage: node scripts/operator.mjs USERNAME add|remove|email|require-mfa|reset-authenticator [EMAIL]');
}
const file = process.env.OPERATORS_FILE;
if (!file) throw new Error('Set OPERATORS_FILE to a private writable path');
let users = Object.create(null);
try {
  users = Object.assign(users, JSON.parse(await readFile(file, 'utf8')));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const previous = Object.hasOwn(users, username) ? users[username] : null;
if ((email !== undefined || operation === 'email') && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email ?? '')) {
  throw new Error('A single valid operator email is required');
}
if (operation === 'reset-authenticator') {
  if (!previous?.email || (process.env.OPERATOR_MFA_REQUIRED !== 'true' && previous.mfaRequired !== true)) {
    throw new Error('A verified recovery email and required two-factor authentication are needed to reset an authenticator');
  }
  const { database, initialize } = await import('../lib/db.mjs');
  try {
    await initialize();
    await database().query(`UPDATE operator_security SET totp_seed = NULL, last_totp_step = NULL,
      challenge_hash = NULL, enrollment_seed = NULL, enrollment_code = NULL, enrollment_email = NULL,
      enrollment_sent_at = NULL, otp_failures = 0, otp_blocked_until = NULL WHERE username = $1`, [username]);
  } finally {
    await database().end();
  }
} else if (operation === 'require-mfa') {
  if (!previous?.email || !process.env.OPERATOR_SMTP_URL || !process.env.OPERATOR_MAIL_FROM ||
      (process.env.OPERATOR_TOTP_SECRET?.length ?? 0) < 32) {
    throw new Error('Configure a verified operator email, SMTP sender and TOTP encryption key before requiring two-factor authentication');
  }
  users[username] = { ...previous, mfaRequired: true };
  await save();
} else if (operation === 'email') {
  if (!previous) throw new Error('Operator does not exist');
  const record = typeof previous === 'string' ? { credential: previous } : previous;
  users[username] = { ...record, email };
  await save();
} else if (operation === 'add') {
  const password = randomBytes(24).toString('base64url');
  const salt = randomBytes(16).toString('hex');
  const credential = salt + ':' + scryptSync(password, salt, 64).toString('hex');
  const recoveryEmail = email ?? previous?.email;
  users[username] = recoveryEmail ? { credential, email: recoveryEmail, ...(previous?.mfaRequired ? { mfaRequired: true } : {}) } : credential;
  await save();
  console.log(password);
} else {
  delete users[username];
  await save();
}

async function save() {
  const temp = file + '.' + randomBytes(8).toString('hex');
  await writeFile(temp, JSON.stringify(users), { mode: 0o600, flag: 'wx' });
  await rename(temp, file);
}
