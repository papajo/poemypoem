import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import db from '@/lib/db';
import { z } from 'zod';

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  feedback: z.string().optional(),
});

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

    // Check if content exists
    const content = db.prepare('SELECT id FROM content WHERE id = ?').get(contentId);
    if (!content) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    const body = await request.json();
    const { rating, feedback } = reviewSchema.parse(body);

    // Insert review
    const result = db.prepare(`
      INSERT INTO reviews (content_id, user_id, rating, feedback)
      VALUES (?, ?, ?, ?)
    `).run(contentId, decoded.userId, rating, feedback || null);

    return NextResponse.json({
      id: result.lastInsertRowid,
      message: 'Review submitted successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

