import { NextRequest, NextResponse } from 'next/server';

const DJANGO_API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8100/api';

export async function POST(request: NextRequest) {
  const body = await request.json();

  const res = await fetch(`${DJANGO_API}/users/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  const response = NextResponse.json({ message: 'success', user: data.user });

  // Readable by JS — needed so client components can attach Authorization header
  response.cookies.set('access_token', data.access, {
    httpOnly: false,
    sameSite: 'strict',
    maxAge: 60 * 60 * 8, // 8 hours — matches SIMPLE_JWT ACCESS_TOKEN_LIFETIME
    path: '/',
  });

  // httpOnly — JS cannot touch this
  response.cookies.set('refresh_token', data.refresh, {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  response.cookies.set('username', data.user, {
    httpOnly: false,
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  return response;
}
