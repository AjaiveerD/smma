import prisma from '@/lib/prisma';
import { Users, Send, CheckCircle, Clock, MousePointer2 } from 'lucide-react';
import Link from 'next/link';

export default async function DashboardPage() {
  const [
    leadCount,
    campaignCount,
    emailCount,
    pendingLeads,
    recentLeads,
    activeCampaigns,
    openCount
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.campaign.count(),
    prisma.email.count(),
    prisma.campaignLead.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
    prisma.lead.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
    prisma.campaign.findMany({
        where: { status: 'ACTIVE' },
        take: 3,
        include: { _count: { select: { leads: true } } }
    }),
    prisma.email.count({ where: { status: 'OPENED' } })
  ]);

  const stats = [
    { name: 'Total Leads', value: leadCount, icon: Users, color: 'text-blue-600' },
    { name: 'Sent Emails', value: emailCount, icon: Send, color: 'text-purple-600' },
    { name: 'Opens', value: openCount, icon: MousePointer2, color: 'text-green-600' },
    { name: 'Queue', value: pendingLeads, icon: Clock, color: 'text-yellow-600' },
  ];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg bg-gray-50 ${stat.color}`}>
                  <Icon size={24} />
                </div>
                {stat.name === 'Opens' && emailCount > 0 && (
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">
                        {Math.round((openCount / emailCount) * 100)}% Rate
                    </span>
                )}
              </div>
              <p className="text-sm text-gray-500 font-medium">{stat.name}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Recent Leads</h2>
            <Link href="/dashboard/leads" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-4">
            {recentLeads.map((lead: any) => (
                <div key={lead.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                        <p className="font-medium text-sm">{lead.firstName} {lead.lastName}</p>
                        <p className="text-xs text-gray-500">{lead.company}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                        lead.status === 'UNSUBSCRIBED' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                        {lead.status}
                    </span>
                </div>
            ))}
            {recentLeads.length === 0 && <p className="text-sm text-gray-400 italic">No leads found.</p>}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Active Campaigns</h2>
            <Link href="/dashboard/campaigns" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-4">
            {activeCampaigns.map((campaign: any) => (
                <div key={campaign.id} className="p-4 border rounded-lg bg-blue-50/50">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-sm text-blue-900">{campaign.name}</h3>
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Active</span>
                    </div>
                    <div className="flex gap-4 text-xs text-blue-700">
                        <span>{campaign._count.leads} Leads</span>
                        <span>•</span>
                        <span>Started {new Date(campaign.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            ))}
            {activeCampaigns.length === 0 && <p className="text-sm text-gray-400 italic">No active campaigns.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
