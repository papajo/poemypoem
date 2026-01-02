import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, getUserById, updateUserCredits } from '@/lib/auth';
import { refineContent } from '@/lib/openai';
import db from '@/lib/db';
import { z } from 'zod';

const refineSchema = z.object({
  feedback: z.string().min(1),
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

    const user = getUserById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check credits
    if (user.credits < 1) {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 403 });
    }

    const contentId = parseInt(params.id);
    if (isNaN(contentId)) {
      return NextResponse.json({ error: 'Invalid content ID' }, { status: 400 });
    }

    // Get original content
    const content = db.prepare('SELECT * FROM content WHERE id = ? AND user_id = ?').get(contentId, user.id) as {
      id: number;
      type: string;
      generated_content: string;
    } | undefined;

    if (!content) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    const body = await request.json();
    const { feedback } = refineSchema.parse(body);

    // Parse content for coloring books
    let contentToRefine = content.generated_content;
    let isJson = false;
    if (content.type === 'coloring_book') {
      try {
        const parsed = JSON.parse(content.generated_content);
        contentToRefine = JSON.stringify(parsed, null, 2);
        isJson = true;
      } catch {
        // Not JSON, use as is
      }
    }

    // Refine content
    const refined = await refineContent(
      contentToRefine,
      feedback,
      content.type as 'poem' | 'story' | 'coloring_book'
    );

    // Parse refined content for coloring books
    let refinedContent = refined;
    if (content.type === 'coloring_book') {
      try {
        const parsed = JSON.parse(refined);
        refinedContent = JSON.stringify(parsed);
      } catch {
        // If parsing fails, try to extract JSON from the response
        const jsonMatch = refined.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          refinedContent = jsonMatch[0];
        }
      }
    }

    // Deduct credit
    updateUserCredits(user.id, user.credits - 1);

    // Save fine-tuning data
    db.prepare(`
      INSERT INTO fine_tuning_data (content_id, user_id, original_content, edited_content, feedback)
      VALUES (?, ?, ?, ?, ?)
    `).run(contentId, user.id, content.generated_content, refinedContent, feedback);

    // Update content
    db.prepare('UPDATE content SET generated_content = ? WHERE id = ?').run(refinedContent, contentId);

    return NextResponse.json({
      content: content.type === 'coloring_book' ? JSON.parse(refinedContent) : refinedContent,
      credits_remaining: user.credits - 1,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Error refining content:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

