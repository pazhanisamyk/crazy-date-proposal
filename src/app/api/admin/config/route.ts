import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getSiteConfigWithStatus, resetSiteConfig, saveSiteConfig } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { config, dbStatus } = await getSiteConfigWithStatus();
    return NextResponse.json({ config, dbStatus });
  } catch (error) {
    console.error('GET /api/admin/config error:', error);
    return NextResponse.json({ error: 'Failed to load configuration' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const saved = await saveSiteConfig(body?.config ?? body);
    return NextResponse.json({ success: true, config: saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save configuration';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    if (body?.action === 'reset') {
      const config = await resetSiteConfig();
      return NextResponse.json({ success: true, config });
    }
    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to reset configuration';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
