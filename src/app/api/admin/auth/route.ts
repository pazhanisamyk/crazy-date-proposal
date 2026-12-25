import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getConfiguredAdminPassword,
  isAdminAuthenticated,
  verifyAdminPassword,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const passwordConfigured = Boolean(getConfiguredAdminPassword());
  return NextResponse.json({ authenticated, passwordConfigured });
}

export async function POST(request: NextRequest) {
  try {
    if (!getConfiguredAdminPassword()) {
      return NextResponse.json(
        { error: 'ADMIN_PASSWORD is not configured in .env file.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!password || !verifyAdminPassword(password)) {
      return NextResponse.json({ error: 'Invalid admin password.' }, { status: 401 });
    }

    const isHttps =
      request.nextUrl.protocol === 'https:' ||
      request.headers.get('x-forwarded-proto') === 'https';

    const token = createSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('POST /api/admin/auth error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
