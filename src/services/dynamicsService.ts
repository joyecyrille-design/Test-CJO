import { PublicClientApplication } from '@azure/msal-browser';
import { DynamicsConfig, Prospect, Interaction, InteractionType } from '../types';

// Delegated sign-in: the user authenticates with their own Microsoft account
// (PKCE public client — no secret anywhere) and the browser calls the
// Dataverse Web API directly with their short-lived token. The tool can only
// see what the signed-in user can see in Dynamics.

export interface DynamicsDataset {
  prospects: Prospect[];
  interactions: Interaction[];
}

const normalizeOrgUrl = (orgUrl: string) => orgUrl.trim().replace(/\/$/, '');

let msalInstance: PublicClientApplication | null = null;
let msalKey = '';

async function getMsal(config: DynamicsConfig): Promise<PublicClientApplication> {
  const key = `${config.tenantId}|${config.clientId}`;
  if (!msalInstance || msalKey !== key) {
    msalInstance = new PublicClientApplication({
      auth: {
        clientId: config.clientId.trim(),
        authority: `https://login.microsoftonline.com/${config.tenantId.trim()}`,
        redirectUri: window.location.origin,
      },
      cache: { cacheLocation: 'sessionStorage' },
    });
    await msalInstance.initialize();
    msalKey = key;
  }
  return msalInstance;
}

const scopesFor = (config: DynamicsConfig) => [`${normalizeOrgUrl(config.orgUrl)}/user_impersonation`];

export async function getSignedInAccount(config: DynamicsConfig): Promise<string | null> {
  const msal = await getMsal(config);
  const account = msal.getAllAccounts()[0];
  return account ? account.username : null;
}

export async function ensureSignedIn(config: DynamicsConfig): Promise<string> {
  const msal = await getMsal(config);
  const existing = msal.getAllAccounts()[0];
  if (existing) return existing.username;

  const result = await msal.loginPopup({ scopes: scopesFor(config) });
  return result.account?.username || '';
}

export async function signOut(config: DynamicsConfig): Promise<void> {
  const msal = await getMsal(config);
  const account = msal.getAllAccounts()[0];
  if (account) {
    await msal.logoutPopup({ account });
  }
}

async function getAccessToken(config: DynamicsConfig): Promise<string> {
  const msal = await getMsal(config);
  const account = msal.getAllAccounts()[0];
  if (!account) throw new Error('Not signed in to Dynamics. Click "Sign in with Microsoft" first.');

  const request = { scopes: scopesFor(config), account };
  try {
    const result = await msal.acquireTokenSilent(request);
    return result.accessToken;
  } catch {
    // Silent renewal failed (expired session, consent needed) — fall back to popup
    const result = await msal.acquireTokenPopup(request);
    return result.accessToken;
  }
}

// ---------------------------------------------------------------------------
// Dataverse Web API queries — reads contacts, emails, phone calls,
// appointments, and notes. Opportunities are deliberately never queried.
// ---------------------------------------------------------------------------
async function dataverseGet(config: DynamicsConfig, path: string): Promise<any[]> {
  const token = await getAccessToken(config);
  const base = `${normalizeOrgUrl(config.orgUrl)}/api/data/v9.2`;

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    Prefer: 'odata.maxpagesize=500',
  };

  const response = await fetch(`${base}${path}`, { headers });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Dynamics request failed (${response.status}): ${detail.slice(0, 300)}`);
  }

  const body = await response.json();
  let records: any[] = body.value || [];

  let nextLink: string | undefined = body['@odata.nextLink'];
  while (nextLink) {
    const nextResponse = await fetch(nextLink, { headers });
    if (!nextResponse.ok) break;
    const nextBody = await nextResponse.json();
    records = records.concat(nextBody.value || []);
    nextLink = nextBody['@odata.nextLink'];
  }

  return records;
}

const stripHtml = (html: string | null | undefined, maxLength = 400): string => {
  if (!html) return '';
  const text = html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
};

const toDateOnly = (value: string | null | undefined): string | undefined =>
  value ? value.slice(0, 10) : undefined;

function mapActivity(record: any, type: InteractionType, prospectId: string): Interaction {
  return {
    id: record.activityid,
    prospectId,
    type,
    date: toDateOnly(record.createdon) || '',
    outcome: stripHtml(record.description) || undefined,
    contentTitle: record.subject || undefined,
  };
}

export async function fetchDynamicsData(config: DynamicsConfig): Promise<DynamicsDataset> {
  const [contacts, emails, phonecalls, appointments, annotations] = await Promise.all([
    dataverseGet(
      config,
      '/contacts?$select=contactid,firstname,lastname,jobtitle,emailaddress1,telephone1,mobilephone,description,createdon&$expand=parentcustomerid_account($select=name)&$filter=statecode eq 0'
    ),
    dataverseGet(config, '/emails?$select=activityid,subject,description,createdon,_regardingobjectid_value'),
    dataverseGet(config, '/phonecalls?$select=activityid,subject,description,createdon,_regardingobjectid_value'),
    dataverseGet(config, '/appointments?$select=activityid,subject,description,createdon,_regardingobjectid_value'),
    dataverseGet(
      config,
      '/annotations?$select=annotationid,subject,notetext,createdon,_objectid_value&$filter=isdocument eq false'
    ),
  ]);

  const contactIds = new Set<string>(contacts.map((c) => c.contactid));
  const interactions: Interaction[] = [];

  for (const email of emails) {
    const pid = email._regardingobjectid_value;
    if (contactIds.has(pid)) interactions.push(mapActivity(email, 'email_sent', pid));
  }
  for (const call of phonecalls) {
    const pid = call._regardingobjectid_value;
    if (contactIds.has(pid)) interactions.push(mapActivity(call, 'call_made', pid));
  }
  for (const meeting of appointments) {
    const pid = meeting._regardingobjectid_value;
    if (contactIds.has(pid)) interactions.push(mapActivity(meeting, 'meeting_held', pid));
  }

  const notesByContact = new Map<string, string[]>();
  for (const note of annotations) {
    const pid = note._objectid_value;
    if (!contactIds.has(pid)) continue;
    const text = [note.subject, stripHtml(note.notetext, 600)].filter(Boolean).join(': ');
    if (!text) continue;
    if (!notesByContact.has(pid)) notesByContact.set(pid, []);
    notesByContact.get(pid)!.push(text);
  }

  const prospects: Prospect[] = contacts.map((c) => {
    const contactInteractions = interactions.filter((i) => i.prospectId === c.contactid);
    const lastInteraction = contactInteractions
      .map((i) => i.date)
      .sort()
      .pop();

    // Simple heuristic until Dynamics holds a real score: activity volume
    // boosts the score, going quiet erodes it.
    const daysSinceTouch = lastInteraction
      ? Math.floor((Date.now() - new Date(lastInteraction).getTime()) / 86400000)
      : 999;
    const engagementScore = Math.max(
      5,
      Math.min(95, 35 + contactInteractions.length * 5 - Math.floor(daysSinceTouch / 7) * 5)
    );

    const crmNotes = [stripHtml(c.description, 600), ...(notesByContact.get(c.contactid) || [])]
      .filter(Boolean)
      .join('\n');

    return {
      id: c.contactid,
      firstName: c.firstname || '',
      lastName: c.lastname || '',
      company: c.parentcustomerid_account?.name || '',
      role: c.jobtitle || '',
      aumManaged: '',
      investorType: 'wealth_manager',
      contact: {
        email: c.emailaddress1 || '',
        phoneOffice: c.telephone1 || undefined,
        phoneMobile: c.mobilephone || undefined,
        preferredChannel: 'email',
        bestTimeToContact: 'no_preference',
      },
      communicationPreferences: {
        language: 'en',
        toneRegister: 'formal_warm',
        gender: 'prefer_not_to_say',
      },
      relationshipContext: {
        howWeMet: 'other',
        relationshipWarmth: 'lukewarm',
        riskProfile: 'balanced',
        fundsOfInterest: [],
        notes: crmNotes,
      },
      journeyStage: 'discovery',
      entryDate: toDateOnly(c.createdon) || '',
      engagementScore,
      lastInteractionDate: lastInteraction,
    };
  });

  return { prospects, interactions };
}
