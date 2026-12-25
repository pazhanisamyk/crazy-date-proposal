import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteAllProposals, getProposals } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { proposals, dbStatus } = await getProposals();
    return NextResponse.json({ proposals, dbStatus });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load proposals';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const deletedCount = await deleteAllProposals();
    return NextResponse.json({ success: true, deletedCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to clear stored proposals';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
