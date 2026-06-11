import { Prospect, Interaction } from '../types';

export interface CrmStatus {
  configured: boolean;
  orgUrl: string | null;
}

export interface CrmDataset {
  prospects: Prospect[];
  interactions: Interaction[];
}

// Calls go through the local proxy (server/index.js) — the browser never
// holds Dynamics credentials. In dev, Vite forwards /api to the proxy.
export async function fetchCrmStatus(): Promise<CrmStatus> {
  const response = await fetch('/api/crm/status');
  if (!response.ok) throw new Error('CRM proxy not reachable. Is the server running? (npm run server)');
  return response.json();
}

export async function fetchCrmData(): Promise<CrmDataset> {
  const response = await fetch('/api/crm/data');
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || `CRM sync failed (HTTP ${response.status})`);
  }
  return response.json();
}
