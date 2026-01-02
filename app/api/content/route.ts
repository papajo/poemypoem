import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const favorite = searchParams.get('favorite');

    let query = 'SELECT * FROM content WHERE user_id = ?';
    const params: any[] = [decoded.userId];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    if (favorite === 'true') {
      query += ' AND is_favorite = 1';
    }

    query += ' ORDER BY created_at DESC LIMIT 50';

    const content = db.prepare(query).all(...params);

    return NextResponse.json({ content });
  } catch (error) {
    console.error('Error fetching content:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

