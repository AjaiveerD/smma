import { NextRequest, NextResponse } from 'next/server';
import resend from '@/lib/resend';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'Resend API key not configured' }, { status: 500 });
  }

  const { leadId, campaignId, subject, body } = await request.json();

  if (!leadId || !subject || !body) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
  });

  if (!lead) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }

  // Replace variables in the body
  let personalizedBody = body
    .replace(/{{firstName}}/g, lead.firstName || '')
    .replace(/{{lastName}}/g, lead.lastName || '')
    .replace(/{{company}}/g, lead.company || '')
    .replace(/{{personalizedLine}}/g, lead.personalizedLine || '');

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: lead.email,
      subject: subject,
      html: personalizedBody.replace(/\n/g, '<br>'),
    });

    if (error) {
      console.error('Resend Error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Log the email in the database
    const emailRecord = await prisma.email.create({
      data: {
        leadId,
        campaignId,
        subject,
        body: personalizedBody,
        resendId: data?.id,
        status: 'SENT',
      },
    });

    await prisma.lead.update({
      where: { id: leadId },
      data: { status: 'EMAILED' },
    });

    return NextResponse.json({ success: true, emailId: emailRecord.id });
  } catch (error: any) {
    console.error('Email Sending Error:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
