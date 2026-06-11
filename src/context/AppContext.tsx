import React, { createContext, useContext, useState, useEffect } from 'react';
import { Prospect, Fund, Interaction, PlannedContent, AppSettings, SalesTask, SalesBriefing } from '../types';
import { sampleProspects, sampleFunds, sampleInteractions, samplePlannedContent } from '../seedData';

interface AppContextType {
  prospects: Prospect[];
  funds: Fund[];
  interactions: Interaction[];
  plannedContent: PlannedContent[];
  settings: AppSettings;
  tasks: SalesTask[];
  briefing: SalesBriefing | null;

  addProspect: (prospect: Prospect) => void;
  updateProspect: (prospect: Prospect) => void;
  deleteProspect: (id: string) => void;

  addFund: (fund: Fund) => void;
  updateFund: (fund: Fund) => void;
  deleteFund: (id: string) => void;

  addInteraction: (interaction: Interaction) => void;

  addPlannedContent: (content: PlannedContent) => void;
  updatePlannedContent: (content: PlannedContent) => void;
  deletePlannedContent: (id: string) => void;

  updateSettings: (settings: Partial<AppSettings>) => void;

  setBriefingResult: (briefing: SalesBriefing, tasks: SalesTask[]) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;

  replaceData: (prospects: Prospect[], interactions: Interaction[]) => void;
  restoreSampleData: () => void;

  getProspectInteractions: (prospectId: string) => Interaction[];
  getProspectPlannedContent: (prospectId: string) => PlannedContent[];
  getFundById: (fundId: string) => Fund | undefined;
  getProspectById: (prospectId: string) => Prospect | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function loadStored<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prospects, setProspects] = useState<Prospect[]>(() => loadStored('prospects', sampleProspects));
  const [funds, setFunds] = useState<Fund[]>(() => loadStored('funds', sampleFunds));
  const [interactions, setInteractions] = useState<Interaction[]>(() => loadStored('interactions', sampleInteractions));
  const [plannedContent, setPlannedContent] = useState<PlannedContent[]>(() =>
    loadStored('plannedContent', samplePlannedContent)
  );
  const [settings, setSettings] = useState<AppSettings>(() => ({
    workingLanguage: 'en',
    ...loadStored<Partial<AppSettings>>('appSettings', {}),
    apiKey: localStorage.getItem('anthropic-api-key') || '',
  }));
  const [tasks, setTasks] = useState<SalesTask[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('salesTasks') || '[]');
    } catch {
      return [];
    }
  });
  const [briefing, setBriefing] = useState<SalesBriefing | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('salesBriefing') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem('prospects', JSON.stringify(prospects));
  }, [prospects]);

  useEffect(() => {
    localStorage.setItem('funds', JSON.stringify(funds));
  }, [funds]);

  useEffect(() => {
    localStorage.setItem('interactions', JSON.stringify(interactions));
  }, [interactions]);

  useEffect(() => {
    localStorage.setItem('plannedContent', JSON.stringify(plannedContent));
  }, [plannedContent]);

  useEffect(() => {
    localStorage.setItem('salesTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('salesBriefing', JSON.stringify(briefing));
  }, [briefing]);

  const addProspect = (prospect: Prospect) => {
    setProspects([...prospects, prospect]);
  };

  const updateProspect = (prospect: Prospect) => {
    setProspects(prospects.map((p) => (p.id === prospect.id ? prospect : p)));
  };

  const deleteProspect = (id: string) => {
    setProspects(prospects.filter((p) => p.id !== id));
  };

  const addFund = (fund: Fund) => {
    setFunds([...funds, fund]);
  };

  const updateFund = (fund: Fund) => {
    setFunds(funds.map((f) => (f.id === fund.id ? fund : f)));
  };

  const deleteFund = (id: string) => {
    setFunds(funds.filter((f) => f.id !== id));
  };

  const addInteraction = (interaction: Interaction) => {
    setInteractions([...interactions, interaction]);
  };

  const addPlannedContent = (content: PlannedContent) => {
    setPlannedContent([...plannedContent, content]);
  };

  const updatePlannedContent = (content: PlannedContent) => {
    setPlannedContent(plannedContent.map((c) => (c.id === content.id ? content : c)));
  };

  const deletePlannedContent = (id: string) => {
    setPlannedContent(plannedContent.filter((c) => c.id !== id));
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    if (newSettings.apiKey !== undefined) {
      localStorage.setItem('anthropic-api-key', newSettings.apiKey);
    }
    // The API key has its own storage entry; everything else (working
    // language, Dynamics connection identifiers — no secrets) persists here
    const { apiKey: _apiKey, ...rest } = updated;
    localStorage.setItem('appSettings', JSON.stringify(rest));
  };

  const setBriefingResult = (newBriefing: SalesBriefing, newTasks: SalesTask[]) => {
    setBriefing(newBriefing);
    // Keep open tasks from previous briefings; replace completed ones with the fresh list
    setTasks((prev) => [...prev.filter((t) => !t.done), ...newTasks]);
  };

  const toggleTask = (taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const replaceData = (newProspects: Prospect[], newInteractions: Interaction[]) => {
    setProspects(newProspects);
    setInteractions(newInteractions);
  };

  const restoreSampleData = () => {
    setProspects(sampleProspects);
    setInteractions(sampleInteractions);
    setFunds(sampleFunds);
    setPlannedContent(samplePlannedContent);
  };

  const getProspectInteractions = (prospectId: string) => {
    return interactions.filter((i) => i.prospectId === prospectId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getProspectPlannedContent = (prospectId: string) => {
    return plannedContent
      .filter((c) => c.prospectId === prospectId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const getFundById = (fundId: string) => {
    return funds.find((f) => f.id === fundId);
  };

  const getProspectById = (prospectId: string) => {
    return prospects.find((p) => p.id === prospectId);
  };

  return (
    <AppContext.Provider
      value={{
        prospects,
        funds,
        interactions,
        plannedContent,
        settings,
        tasks,
        briefing,
        addProspect,
        updateProspect,
        deleteProspect,
        addFund,
        updateFund,
        deleteFund,
        addInteraction,
        addPlannedContent,
        updatePlannedContent,
        deletePlannedContent,
        updateSettings,
        setBriefingResult,
        toggleTask,
        deleteTask,
        replaceData,
        restoreSampleData,
        getProspectInteractions,
        getProspectPlannedContent,
        getFundById,
        getProspectById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
