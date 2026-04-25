import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const campaigns = await prisma.campaign.findMany({
    include: {
      steps: {
        orderBy: { order: 'asc' }
      },
      _count: {
        select: { leads: true, emails: true }
      }
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(campaigns);
}

export async function POST(request: NextRequest) {
  const { name, steps, leadIds } = await request.json();

  if (!name || !steps || !Array.isArray(steps) || steps.length === 0) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  try {
    const campaign = await prisma.campaign.create({
      data: {
        name,
        steps: {
          create: steps.map((step: any, index: number) => ({
            order: index,
            subject: step.subject,
            body: step.body,
            delayDays: step.delayDays || 0,
          }))
        },
        leads: {
          create: leadIds?.map((leadId: string) => ({
            lead: { connect: { id: leadId } }
          })) || []
        }
      },
      include: {
        steps: true
      }
    });

    return NextResponse.json(campaign);
  } catch (error) {
    console.error('Campaign Creation Error:', error);
    return NextResponse.json({ error: 'Failed to create campaign' }, { status: 500 });
  }
}
