import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import prisma from '@/lib/prisma';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 });
  }

  const { leadIds } = await request.json();

  if (!leadIds || !Array.isArray(leadIds)) {
    return NextResponse.json({ error: 'Invalid lead IDs' }, { status: 400 });
  }

  const leads = await prisma.lead.findMany({
    where: { id: { in: leadIds } },
  });

  const results = [];

  for (const lead of leads) {
    try {
      const prompt = `Write a short, professional, and personalized one-sentence opening line for a cold email to ${lead.firstName} ${lead.lastName} who works as ${lead.title} at ${lead.company}.
      Context: ${lead.industry ? `They are in the ${lead.industry} industry.` : ''} ${lead.location ? `Based in ${lead.location}.` : ''}
      The goal is to show we've done our research. Don't be overly formal, but stay professional. Keep it under 20 words.
      Do not include the subject line or the rest of the email. Just the opening sentence.`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
      });

      const personalizedLine = response.choices[0].message.content?.trim();

      await prisma.lead.update({
        where: { id: lead.id },
        data: { personalizedLine },
      });

      results.push({ id: lead.id, personalizedLine });
    } catch (error: any) {
      console.error(`Error generating line for ${lead.email}:`, error);
    }
  }

  return NextResponse.json({ success: true, results });
}
