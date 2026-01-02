import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, getUserById, updateUserCredits } from '@/lib/auth';
import { generateStory } from '@/lib/openai';
import db from '@/lib/db';
import { z } from 'zod';

const generateSchema = z.object({
  input: z.string().min(1),
  genre: z.string().optional(),
  ageGroup: z.string().optional(),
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
    const { input, genre, ageGroup, length } = generateSchema.parse(body);

    // Generate story
    const story = await generateStory(input, genre, ageGroup, length);

    // Deduct credit
    updateUserCredits(user.id, user.credits - 1);

    // Save to database
    const result = db.prepare(`
      INSERT INTO content (user_id, type, input_text, generated_content, metadata)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      user.id,
      'story',
      input,
      story,
      JSON.stringify({ genre, ageGroup, length })
    );

    return NextResponse.json({
      id: result.lastInsertRowid,
      content: story,
      credits_remaining: user.credits - 1,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Error generating story:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

