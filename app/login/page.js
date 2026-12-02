import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentSession } from '../../lib/auth.mjs';

export default async function Login({ searchParams }) {
  if (await currentSession()) redirect('/');
  const query = await searchParams;
  return <main className="login-area">
    <section className="panel login-card">
      <div className="brand"><span className="mark" aria-hidden="true">M</span><span>Midpoint<small>Speed monitoring</small></span></div>
      <h1>Operator sign in</h1>
      {query.error === '1' && <p className="notice" role="alert">Check your username and password.</p>}
      {query.reset === '1' && <p role="status">Password saved. Sign in with your new password.</p>}
      {query.setup === '1' && <p className="notice" role="alert">Two-factor sign-in could not start. Wait a minute and try again. If it persists, contact your administrator.</p>}
      <form method="post" action="/api/auth" className="stack">
        <label>Username<input name="username" autoComplete="username" required maxLength={64} /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={128} /></label>
        <button className="primary">Sign in</button>
      </form>
      <p><Link href="/forgot-password">Forgot password?</Link></p>
    </section>
  </main>;
}
