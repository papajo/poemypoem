import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, getUserById, updateUserCredits } from '@/lib/auth';
import { generatePoem } from '@/lib/openai';
import db from '@/lib/db';
import { z } from 'zod';

const generateSchema = z.object({
  input: z.string().min(1),
  style: z.string().optional(),
  length: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const user = getUserById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check credits
    if (user.credits < 1) {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 403 });
    }

    const body = await request.json();
    const { input, style, length } = generateSchema.parse(body);

    // Generate poem
    const poem = await generatePoem(input, style, length);

    // Deduct credit
    updateUserCredits(user.id, user.credits - 1);

    // Save to database
    const result = db.prepare(`
      INSERT INTO content (user_id, type, input_text, generated_content, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      user.id,
      'poem',
      input,
      poem,
      JSON.stringify({ style, length })
    );

    return NextResponse.json({
      id: result.lastInsertRowid,
      content: poem,
      credits_remaining: user.credits - 1,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Error generating poem:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

