import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const { leads } = await request.json();

  if (!leads || !Array.isArray(leads)) {
    return NextResponse.json({ error: 'Invalid leads data' }, { status: 400 });
  }

  const savedLeads = [];

  for (const lead of leads) {
    try {
      const savedLead = await prisma.lead.upsert({
        where: { email: lead.email },
        update: {
          firstName: lead.firstName,
          lastName: lead.lastName,
          company: lead.company,
          title: lead.title,
          website: lead.website,
          location: lead.location,
          industry: lead.industry,
        },
        create: {
          email: lead.email,
          firstName: lead.firstName,
          lastName: lead.lastName,
          company: lead.company,
          title: lead.title,
          website: lead.website,
          location: lead.location,
          industry: lead.industry,
        },
      });
      savedLeads.push(savedLead);
    } catch (error) {
      console.error(`Error saving lead ${lead.email}:`, error);
    }
  }

  return NextResponse.json({ success: true, count: savedLeads.length });
}

export async function GET() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(leads);
}
