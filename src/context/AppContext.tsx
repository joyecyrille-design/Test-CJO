import React, { createContext, useContext, useState, useEffect } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import { Prospect, Fund, Interaction, PlannedContent, AppSettings, Opportunity } from '../types';
import {
  sampleProspects,
  sampleFunds,
  sampleInteractions,
  samplePlannedContent,
  sampleOpportunities,
} from '../seedData';
import { extractFromInteraction } from '../services/opportunityExtraction';

interface AppContextType {
  prospects: Prospect[];
  funds: Fund[];
  interactions: Interaction[];
  plannedContent: PlannedContent[];
  opportunities: Opportunity[];
  settings: AppSettings;

  addProspect: (prospect: Prospect) => void;
  updateProspect: (prospect: Prospect) => void;
  deleteProspect: (id: string) => void;

  addFund: (fund: Fund) => void;
  updateFund: (fund: Fund) => void;
  deleteFund: (id: string) => void;

  addInteraction: (interaction: Interaction) => Promise<void>;

  addPlannedContent: (content: PlannedContent) => void;
  updatePlannedContent: (content: PlannedContent) => void;
  deletePlannedContent: (id: string) => void;

  updateSettings: (settings: Partial<AppSettings>) => void;

  getProspectInteractions: (prospectId: string) => Interaction[];
  getProspectPlannedContent: (prospectId: string) => PlannedContent[];
  getFundById: (fundId: string) => Fund | undefined;
  getProspectById: (prospectId: string) => Prospect | undefined;
  getOpportunityByProspectId: (prospectId: string) => Opportunity | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prospects, setProspects] = useState<Prospect[]>(sampleProspects);
  const [funds, setFunds] = useState<Fund[]>(sampleFunds);
  const [interactions, setInteractions] = useState<Interaction[]>(sampleInteractions);
  const [plannedContent, setPlannedContent] = useState<PlannedContent[]>(samplePlannedContent);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(sampleOpportunities);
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

  useEffect(() => {
    localStorage.setItem('opportunities', JSON.stringify(opportunities));
  }, [opportunities]);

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

  const addInteraction = async (interaction: Interaction) => {
    setInteractions((prev) => [...prev, interaction]);

    if (!interaction.emailBody) return;
    const prospect = prospects.find((p) => p.id === interaction.prospectId);
    if (!prospect) return;
    const existing = opportunities.find((o) => o.prospectId === interaction.prospectId);
    const client = settings.apiKey ? new Anthropic({ apiKey: settings.apiKey }) : null;

    try {
      const updated = await extractFromInteraction(client, interaction, prospect, existing);
      if (!updated) return;
      setOpportunities((prev) => {
        const idx = prev.findIndex((o) => o.id === updated.id);
        if (idx < 0) return [...prev, updated];
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      });
    } catch (err) {
      console.error('Opportunity extraction failed', err);
    }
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

  const getOpportunityByProspectId = (prospectId: string) => {
    return opportunities.find((o) => o.prospectId === prospectId);
  };

  return (
    <AppContext.Provider
      value={{
        prospects,
        funds,
        interactions,
        plannedContent,
        opportunities,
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
        getOpportunityByProspectId,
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
