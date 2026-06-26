import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Notice from '@/models/Notice';
import { requireSession } from '@/lib/apiAuth';

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;

  await dbConnect();

  const audienceFilter =
    session.role === 'admin'
      ? {}
      : { audience: { $in: ['all', session.role === 'teacher' ? 'teachers' : 'students'] } };

  const notices = await Notice.find(audienceFilter)
    .populate('postedBy', 'name role')
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ notices });
}

export async function POST(request) {
  const { session, error } = await requireSession(['admin', 'teacher']);
  if (error) return error;

  try {
    const { title, body, audience } = await request.json();

    if (!title || !body) {
      return NextResponse.json({ error: 'Title and body are required.' }, { status: 400 });
    }

    await dbConnect();

    const notice = await Notice.create({
      title,
      body,
      audience: audience || 'all',
      postedBy: session.sub,
    });

    return NextResponse.json({ notice }, { status: 201 });
  } catch (err) {
    console.error('Create notice error:', err);
    return NextResponse.json({ error: 'Something went wrong while posting the notice.' }, { status: 500 });
  }
}
