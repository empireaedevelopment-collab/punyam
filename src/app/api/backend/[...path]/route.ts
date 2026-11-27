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

function buildForwardHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const auth = request.headers.get('authorization');
  if (auth) {
    headers['Authorization'] = auth;
  }
  return headers;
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
    const res = await fetch(url, {
      method: 'POST',
      headers: buildForwardHeaders(request),
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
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
    const res = await fetch(url, {
      method: 'GET',
      headers: buildForwardHeaders(request),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Failed to reach backend server' }, { status: 502 });
  }
}
