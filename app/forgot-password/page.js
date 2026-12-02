import Link from 'next/link';
import { recoveryEnabled } from '../../lib/account-security.mjs';

export const dynamic = 'force-dynamic';

export default async function ForgotPassword({ searchParams }) {
  const query = await searchParams;
  return <main className="login-area">
    <section className="panel login-card">
      <h1>Reset your password</h1>
      {query.invalid === '1' && <p className="notice" role="alert">This reset link is invalid or has expired. Request a new one below.</p>}
      {query.sent === '1' ? <p role="status">If your operator account has a recovery email on file, a reset link will be sent to it.</p>
        : recoveryEnabled() ? <form method="post" action="/api/auth" className="stack">
          <input type="hidden" name="intent" value="forgot" />
          <label>Username<input name="username" autoComplete="username" required maxLength={64} /></label>
          <button className="primary">Email a reset link</button>
        </form> : <p>Contact your Speed Monitoring administrator to reset your password. Email recovery is unavailable.</p>}
      <p><Link href="/login">Back to sign in</Link></p>
    </section>
  </main>;
}
