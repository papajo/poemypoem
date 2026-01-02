import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import db from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const contentId = parseInt(params.id);
    if (isNaN(contentId)) {
      return NextResponse.json({ error: 'Invalid content ID' }, { status: 400 });
    }

    // Check if content belongs to user
    const content = db.prepare('SELECT * FROM content WHERE id = ? AND user_id = ?').get(contentId, decoded.userId);
    if (!content) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    // Toggle favorite
    db.prepare('UPDATE content SET is_favorite = NOT is_favorite WHERE id = ?').run(contentId);

    const updated = db.prepare('SELECT is_favorite FROM content WHERE id = ?').get(contentId) as { is_favorite: number };

    return NextResponse.json({
      is_favorite: updated.is_favorite === 1,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

