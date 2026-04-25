'use client';

import { useState, useEffect } from 'react';
import { Save, AlertTriangle, ExternalLink } from 'lucide-react';

export default function SettingsPage() {
  const [keys, setKeys] = useState({
    apollo: '••••••••',
    openai: '••••••••',
    resend: '••••••••',
    fromEmail: 'onboarding@resend.dev',
    appUrl: 'http://localhost:3000'
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert('For security, API keys must be updated in your .env file or hosting provider settings (e.g. Vercel). Non-sensitive settings like "From Email" and "App URL" will be saved in the database in a future update.');
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">Settings</h1>

      <div className="space-y-6">
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ExternalLink size={18} />
                Global Configuration
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">From Email (must be verified in Resend)</label>
                    <input
                        type="email"
                        value={keys.fromEmail}
                        onChange={e => setKeys({...keys, fromEmail: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">App Public URL (for unsubscribe links)</label>
                    <input
                        type="text"
                        value={keys.appUrl}
                        onChange={e => setKeys({...keys, appUrl: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        placeholder="https://your-app.com"
                    />
                </div>

                <button
                    type="submit"
                    className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition font-bold"
                >
                    <Save size={18} />
                    Update Settings
                </button>
            </form>
        </section>

        <section className="bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300">
            <h2 className="text-lg font-bold mb-4 text-gray-600 flex items-center gap-2">
                <AlertTriangle size={18} />
                Environment Variables
            </h2>
            <p className="text-sm text-gray-500 mb-4">The following keys are loaded from your system's environment variables for maximum security.</p>
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Apollo API Key</label>
                    <input type="text" value={keys.apollo} disabled className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-400" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">OpenAI API Key</label>
                    <input type="text" value={keys.openai} disabled className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-400" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Resend API Key</label>
                    <input type="text" value={keys.resend} disabled className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-400" />
                </div>
            </div>
        </section>
      </div>

      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-blue-800 font-medium mb-1">Setup Instructions</h3>
        <p className="text-sm text-blue-700">
            1. Copy <code>.env.example</code> to <code>.env</code><br/>
            2. Fill in your API keys from Apollo, OpenAI, and Resend.<br/>
            3. Restart the server.
        </p>
      </div>
    </div>
  );
}
