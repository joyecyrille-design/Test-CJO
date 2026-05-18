import React, { createContext, useContext, useState, useEffect } from 'react';
import { Prospect, Fund, Interaction, PlannedContent, AppSettings } from '../types';
import { sampleProspects, sampleFunds, sampleInteractions, samplePlannedContent } from '../seedData';

interface AppContextType {
  prospects: Prospect[];
  funds: Fund[];
  interactions: Interaction[];
  plannedContent: PlannedContent[];
  settings: AppSettings;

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

  getProspectInteractions: (prospectId: string) => Interaction[];
  getProspectPlannedContent: (prospectId: string) => PlannedContent[];
  getFundById: (fundId: string) => Fund | undefined;
  getProspectById: (prospectId: string) => Prospect | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prospects, setProspects] = useState<Prospect[]>(sampleProspects);
  const [funds, setFunds] = useState<Fund[]>(sampleFunds);
  const [interactions, setInteractions] = useState<Interaction[]>(sampleInteractions);
  const [plannedContent, setPlannedContent] = useState<PlannedContent[]>(samplePlannedContent);
  const [settings, setSettings] = useState<AppSettings>({
    workingLanguage: 'en',
    apiKey: localStorage.getItem('anthropic-api-key') || '',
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
    if (newSettings.apiKey) {
      localStorage.setItem('anthropic-api-key', newSettings.apiKey);
    }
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
