import Link from 'next/link';
import { cookies } from 'next/headers';
import QRCode from 'qrcode';
import { authenticator, challengeCookie, challengeDetails } from '../../lib/account-security.mjs';

export default async function Authenticator({ searchParams }) {
  const query = await searchParams;
  const challenge = await challengeDetails((await cookies()).get(challengeCookie)?.value);
  const qr = challenge?.seed
    ? await QRCode.toDataURL(authenticator(challenge.username, challenge.seed).toString(), { width: 200 })
    : null;
  return <main className="login-area">
    <section className="panel login-card">
      <h1>{qr ? 'Set up two-factor authentication' : 'Two-factor authentication'}</h1>
      {challenge ? <>
        {qr && <>
          <p>Scan the QR code with your authenticator app or enter the setup key manually.</p>
          <img src={qr} width="200" height="200" alt="Authenticator setup QR code" />
          <p>Setup key <code>{challenge.seed}</code></p>
        </>}
        {query.error === '1' && <p className="notice" role="alert">Check the codes and try again. If you already used the current authenticator code, wait for a new one.</p>}
        <form method="post" action="/api/auth" className="stack">
          <input type="hidden" name="intent" value="verify" />
          {qr && <label>Setup code from email<input name="emailCode" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} required /></label>}
          <label>Authenticator code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
          <button className="primary">Verify and sign in</button>
        </form>
      </> : <p>Start again from sign in. If you made several attempts, wait 10 minutes before trying again.</p>}
      <p><Link href="/login">Back to sign in</Link></p>
    </section>
  </main>;
}
