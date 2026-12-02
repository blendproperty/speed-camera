import Link from 'next/link';
import { redirect } from 'next/navigation';
import { validToken } from '../../lib/account-security.mjs';

export default async function ResetPassword({ searchParams }) {
  const query = await searchParams;
  if (!validToken(query.token)) redirect('/forgot-password?invalid=1');
  return <main className="login-area">
    <section className="panel login-card">
      <h1>Choose a new password</h1>
      <p>Use at least 15 characters.</p>
      {query.error === '1' && <p className="notice" role="alert">Enter matching passwords between 15 and 128 characters.</p>}
      <form method="post" action="/api/auth" className="stack">
        <input type="hidden" name="intent" value="reset" />
        <input type="hidden" name="token" value={query.token} />
        <label>New password<input type="password" name="password" autoComplete="new-password" minLength={15} maxLength={128} required /></label>
        <label>Confirm password<input type="password" name="confirm" autoComplete="new-password" minLength={15} maxLength={128} required /></label>
        <button className="primary">Save password</button>
      </form>
      <p><Link href="/login">Back to sign in</Link></p>
    </section>
  </main>;
}
