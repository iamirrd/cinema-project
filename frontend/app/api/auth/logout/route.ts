import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const DJANGO_API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8100/api';

export async function POST(request: NextRequest) {
  const jar = await cookies();
  const accessToken = jar.get('access_token')?.value;

  // Best-effort call to Django to clear the server session
  if (accessToken) {
    await fetch(`${DJANGO_API}/users/logout/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }).catch(() => {});
  }

  const response = NextResponse.json({ message: 'success' });

  response.cookies.set('access_token', '', { maxAge: 0, path: '/' });
  response.cookies.set('refresh_token', '', { maxAge: 0, path: '/' });
  response.cookies.set('username', '', { maxAge: 0, path: '/' });

  return response;
}
