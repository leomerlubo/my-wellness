import { Auth } from '@auth/core';
import Google from '@auth/core/providers/google';

const normalizeEmail = email => typeof email === 'string' ? email.trim().toLowerCase() : '';
export const allowed = email => {
  const normalized = normalizeEmail(email);
  return !!normalized && (process.env.ALLOWED_EMAIL || '').split(',').map(normalizeEmail).includes(normalized);
};
export const configured = () => Boolean(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.ALLOWED_EMAIL && process.env.WELLNESS_OWNER_ID && process.env.WELLNESS_LEGACY_EMAIL);

// The original account retains its existing database key. Every other Google
// account has a distinct, stable key derived from Google's verified subject.
export function ownerFor(email, googleSub) {
  if (!allowed(email)) return null;
  if (normalizeEmail(email) === normalizeEmail(process.env.WELLNESS_LEGACY_EMAIL)) {
    return process.env.WELLNESS_OWNER_ID || null;
  }
  return typeof googleSub === 'string' && googleSub ? 'google:' + googleSub : null;
}

function config() {
  return {
    basePath: '/api/auth',
    trustHost: true,
    secret: process.env.AUTH_SECRET,
    session: { strategy: 'jwt' },
    providers: [Google({clientId:process.env.AUTH_GOOGLE_ID,clientSecret:process.env.AUTH_GOOGLE_SECRET,authorization:{params:{prompt:'select_account'}}})],
    callbacks: {
      signIn: ({profile}) => profile?.email_verified === true && !!profile?.sub && allowed(profile.email),
      jwt: ({token, account, profile}) => {
        if (account?.provider === 'google' && profile?.email_verified === true && allowed(profile.email)) {
          token.googleSub = profile.sub;
          token.email = normalizeEmail(profile.email);
        }
        return token;
      },
      session: ({session, token}) => {
        const id = ownerFor(token.email, token.googleSub);
        if (!id) return {...session, user: undefined};
        return {...session, user: {...session.user, email: normalizeEmail(token.email), id}};
      }
    }
  };
}
export function authHandler(req) {
  if (!configured()) return Response.json({error:'Authentication configuration is incomplete.'},{status:503});
  return Auth(req,config());
}
export async function currentUser(req) {
  if (!configured()) return null;
  const url = new URL('/api/auth/session',req.url);
  const response = await Auth(new Request(url,{headers:{cookie:req.headers.get('cookie')||''}}),config());
  if (!response.ok) return null;
  const session = await response.json();
  return session?.user?.id && allowed(session.user.email) ? session.user : null;
}
