import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Eye, EyeOff, Save, RefreshCw, Database, Undo2 } from 'lucide-react';
import { Language } from '../types';
import { fetchCrmStatus, fetchCrmData } from '../services/crmService';

export default function Settings() {
  const { settings, updateSettings, replaceData, restoreSampleData } = useAppContext();
  const [showApiKey, setShowApiKey] = useState(false);
  const [formData, setFormData] = useState(settings);
  const [saved, setSaved] = useState(false);

  const [crmConfigured, setCrmConfigured] = useState<boolean | null>(null);
  const [crmOrgUrl, setCrmOrgUrl] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    fetchCrmStatus()
      .then((status) => {
        setCrmConfigured(status.configured);
        setCrmOrgUrl(status.orgUrl);
      })
      .catch(() => setCrmConfigured(false));
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncError('');
    setSyncMessage('');
    try {
      const data = await fetchCrmData();
      replaceData(data.prospects, data.interactions);
      setSyncMessage(
        `Synced ${data.prospects.length} prospects and ${data.interactions.length} interactions from Dynamics.`
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleRestoreSample = () => {
    restoreSampleData();
    setSyncMessage('Sample data restored.');
    setSyncError('');
  };

  const handleSave = () => {
    updateSettings(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="h-full overflow-auto bg-navy-900 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-gold mb-2">Settings</h1>
        <p className="text-slate-400 mb-8">Configure your CRM and AI features</p>

        {/* API Key Section */}
        <div className="bg-navy-800 border border-navy-600 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-serif font-semibold text-gold mb-4">Anthropic API Configuration</h2>

          <div className="mb-6 p-4 bg-blue-900/20 border border-blue-700 rounded">
            <p className="text-sm text-blue-300 mb-2">
              ℹ️ Get your API key from{' '}
              <a
                href="https://console.anthropic.com/account/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-200 hover:text-blue-100 underline"
              >
                console.anthropic.com
              </a>
            </p>
            <p className="text-sm text-blue-300">
              Your key is stored securely in your browser's local storage and never transmitted to our servers.
            </p>
          </div>

          <div className="relative mb-4">
            <label className="block text-sm font-semibold text-slate-300 mb-2">API Key</label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder="sk-ant-..."
                className="w-full bg-navy-700 border border-navy-600 rounded px-4 py-3 pr-10 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-gold"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300"
              >
                {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {formData.apiKey && (
            <div className="p-3 bg-green-900/20 border border-green-700 rounded text-sm text-green-300 mb-4">
              ✓ API key is configured. AI features will be available.
            </div>
          )}
        </div>

        {/* Dynamics 365 Connection */}
        <div className="bg-navy-800 border border-navy-600 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-serif font-semibold text-gold mb-4 flex items-center gap-2">
            <Database size={20} />
            Dynamics 365 Connection
          </h2>

          <p className="text-sm text-slate-400 mb-4">
            Pull contacts, emails, calls, meetings, and notes directly from your CRM. Opportunities and
            fund-interest data are never read. Credentials live in <code className="text-slate-300">server/.env</code>{' '}
            on the proxy — they never reach the browser.
          </p>

          {crmConfigured === null && <p className="text-sm text-slate-500">Checking connection…</p>}

          {crmConfigured === false && (
            <div className="p-3 bg-amber-900/20 border border-amber-700 rounded text-sm text-amber-300 mb-4">
              Not connected. Start the proxy with <code>npm run server</code> and configure{' '}
              <code>server/.env</code> (see <code>server/.env.example</code>). The app keeps working with local
              data in the meantime.
            </div>
          )}

          {crmConfigured && (
            <div className="p-3 bg-green-900/20 border border-green-700 rounded text-sm text-green-300 mb-4">
              ✓ Connected to {crmOrgUrl}
            </div>
          )}

          {syncMessage && (
            <div className="p-3 bg-green-900/20 border border-green-700 rounded text-sm text-green-300 mb-4">
              {syncMessage}
            </div>
          )}

          {syncError && (
            <div className="p-3 bg-red-900/20 border border-red-700 rounded text-sm text-red-300 mb-4">
              {syncError}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSync}
              disabled={!crmConfigured || syncing}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-navy-900 font-semibold rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync from Dynamics'}
            </button>
            <button
              onClick={handleRestoreSample}
              className="flex items-center gap-2 px-4 py-2 bg-navy-700 text-slate-300 font-semibold rounded hover:bg-navy-600 transition-colors"
            >
              <Undo2 size={16} />
              Restore sample data
            </button>
          </div>
        </div>

        {/* Working Language Section */}
        <div className="bg-navy-800 border border-navy-600 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-serif font-semibold text-gold mb-4">Salesperson Settings</h2>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Working Language</label>
            <p className="text-xs text-slate-400 mb-3">
              Default language for AI-generated briefs and internal summaries
            </p>
            <select
              value={formData.workingLanguage}
              onChange={(e) => setFormData({ ...formData, workingLanguage: e.target.value as Language })}
              className="w-full bg-navy-700 border border-navy-600 rounded px-4 py-3 text-slate-300 focus:outline-none focus:border-gold"
            >
              <option value="en">🇬🇧 English</option>
              <option value="fr">🇫🇷 French</option>
              <option value="de">🇩🇪 German</option>
              <option value="it">🇮🇹 Italian</option>
              <option value="es">🇪🇸 Spanish</option>
            </select>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-navy-800 border border-navy-600 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-serif font-semibold text-gold mb-4">About</h2>

          <div className="space-y-4 text-sm text-slate-400">
            <div>
              <p className="font-semibold text-slate-300 mb-1">Asset Management CRM</p>
              <p>Version 1.0 • Storytelling-driven prospect journey management</p>
            </div>

            <div>
              <p className="font-semibold text-slate-300 mb-1">Powered by</p>
              <p>
                Anthropic Claude Opus 4.8 for AI-powered journey planning, content recommendations, daily
                briefings, and multilingual narrative generation
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-300 mb-1">Features</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Pipeline management with Kanban-style workflow</li>
                <li>Multilingual, tone-aware communication preferences</li>
                <li>AI-powered action recommendations</li>
                <li>Prospect engagement scoring</li>
                <li>Interaction timeline and history</li>
                <li>Content gap detection</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-4">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-gold text-navy-900 font-semibold rounded hover:bg-accent transition-colors"
          >
            <Save size={18} />
            Save Settings
          </button>

          {saved && <p className="text-green-400 flex items-center">✓ Settings saved!</p>}
        </div>
      </div>
    </div>
  );
}
