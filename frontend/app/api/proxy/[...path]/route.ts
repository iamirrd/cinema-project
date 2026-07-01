import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const DJANGO = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8100/api';

export const dynamic = 'force-dynamic';

async function handle(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await params;

  // Reconstruct the Django path with a trailing slash
  const djangoPath = '/' + path.filter(Boolean).join('/') + '/';
  const url = `${DJANGO}${djangoPath}`;

  // Use the Authorization header the browser already set (apiFetch adds it),
  // or fall back to reading the access_token cookie directly.
  const incomingAuth = req.headers.get('Authorization');
  const jar = await cookies();
  const cookieToken = jar.get('access_token')?.value;

  const headers: Record<string, string> = {};

  // Forward the original Content-Type (needed for multipart/form-data uploads)
  const incomingContentType = req.headers.get('Content-Type');
  if (incomingContentType) {
    headers['Content-Type'] = incomingContentType;
  }

  if (incomingAuth) {
    headers['Authorization'] = incomingAuth;
  } else if (cookieToken) {
    headers['Authorization'] = `Bearer ${cookieToken}`;
  }

  // Use arrayBuffer so binary bodies (image uploads) are forwarded intact
  let body: ArrayBuffer | undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'DELETE') {
    body = await req.arrayBuffer().catch(() => undefined);
  }

  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers,
      body,
    });

    const text = await upstream.text();
    const contentType = upstream.headers.get('Content-Type') ?? 'application/json';

    return new NextResponse(text, {
      status: upstream.status,
      headers: { 'Content-Type': contentType },
    });
  } catch {
    return NextResponse.json({ error: 'Could not reach API server' }, { status: 502 });
  }
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
