import { after, NextResponse } from 'next/server';
import { authenticate, hashPassword, issueSession, readForm, sameOrigin, sessionDuration, sessionName, validUsername } from '../../../lib/auth.mjs';
import { beginChallenge, challengeCookie, challengeSeconds, completeChallenge, consumeReset, requestReset, validToken } from '../../../lib/account-security.mjs';

function redirect(path) {
  return NextResponse.redirect(new URL(path, process.env.PUBLIC_ORIGIN), 303);
}

function setCookie(response, name, value, maxAge) {
  response.cookies.set(name, value, {
    httpOnly: true, secure: new URL(process.env.PUBLIC_ORIGIN).protocol === 'https:',
    sameSite: 'strict', path: '/', maxAge
  });
  return response;
}

export async function POST(request) {
  if (!sameOrigin(request)) return new Response('Invalid origin', { status: 403 });
  const input = await readForm(request);
  if (!input) return new Response('Invalid form', { status: 400 });
  const username = (input.get('username') ?? '').trim().toLowerCase();
  const password = input.get('password');

  switch (input.get('intent')) {
    case 'forgot':
      if (validUsername(username)) after(async () => {
        try {
          await requestReset(username);
        } catch {
          console.error('Operator password reset request failed');
        }
      });
      return redirect('/forgot-password?sent=1');
    case 'reset': {
      const token = input.get('token');
      if (!validToken(token)) return redirect('/forgot-password?invalid=1');
      if (!password || password.length < 15 || password.length > 128 || password !== input.get('confirm')) {
        return redirect('/reset-password?token=' + token + '&error=1');
      }
      if (!await consumeReset(token, await hashPassword(password))) return redirect('/forgot-password?invalid=1');
      const response = setCookie(redirect('/login?reset=1'), sessionName, '', 0);
      return setCookie(response, challengeCookie, '', 0);
    }
    case 'verify': {
      const verified = await completeChallenge(request.cookies.get(challengeCookie)?.value, input.get('code'), input.get('emailCode'));
      if (!verified) return redirect('/authenticator?error=1');
      const response = setCookie(redirect('/'), sessionName,
        issueSession(verified.username, verified.credential, verified.factor), sessionDuration);
      return setCookie(response, challengeCookie, '', 0);
    }
    default: {
      const verified = validUsername(username) && password !== null && password.length <= 128
        ? await authenticate(username, password) : null;
      if (!verified) return redirect('/login?error=1');
      if (verified.needsMfa) {
        const token = await beginChallenge(username, verified.credential);
        if (!token) return redirect('/login?setup=1');
        const response = setCookie(redirect('/authenticator'), sessionName, '', 0);
        return setCookie(response, challengeCookie, token, challengeSeconds);
      }
      return setCookie(redirect('/'), sessionName, issueSession(username, verified.credential), sessionDuration);
    }
  }
}
