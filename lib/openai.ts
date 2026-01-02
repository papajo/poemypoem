import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export async function generatePoem(input: string, style?: string, length?: string): Promise<string> {
  const prompt = `Create a beautiful, world-class poem based on the following input: "${input}".
${style ? `Style: ${style}.` : ''}
${length ? `Length: ${length}.` : ''}
Make it creative, engaging, and emotionally resonant. Return only the poem, no additional commentary.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a world-class poet who creates beautiful, meaningful poetry. Your poems are creative, emotionally resonant, and use vivid imagery.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.8,
    max_tokens: 1000,
  });

  return response.choices[0]?.message?.content || 'Unable to generate poem.';
}

export async function generateStory(input: string, genre?: string, ageGroup?: string, length?: string): Promise<string> {
  const prompt = `Create a captivating, world-class story based on the following input: "${input}".
${genre ? `Genre: ${genre}.` : ''}
${ageGroup ? `Target age group: ${ageGroup}.` : ''}
${length ? `Length: ${length}.` : ''}
Make it engaging, well-structured, with interesting characters and a compelling narrative. Return only the story, no additional commentary.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a world-class storyteller who creates engaging, well-crafted stories. Your stories have compelling narratives, interesting characters, and vivid descriptions.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.8,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || 'Unable to generate story.';
}

export async function generateColoringBook(input: string, theme?: string, complexity?: string): Promise<{ description: string; scenes: string[] }> {
  const prompt = `Create a kids coloring book concept based on: "${input}".
${theme ? `Theme: ${theme}.` : ''}
${complexity ? `Complexity: ${complexity}.` : ''}
Provide a description of the coloring book and 5-8 scene descriptions that would be suitable for children to color. Each scene should be simple, fun, and age-appropriate.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a creative designer who creates fun, age-appropriate coloring book concepts for children. Your designs are simple, engaging, and suitable for kids.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.9,
    max_tokens: 1500,
  });

  const content = response.choices[0]?.message?.content || '';
  
  // Parse the response to extract description and scenes
  const lines = content.split('\n').filter(line => line.trim());
  const description = lines.find(line => line.toLowerCase().includes('description') || line.length > 50) || lines[0] || '';
  
  const scenes: string[] = [];
  let currentScene = '';
  
  for (const line of lines) {
    if (line.match(/^scene \d+|^\d+\.|^page \d+/i) || (line.length < 100 && line.length > 20)) {
      if (currentScene) scenes.push(currentScene);
      currentScene = line.replace(/^(scene \d+|^\d+\.|^page \d+):?\s*/i, '').trim();
    } else if (currentScene && line.trim()) {
      currentScene += ' ' + line.trim();
    }
  }
  if (currentScene) scenes.push(currentScene);
  
  // If parsing failed, create default structure
  if (scenes.length === 0) {
    scenes.push(...content.split('\n').filter(line => line.trim() && line.length > 20).slice(0, 8));
  }

  return {
    description: description || `A fun coloring book based on: ${input}`,
    scenes: scenes.length > 0 ? scenes : [
      `A simple scene featuring ${input}`,
      `Another fun scene with ${input}`,
      `A playful scene about ${input}`,
    ],
  };
}

export async function refineContent(
  originalContent: string,
  feedback: string,
  contentType: 'poem' | 'story' | 'coloring_book'
): Promise<string> {
  let prompt: string;
  
  if (contentType === 'coloring_book') {
    prompt = `The user provided the following coloring book (in JSON format) and feedback. Please refine and improve it based on the feedback.

Original coloring book:
${originalContent}

User feedback:
${feedback}

Please provide the improved version in the same JSON format with "description" and "scenes" array. Return only the JSON, no additional commentary.`;
  } else {
    prompt = `The user provided the following ${contentType} and feedback. Please refine and improve it based on the feedback.

Original ${contentType}:
${originalContent}

User feedback:
${feedback}

Please provide the improved version that addresses the feedback while maintaining the essence of the original. Return only the refined ${contentType}, no additional commentary.`;
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: contentType === 'coloring_book'
          ? 'You are an expert editor who refines coloring books based on user feedback. Always return valid JSON with "description" and "scenes" array.'
          : `You are an expert editor who refines ${contentType}s based on user feedback while maintaining their original essence and improving them.`,
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || originalContent;
}

