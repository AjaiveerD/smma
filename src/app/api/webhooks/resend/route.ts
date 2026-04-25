import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, data } = body;

  // Resend webhook events
  // data.email_id contains the original resend ID

  if (type === 'email.opened' || type === 'email.clicked') {
      const status = type === 'email.opened' ? 'OPENED' : 'CLICKED';
      await prisma.email.updateMany({
          where: { resendId: data.email_id },
          data: { status }
      });
  }

  if (type === 'email.bounced') {
      const email = await prisma.email.findUnique({
          where: { resendId: data.email_id }
      });
      if (email) {
          await prisma.lead.update({
              where: { id: email.leadId },
              data: { status: 'BOUNCED' }
          });
      }
  }

  return NextResponse.json({ received: true });
}
