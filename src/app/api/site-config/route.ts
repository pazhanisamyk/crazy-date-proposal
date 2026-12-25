import { NextResponse } from 'next/server';
import { getSiteConfigWithStatus } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { config, dbStatus } = await getSiteConfigWithStatus();
    return NextResponse.json({
      config,
      dbConnected: dbStatus.connected,
    });
  } catch (error) {
    console.error('GET /api/site-config error:', error);
    return NextResponse.json({ error: 'Failed to load site configuration' }, { status: 500 });
  }
}
