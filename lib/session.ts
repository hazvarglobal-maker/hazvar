import { getIronSession, IronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

export interface AdminSessionData {
  isAdmin: boolean;
  loginAt?: string;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET ?? 'INSECURE_PLACEHOLDER_CHANGE_ME_IN_PRODUCTION',
  cookieName: 'hazvar_admin_session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 hours
  },
};

export async function getAdminSession(): Promise<IronSession<AdminSessionData>> {
  const cookieStore = await cookies();
  return getIronSession<AdminSessionData>(cookieStore, sessionOptions);
}

export async function requireAdminSession(): Promise<AdminSessionData> {
  const session = await getAdminSession();
  if (!session.isAdmin) {
    throw new Error('UNAUTHORIZED');
  }
  return { isAdmin: true, loginAt: session.loginAt };
}
