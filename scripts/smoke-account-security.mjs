import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { authenticator } from '../lib/account-security.mjs';

const { SMOKE_URL: base, SMOKE_PASSWORD: original, SMOKE_MAILPIT_URL: mailpit, SMOKE_FIXTURES: fixtures } = process.env;
assert.ok(base && original && mailpit && fixtures === 'explicitly-disposable', 'Use a disposable app, database and Mailpit inbox');

const username = 'smoke';
const password = 'New disposable password for the integration test';
const cookie = (response, name) => response.headers.getSetCookie().find((value) => value.startsWith(name + '='))?.split(';')[0];
const session = (response) => cookie(response, 'midpoint_speed_session');
const challenge = (response) => cookie(response, 'midpoint_speed_challenge');
const get = (path, auth) => fetch(base + path, { redirect: 'manual', headers: auth ? { Cookie: auth } : {} });
const submit = (values, auth, origin = base) => fetch(base + '/api/auth', {
  method: 'POST', redirect: 'manual', body: new URLSearchParams(values),
  headers: { Origin: origin, ...(auth ? { Cookie: auth } : {}) }
});
const login = (secret) => submit({ username, password: secret });
const location = (response) => {
  assert.equal(response.status, 303);
  const url = new URL(response.headers.get('location'), base);
  return url.pathname + url.search;
};
const verify = (auth, code, emailCode) => submit({ intent: 'verify', code, ...(emailCode ? { emailCode } : {}) }, auth);

async function mail(subject) {
  for (let i = 0; i < 40; i++) {
    const list = await (await fetch(mailpit + '/api/v1/messages')).json();
    const message = list.messages?.find((item) => item.Subject.includes(subject));
    if (message) return (await (await fetch(mailpit + '/api/v1/message/' + message.ID)).json()).Text;
    await wait(250);
  }
  assert.fail('Timed out waiting for ' + subject);
}

assert.match(await (await get('/login')).text(), /Forgot password\?/);
assert.equal((await submit({ intent: 'forgot', username }, null, 'https://invalid.example')).status, 403);
assert.equal((await get('/api/export')).status, 401);
assert.equal(location(await submit({ intent: 'forgot', username: 'unknown-operator' })), '/forgot-password?sent=1');

const first = await login(original);
assert.equal(location(first), '/authenticator');
const pending = challenge(first);
assert.ok(pending);
assert.equal((await get('/api/export', pending)).status, 401);
const setup = await (await get('/authenticator', pending)).text();
const seed = setup.match(/<code>([A-Z2-7]+)<\/code>/)?.[1];
assert.ok(seed);
assert.match(setup, /data:image\/png;base64,/);
const totp = authenticator(username, seed);
const code = (offset = 0) => totp.generate({ timestamp: Date.now() + offset });
const emailCode = (await mail('authenticator setup')).match(/setup code is (\d{8})/)?.[1];
assert.ok(emailCode);
assert.equal(location(await verify(pending, code(), emailCode === '11111111' ? '22222222' : '11111111')), '/authenticator?error=1');

const acceptedCode = code();
const enrolled = await verify(pending, acceptedCode, emailCode);
assert.equal(location(enrolled), '/');
const oldSession = session(enrolled);
assert.equal((await get('/api/export', oldSession)).status, 200);
assert.equal(location(await verify(pending, acceptedCode, emailCode)), '/authenticator?error=1');
const next = challenge(await login(original));
assert.equal(location(await verify(next, acceptedCode)), '/authenticator?error=1');

assert.equal(location(await submit({ intent: 'forgot', username })), '/forgot-password?sent=1');
const reset = new URL((await mail('Reset your')).match(/https?:\/\/[^\s]+\/reset-password\?token=[A-Za-z0-9_-]+/)[0]);
const token = reset.searchParams.get('token');
assert.match(await (await get(reset.pathname + reset.search)).text(), /Choose a new password/);
const resetForm = { intent: 'reset', token, password, confirm: password };
assert.match(location(await submit({ ...resetForm, confirm: 'mismatch' })), /error=1/);
const concurrent = await Promise.all([submit(resetForm), submit(resetForm)]);
assert.deepEqual(concurrent.map(location).sort(), ['/forgot-password?invalid=1', '/login?reset=1']);
assert.equal((await get('/api/export', oldSession)).status, 401);
assert.equal(location(await login(original)), '/login?error=1');

const afterReset = await login(password);
assert.equal(location(afterReset), '/authenticator');
const afterPending = challenge(afterReset);
const prompt = await (await get('/authenticator', afterPending)).text();
assert.match(prompt, /Authenticator code/);
assert.doesNotMatch(prompt, /Setup key/);
assert.equal((await get('/api/export', afterPending)).status, 401);
const currentCode = code() !== acceptedCode ? code() : code(30000);
const verified = await verify(afterPending, currentCode);
assert.equal(location(verified), '/');
assert.equal((await get('/api/export', session(verified))).status, 200);
console.log('Passed isolated account security smoke: SMTP reset, single-use concurrency, session revocation, email-verified authenticator enrolment, OTP replay refusal and 2FA after reset.');
