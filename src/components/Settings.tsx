import React, { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Eye, EyeOff, Save, RefreshCw, Database, Undo2, LogIn, LogOut, ChevronDown, ChevronRight } from 'lucide-react';
import { Language, DynamicsConfig } from '../types';
import { fetchCrmStatus, fetchCrmData } from '../services/crmService';
import { ensureSignedIn, getSignedInAccount, signOut, fetchDynamicsData } from '../services/dynamicsService';

const emptyDynamicsConfig: DynamicsConfig = { tenantId: '', clientId: '', orgUrl: '' };

export default function Settings() {
  const { settings, updateSettings, replaceData, restoreSampleData } = useAppContext();
  const [showApiKey, setShowApiKey] = useState(false);
  const [formData, setFormData] = useState(settings);
  const [saved, setSaved] = useState(false);

  const [account, setAccount] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncError, setSyncError] = useState('');

  const [showProxyOption, setShowProxyOption] = useState(false);
  const [crmConfigured, setCrmConfigured] = useState<boolean | null>(null);
  const [crmOrgUrl, setCrmOrgUrl] = useState<string | null>(null);

  const dynamicsConfig = formData.dynamics || emptyDynamicsConfig;
  const dynamicsConfigComplete = Boolean(
    dynamicsConfig.tenantId.trim() && dynamicsConfig.clientId.trim() && dynamicsConfig.orgUrl.trim()
  );

  useEffect(() => {
    // Restore the signed-in account indicator if a session already exists
    if (settings.dynamics && settings.dynamics.tenantId && settings.dynamics.clientId) {
      getSignedInAccount(settings.dynamics)
        .then(setAccount)
        .catch(() => setAccount(null));
    }
  }, [settings.dynamics]);

  useEffect(() => {
    if (!showProxyOption) return;
    fetchCrmStatus()
      .then((status) => {
        setCrmConfigured(status.configured);
        setCrmOrgUrl(status.orgUrl);
      })
      .catch(() => setCrmConfigured(false));
  }, [showProxyOption]);

  const updateDynamicsField = (field: keyof DynamicsConfig, value: string) => {
    setFormData({ ...formData, dynamics: { ...dynamicsConfig, [field]: value } });
  };

  const handleDelegatedSync = async () => {
    if (!dynamicsConfigComplete) {
      setSyncError('Fill in the tenant ID, application (client) ID, and org URL first.');
      return;
    }
    setSyncing(true);
    setSyncError('');
    setSyncMessage('');
    try {
      updateSettings({ dynamics: dynamicsConfig });
      const user = await ensureSignedIn(dynamicsConfig);
      setAccount(user);
      const data = await fetchDynamicsData(dynamicsConfig);
      replaceData(data.prospects, data.interactions);
      setSyncMessage(
        `Signed in as ${user}. Synced ${data.prospects.length} prospects and ${data.interactions.length} interactions from Dynamics.`
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sign-in or sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = async () => {
    if (!formData.dynamics) return;
    try {
      await signOut(formData.dynamics);
    } finally {
      setAccount(null);
      setSyncMessage('Signed out of Dynamics.');
    }
  };

  const handleProxySync = async () => {
    setSyncing(true);
    setSyncError('');
    setSyncMessage('');
    try {
      const data = await fetchCrmData();
      replaceData(data.prospects, data.interactions);
      setSyncMessage(
        `Synced ${data.prospects.length} prospects and ${data.interactions.length} interactions via the service connection.`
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
            Sign in with your own Microsoft account — the tool only sees what you can see in Dynamics, tokens
            are short-lived, and no secret is stored anywhere. It reads contacts, emails, calls, meetings, and
            notes. Opportunities and fund-interest data are never read.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Directory (tenant) ID</label>
              <input
                type="text"
                value={dynamicsConfig.tenantId}
                onChange={(e) => updateDynamicsField('tenantId', e.target.value)}
                placeholder="00000000-0000-0000-0000-000000000000"
                className="w-full bg-navy-700 border border-navy-600 rounded px-4 py-3 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-gold font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Application (client) ID</label>
              <input
                type="text"
                value={dynamicsConfig.clientId}
                onChange={(e) => updateDynamicsField('clientId', e.target.value)}
                placeholder="00000000-0000-0000-0000-000000000000"
                className="w-full bg-navy-700 border border-navy-600 rounded px-4 py-3 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-gold font-mono text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-300 mb-2">Organization URL</label>
              <input
                type="text"
                value={dynamicsConfig.orgUrl}
                onChange={(e) => updateDynamicsField('orgUrl', e.target.value)}
                placeholder="https://yourorg.crm.dynamics.com"
                className="w-full bg-navy-700 border border-navy-600 rounded px-4 py-3 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-gold font-mono text-sm"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            These are identifiers, not secrets. They come from your IT team's app registration in Microsoft
            Entra ID (a "public client" / SPA registration with the Dynamics{' '}
            <code className="text-slate-400">user_impersonation</code> delegated permission and{' '}
            <code className="text-slate-400">{window.location.origin}</code> as redirect URI).
          </p>

          {account && (
            <div className="p-3 bg-green-900/20 border border-green-700 rounded text-sm text-green-300 mb-4 flex items-center justify-between">
              <span>✓ Signed in as {account}</span>
              <button onClick={handleSignOut} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200">
                <LogOut size={14} />
                Sign out
              </button>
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
              onClick={handleDelegatedSync}
              disabled={!dynamicsConfigComplete || syncing}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-navy-900 font-semibold rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {syncing ? <RefreshCw size={16} className="animate-spin" /> : <LogIn size={16} />}
              {syncing ? 'Syncing…' : account ? 'Sync from Dynamics' : 'Sign in with Microsoft & Sync'}
            </button>
            <button
              onClick={handleRestoreSample}
              className="flex items-center gap-2 px-4 py-2 bg-navy-700 text-slate-300 font-semibold rounded hover:bg-navy-600 transition-colors"
            >
              <Undo2 size={16} />
              Restore sample data
            </button>
          </div>

          {/* Advanced: unattended service connection via proxy */}
          <div className="mt-6 border-t border-navy-600 pt-4">
            <button
              onClick={() => setShowProxyOption(!showProxyOption)}
              className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200"
            >
              {showProxyOption ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              Advanced: unattended service connection
            </button>

            {showProxyOption && (
              <div className="mt-3">
                <p className="text-xs text-slate-500 mb-3">
                  For scheduled/unattended syncs only (e.g. an automatic morning briefing). Uses a server-side
                  client secret in <code className="text-slate-400">server/.env</code> — start the proxy with{' '}
                  <code className="text-slate-400">npm run server</code>. For daily use, prefer the Microsoft
                  sign-in above.
                </p>

                {crmConfigured === null && <p className="text-sm text-slate-500">Checking proxy…</p>}
                {crmConfigured === false && (
                  <p className="text-xs text-amber-400 mb-3">Proxy not running or not configured.</p>
                )}
                {crmConfigured && <p className="text-xs text-green-400 mb-3">✓ Proxy connected to {crmOrgUrl}</p>}

                <button
                  onClick={handleProxySync}
                  disabled={!crmConfigured || syncing}
                  className="flex items-center gap-2 px-3 py-1.5 bg-navy-700 text-slate-300 text-sm font-semibold rounded hover:bg-navy-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                  Sync via service connection
                </button>
              </div>
            )}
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
