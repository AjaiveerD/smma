'use client';

import { useState, useEffect } from 'react';
import { Plus, Play, Loader2, Users, Trash2, Clock } from 'lucide-react';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    steps: [
      {
        subject: '',
        body: 'Hi {{firstName}},\n\n{{personalizedLine}}\n\nI saw what you are doing at {{company}} and was impressed.\n\nBest,\nMe',
        delayDays: 0,
      }
    ],
    selectedLeadIds: [] as string[],
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [cRes, lRes] = await Promise.all([
      fetch('/api/campaigns'),
      fetch('/api/leads'),
    ]);
    const cData = await cRes.json();
    const lData = await lRes.json();
    setCampaigns(cData);
    setLeads(lData);
    setLoading(false);
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/campaigns', {
      method: 'POST',
      body: JSON.stringify({
        name: newCampaign.name,
        steps: newCampaign.steps,
        leadIds: newCampaign.selectedLeadIds,
      }),
      headers: { 'Content-Type': 'application/json' },
    });
    if (res.ok) {
      setIsCreating(false);
      fetchData();
      setNewCampaign({
        name: '',
        steps: [{ subject: '', body: 'Hi {{firstName}},...', delayDays: 0 }],
        selectedLeadIds: []
      });
    }
  };

  const handleRun = async (id: string) => {
    await fetch('/api/campaigns/run', {
      method: 'POST',
      body: JSON.stringify({ id }),
      headers: { 'Content-Type': 'application/json' },
    });
    fetchData();
  };

  const toggleLeadSelection = (id: string) => {
    setNewCampaign(prev => {
        const next = new Set(prev.selectedLeadIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return { ...prev, selectedLeadIds: Array.from(next) };
    });
  };

  const addStep = () => {
    setNewCampaign({
        ...newCampaign,
        steps: [...newCampaign.steps, { subject: 'Re: ' + newCampaign.steps[0].subject, body: '', delayDays: 3 }]
    });
  };

  const removeStep = (index: number) => {
    if (newCampaign.steps.length <= 1) return;
    const nextSteps = [...newCampaign.steps];
    nextSteps.splice(index, 1);
    setNewCampaign({ ...newCampaign, steps: nextSteps });
  };

  const updateStep = (index: number, field: string, value: any) => {
    const nextSteps = [...newCampaign.steps];
    (nextSteps[index] as any)[field] = value;
    setNewCampaign({ ...newCampaign, steps: nextSteps });
  };

  if (loading && campaigns.length === 0) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Campaigns</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus size={18} />
          New Sequence
        </button>
      </div>

      {isCreating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
            <h2 className="text-xl font-bold mb-6">Create Sequence</h2>
            <form onSubmit={handleCreate} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Campaign Name</label>
                <input
                  type="text"
                  value={newCampaign.name}
                  onChange={e => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g. Real Estate Outreach Q2"
                  required
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                        <Clock size={18} />
                        Sequence Steps
                    </h3>
                    <button
                        type="button"
                        onClick={addStep}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                    >
                        <Plus size={14} /> Add Follow-up
                    </button>
                </div>

                {newCampaign.steps.map((step, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-gray-50 relative group">
                        {newCampaign.steps.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeStep(index)}
                                className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                        <div className="flex gap-4 mb-4">
                            <div className="w-24">
                                <label className="block text-xs font-medium text-gray-500 uppercase">Wait</label>
                                <div className="flex items-center gap-1">
                                    <input
                                        type="number"
                                        value={step.delayDays}
                                        onChange={e => updateStep(index, 'delayDays', parseInt(e.target.value))}
                                        className="w-full px-2 py-1 border rounded"
                                        disabled={index === 0}
                                    />
                                    <span className="text-xs text-gray-500">days</span>
                                </div>
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-gray-500 uppercase">Subject</label>
                                <input
                                    type="text"
                                    value={step.subject}
                                    onChange={e => updateStep(index, 'subject', e.target.value)}
                                    className="w-full px-2 py-1 border rounded"
                                    placeholder="Email Subject"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Body</label>
                            <textarea
                                value={step.body}
                                onChange={e => updateStep(index, 'body', e.target.value)}
                                className="w-full px-2 py-1 border rounded h-24 text-sm"
                                placeholder="Hi {{firstName}}, ..."
                                required
                            />
                        </div>
                    </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Select Leads ({newCampaign.selectedLeadIds.length})</label>
                <div className="border rounded-md h-40 overflow-y-auto p-2 text-sm bg-white">
                  {leads.map(lead => (
                    <label key={lead.id} className="flex items-center gap-2 py-1 border-b last:border-0 cursor-pointer hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={newCampaign.selectedLeadIds.includes(lead.id)}
                        onChange={() => toggleLeadSelection(lead.id)}
                      />
                      <span className="text-gray-700">
                        {lead.firstName} {lead.lastName} <span className="text-gray-400">@ {lead.company}</span>
                        {lead.personalizedLine ? <span className="ml-2 text-blue-500 text-xs">AI Ready ✨</span> : ''}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={newCampaign.selectedLeadIds.length === 0}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-bold shadow-sm"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campaign</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Steps</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leads</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Sent</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {campaigns.map((campaign) => (
              <tr key={campaign.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{campaign.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    campaign.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                    campaign.status === 'ACTIVE' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {campaign.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                        {campaign.steps?.length || 0} steps
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign._count.leads}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign._count.emails}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => handleRun(campaign.id)}
                    disabled={campaign.status === 'COMPLETED'}
                    className="text-blue-600 hover:text-blue-900 disabled:opacity-50 inline-flex items-center gap-1 font-bold"
                  >
                    <Play size={16} fill="currentColor" />
                    Process
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {campaigns.length === 0 && (
            <div className="p-12 text-center text-gray-500 italic">
                No campaigns yet. Click "New Sequence" to start.
            </div>
        )}
      </div>
    </div>
  );
}
