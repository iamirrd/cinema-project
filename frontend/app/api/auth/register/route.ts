import { NextRequest, NextResponse } from 'next/server';

const DJANGO_API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8100/api';

export async function POST(request: NextRequest) {
  const body = await request.json();

  const res = await fetch(`${DJANGO_API}/users/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  return NextResponse.json(data, { status: res.status });
}
