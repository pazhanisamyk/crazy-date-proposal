import { NextRequest, NextResponse } from 'next/server';
import { createProposal } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const date = typeof body?.date === 'string' ? body.date.trim() : '';
    const time = typeof body?.time === 'string' ? body.time.trim() : '';
    const vibes = Array.isArray(body?.vibes)
      ? body.vibes.filter((v: unknown): v is string => typeof v === 'string' && v.trim().length > 0)
      : [];
    const note = typeof body?.note === 'string' ? body.note : '';

    if (!date || !time || vibes.length === 0) {
      return NextResponse.json(
        { error: 'Date, time, and at least one selected vibe are required.' },
        { status: 400 }
      );
    }

    const result = await createProposal({ date, time, vibes, note });
    return NextResponse.json({
      success: true,
      savedToDb: result.savedToDb,
      proposal: result.record,
      dbMessage: result.savedToDb ? 'Saved to MongoDB Atlas' : result.dbStatus.message,
    });
  } catch (error) {
    console.error('POST /api/proposals error:', error);
    return NextResponse.json({ error: 'Failed to record proposal' }, { status: 500 });
  }
}
