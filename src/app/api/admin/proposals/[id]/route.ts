import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteProposalById } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<'/api/admin/proposals/[id]'>
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await ctx.params;
    const deleted = await deleteProposalById(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete proposal';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
