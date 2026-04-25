'use client';

import { useState } from 'react';
import { Search, Plus, Loader2 } from 'lucide-react';

export default function LeadSearch() {
  const [query, setQuery] = useState({
    titles: '',
    industry: '',
    location: '',
  });
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/leads/search', {
        method: 'POST',
        body: JSON.stringify({
          person_titles: query.titles.split(',').map(t => t.trim()),
          q_organization_keyword_tags: query.industry.split(',').map(t => t.trim()),
          location: query.location,
        }),
      });
      const data = await res.json();
      if (data.people) {
        setLeads(data.people);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleLead = (email: string) => {
    const next = new Set(selectedLeads);
    if (next.has(email)) next.delete(email);
    else next.add(email);
    setSelectedLeads(next);
  };

  const saveLeads = async () => {
    setSaving(true);
    const leadsToSave = leads
      .filter(l => selectedLeads.has(l.email))
      .map(l => ({
        email: l.email,
        firstName: l.first_name,
        lastName: l.last_name,
        company: l.organization?.name,
        title: l.title,
        website: l.organization?.website_url,
        location: `${l.city}, ${l.state}`,
        industry: l.organization?.industry,
      }));

    try {
      await fetch('/api/leads', {
        method: 'POST',
        body: JSON.stringify({ leads: leadsToSave }),
        headers: { 'Content-Type': 'application/json' },
      });
      alert('Leads saved successfully!');
      setSelectedLeads(new Set());
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Find New Leads</h1>

      <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 bg-white p-4 rounded-lg shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700">Job Titles (comma separated)</label>
          <input
            type="text"
            value={query.titles}
            onChange={(e) => setQuery({ ...query, titles: e.target.value })}
            placeholder="CEO, Founder, Marketing Director"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Industry Tags</label>
          <input
            type="text"
            value={query.industry}
            onChange={(e) => setQuery({ ...query, industry: e.target.value })}
            placeholder="Software, E-commerce"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Location</label>
          <input
            type="text"
            value={query.location}
            onChange={(e) => setQuery({ ...query, location: e.target.value })}
            placeholder="United States"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
            Search
          </button>
        </div>
      </form>

      {leads.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="font-semibold">{leads.length} Leads Found</h2>
            <button
              onClick={saveLeads}
              disabled={saving || selectedLeads.size === 0}
              className="bg-green-600 text-white py-1 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
              Save Selected ({selectedLeads.size})
            </button>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Select</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedLeads.has(lead.email)}
                      onChange={() => toggleLead(lead.email)}
                      className="rounded border-gray-300 text-blue-600"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{lead.first_name} {lead.last_name}</div>
                    <div className="text-sm text-gray-500">{lead.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {lead.organization?.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {lead.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {lead.city}, {lead.state}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
