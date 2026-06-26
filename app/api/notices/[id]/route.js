import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Notice from '@/models/Notice';
import { requireSession } from '@/lib/apiAuth';

export async function DELETE(request, { params }) {
  const { session, error } = await requireSession(['admin', 'teacher']);
  if (error) return error;

  await dbConnect();

  const notice = await Notice.findById(params.id);
  if (!notice) {
    return NextResponse.json({ error: 'Notice not found.' }, { status: 404 });
  }

  if (session.role !== 'admin' && notice.postedBy?.toString() !== session.sub) {
    return NextResponse.json({ error: "You can only remove notices you posted." }, { status: 403 });
  }

  await Notice.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
