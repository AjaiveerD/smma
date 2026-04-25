import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const leadId = searchParams.get('id');

  if (!leadId) {
    return new NextResponse('Missing lead ID', { status: 400 });
  }

  try {
    await prisma.lead.update({
      where: { id: leadId },
      data: { status: 'UNSUBSCRIBED' },
    });

    // Also stop all pending campaign leads for this person
    await prisma.campaignLead.updateMany({
      where: { leadId },
      data: { status: 'STOPPED' },
    });

    return new NextResponse('<h1>Unsubscribed successfully</h1><p>You will no longer receive emails from us.</p>', {
      headers: { 'Content-Type': 'text/html' },
    });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return new NextResponse('Error processing unsubscribe request', { status: 500 });
  }
}
