import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Dashboard from './components/Dashboard';
import ProspectProfile from './components/ProspectProfile';
import Settings from './components/Settings';
import { Menu, X, Settings as SettingsIcon } from 'lucide-react';

type View = 'dashboard' | 'prospect' | 'settings';

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [selectedProspectId, setSelectedProspectId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleProspectSelect = (prospectId: string) => {
    setSelectedProspectId(prospectId);
    setView('prospect');
  };

  const handleBack = () => {
    setView('dashboard');
    setSelectedProspectId(null);
  };

  return (
    <AppProvider>
      <div className="min-h-screen bg-navy-900 flex flex-col">
        {/* Header */}
        <header className="bg-gradient-to-r from-navy-800 to-navy-700 border-b border-navy-600 px-6 py-4 shadow-lg">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-slate-400 hover:text-slate-200 lg:hidden"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <h1 className="text-3xl font-serif font-bold text-gold">Asset CRM</h1>
              <span className="text-sm text-slate-400 ml-4">
                {view === 'dashboard' && 'Pipeline Manager'}
                {view === 'prospect' && 'Prospect Profile'}
                {view === 'settings' && 'Settings'}
              </span>
            </div>
            <button
              onClick={() => setView('settings')}
              className="p-2 hover:bg-navy-600 rounded-lg transition-colors"
              title="Settings"
            >
              <SettingsIcon size={20} className="text-slate-300" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          {view === 'dashboard' && <Dashboard onSelectProspect={handleProspectSelect} />}
          {view === 'prospect' && selectedProspectId && <ProspectProfile prospectId={selectedProspectId} onBack={handleBack} />}
          {view === 'settings' && <Settings />}
        </div>

        {/* Footer */}
        <footer className="bg-navy-800 border-t border-navy-600 px-6 py-3 text-center text-sm text-slate-400">
          <p>Asset Management CRM • Powered by Anthropic Claude</p>
        </footer>
      </div>
    </AppProvider>
  );
}
