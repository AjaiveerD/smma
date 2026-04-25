import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import resend from '@/lib/resend';

export async function POST(request: NextRequest) {
  const { id } = await request.json(); // Campaign ID

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      steps: { orderBy: { order: 'asc' } },
      leads: {
        where: {
            status: { in: ['PENDING', 'IN_PROGRESS'] },
            lead: { status: { notIn: ['UNSUBSCRIBED', 'BOUNCED'] } }
        },
        include: { lead: true }
      }
    }
  });

  if (!campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
  }

  const results = [];
  const now = new Date();

  for (const campaignLead of campaign.leads) {
    const lead = campaignLead.lead;
    const currentStep = campaign.steps.find(s => s.order === campaignLead.currentStepOrder);

    if (!currentStep) continue;

    // Check delay if it's not the first step
    if (campaignLead.lastSentAt && currentStep.delayDays > 0) {
        const waitTime = currentStep.delayDays * 24 * 60 * 60 * 1000;
        if (now.getTime() - new Date(campaignLead.lastSentAt).getTime() < waitTime) {
            results.push({ email: lead.email, status: 'SKIPPED_DELAY' });
            continue;
        }
    }

    let personalizedBody = currentStep.body
      .replace(/{{firstName}}/g, lead.firstName || '')
      .replace(/{{lastName}}/g, lead.lastName || '')
      .replace(/{{company}}/g, lead.company || '')
      .replace(/{{personalizedLine}}/g, lead.personalizedLine || '');

    // Add unsubscribe link
    const unsubscribeUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/leads/unsubscribe?id=${lead.id}`;
    personalizedBody += `<br><br><p style="font-size: 12px; color: #666;">If you'd like to stop receiving these emails, <a href="${unsubscribeUrl}">unsubscribe here</a>.</p>`;

    try {
      const { data, error } = await resend.emails.send({
        from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
        to: lead.email,
        subject: currentStep.subject,
        html: personalizedBody.replace(/\n/g, '<br>'),
      });

      if (error) throw error;

      const nextStepOrder = campaignLead.currentStepOrder + 1;
      const hasMoreSteps = campaign.steps.some(s => s.order === nextStepOrder);

      // Update campaign lead status
      await prisma.campaignLead.update({
        where: { id: campaignLead.id },
        data: {
            status: hasMoreSteps ? 'IN_PROGRESS' : 'COMPLETED',
            currentStepOrder: nextStepOrder,
            lastSentAt: now
        }
      });

      await prisma.email.create({
        data: {
          leadId: lead.id,
          campaignId: campaign.id,
          campaignStepId: currentStep.id,
          subject: currentStep.subject,
          body: personalizedBody,
          resendId: data?.id,
          status: 'SENT',
        }
      });

      await prisma.lead.update({
        where: { id: lead.id },
        data: { status: 'IN_CAMPAIGN' }
      });

      results.push({ email: lead.email, status: 'SUCCESS', step: currentStep.order });
    } catch (err: any) {
        console.error(`Failed to send to ${lead.email}:`, err);
        results.push({ email: lead.email, status: 'FAILED', error: err.message });
    }
  }

  // Update campaign status
  const pendingLeadsCount = await prisma.campaignLead.count({
    where: {
        campaignId: id,
        status: { in: ['PENDING', 'IN_PROGRESS'] }
    }
  });

  await prisma.campaign.update({
    where: { id },
    data: { status: pendingLeadsCount === 0 ? 'COMPLETED' : 'ACTIVE' }
  });

  return NextResponse.json({ success: true, results });
}
