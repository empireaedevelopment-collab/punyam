import { NextRequest, NextResponse } from 'next/server';

function getBackendUrl(): string {
  const explicit = (process.env.DJANGO_BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;

  const agoraUpstream = (process.env.AGORA_TOKEN_UPSTREAM_URL || '').trim();
  if (agoraUpstream) {
    try {
      return new URL(agoraUpstream).origin;
    } catch {
      // Ignore invalid URL
    }
  }

  return '';
}

function getValidAuthHeader(request: NextRequest): string | null {
  const auth = (request.headers.get('authorization') || '').trim();
  if (!auth) return null;
  const match = /^Bearer\s+(.+)$/i.exec(auth);
  if (match) {
    const token = match[1].trim();
    if (!token || token === 'undefined' || token === 'null') {
      return null;
    }
  }
  return auth;
}

function buildForwardHeaders(authHeader: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }
  return headers;
}

function isTokenNotValidResponse(status: number, data: unknown): boolean {
  if (status !== 401 || !data || typeof data !== 'object') return false;
  const record = data as Record<string, unknown>;
  if (record.code === 'token_not_valid') return true;
  if (
    typeof record.detail === 'string' &&
    record.detail.toLowerCase().includes('token not valid')
  ) {
    return true;
  }
  return false;
}

async function forwardWithStaleTokenRetry(
  url: string,
  method: 'GET' | 'POST',
  authHeader: string | null,
  serializedBody?: string
): Promise<{ status: number; data: unknown }> {
  const init = (auth: string | null): RequestInit => ({
    method,
    headers: buildForwardHeaders(auth),
    cache: 'no-store',
    ...(serializedBody !== undefined ? { body: serializedBody } : {}),
  });

  const res = await fetch(url, init(authHeader));
  const data = await res.json();

  // DRF SimpleJWT rejects expired/stale Bearer tokens with 401 token_not_valid
  // even on endpoints that allow unauthenticated access (e.g. POST /bookings/).
  // If a stale Bearer token was sent and rejected, retry once without it; if the
  // endpoint actually requires authentication (401/403), keep the original 401.
  if (authHeader && isTokenNotValidResponse(res.status, data)) {
    const retryRes = await fetch(url, init(null));
    const retryData = await retryRes.json();
    if (retryRes.status !== 401 && retryRes.status !== 403) {
      return { status: retryRes.status, data: retryData };
    }
  }

  return { status: res.status, data };
}

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json(
      { error: 'DJANGO_BACKEND_URL is not configured' },
      { status: 500 }
    );
  }

  const { path } = await ctx.params;
  const pathStr = path.join('/');
  // Preserve trailing slash for Django REST Framework
  const url = `${backendUrl}/api/${pathStr}/`;

  try {
    const body = await request.json();
    const authHeader = getValidAuthHeader(request);
    const result = await forwardWithStaleTokenRetry(
      url,
      'POST',
      authHeader,
      JSON.stringify(body)
    );
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach backend server' }, { status: 502 });
  }
}

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json(
      { error: 'DJANGO_BACKEND_URL is not configured' },
      { status: 500 }
    );
  }

  const { path } = await ctx.params;
  const pathStr = path.join('/');
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();
  const url = `${backendUrl}/api/${pathStr}/${queryString ? `?${queryString}` : ''}`;

  try {
    const authHeader = getValidAuthHeader(request);
    const result = await forwardWithStaleTokenRetry(url, 'GET', authHeader);
    return NextResponse.json(result.data, {
      status: result.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to reach backend server' }, { status: 502 });
  }
}
