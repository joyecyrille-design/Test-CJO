import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const TENANT_ID = process.env.DYNAMICS_TENANT_ID;
const CLIENT_ID = process.env.DYNAMICS_CLIENT_ID;
const CLIENT_SECRET = process.env.DYNAMICS_CLIENT_SECRET;
const ORG_URL = (process.env.DYNAMICS_ORG_URL || '').replace(/\/$/, '');

const API_BASE = `${ORG_URL}/api/data/v9.2`;

const isConfigured = () => Boolean(TENANT_ID && CLIENT_ID && CLIENT_SECRET && ORG_URL);

// ---------------------------------------------------------------------------
// Entra ID client-credentials token (cached until 5 minutes before expiry)
// ---------------------------------------------------------------------------
let cachedToken = null;
let tokenExpiresAt = 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 5 * 60 * 1000) {
    return cachedToken;
  }

  const response = await fetch(`https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      scope: `${ORG_URL}/.default`,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Entra ID token request failed (${response.status}): ${detail}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;
  return cachedToken;
}

async function dataverseGet(path) {
  const token = await getAccessToken();
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
      Prefer: 'odata.maxpagesize=500',
    },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Dataverse request ${path} failed (${response.status}): ${detail}`);
  }

  const body = await response.json();
  let records = body.value || [];

  // Follow @odata.nextLink pagination
  let nextLink = body['@odata.nextLink'];
  while (nextLink) {
    const nextResponse = await fetch(nextLink, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    if (!nextResponse.ok) break;
    const nextBody = await nextResponse.json();
    records = records.concat(nextBody.value || []);
    nextLink = nextBody['@odata.nextLink'];
  }

  return records;
}

// ---------------------------------------------------------------------------
// Mapping: Dataverse entities → app model
// Reads contacts, emails, phone calls, appointments, and notes (annotations).
// Opportunities are deliberately never queried.
// ---------------------------------------------------------------------------
const stripHtml = (html, maxLength = 400) => {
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

const toDateOnly = (value) => (value ? value.slice(0, 10) : undefined);

function mapActivity(record, type, prospectId) {
  return {
    id: record.activityid,
    prospectId,
    type,
    date: toDateOnly(record.createdon) || '',
    outcome: stripHtml(record.description) || undefined,
    contentTitle: record.subject || undefined,
  };
}

function buildDataset({ contacts, emails, phonecalls, appointments, annotations }) {
  const contactIds = new Set(contacts.map((c) => c.contactid));
  const interactions = [];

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

  const notesByContact = new Map();
  for (const note of annotations) {
    const pid = note._objectid_value;
    if (!contactIds.has(pid)) continue;
    const text = [note.subject, stripHtml(note.notetext, 600)].filter(Boolean).join(': ');
    if (!text) continue;
    if (!notesByContact.has(pid)) notesByContact.set(pid, []);
    notesByContact.get(pid).push(text);
  }

  const prospects = contacts.map((c) => {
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

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.get('/api/crm/status', (_req, res) => {
  res.json({ configured: isConfigured(), orgUrl: isConfigured() ? ORG_URL : null });
});

app.get('/api/crm/data', async (_req, res) => {
  if (!isConfigured()) {
    res.status(503).json({
      error: 'Dynamics connection not configured. Set DYNAMICS_TENANT_ID, DYNAMICS_CLIENT_ID, DYNAMICS_CLIENT_SECRET, and DYNAMICS_ORG_URL in server/.env.',
    });
    return;
  }

  try {
    const [contacts, emails, phonecalls, appointments, annotations] = await Promise.all([
      dataverseGet(
        '/contacts?$select=contactid,firstname,lastname,jobtitle,emailaddress1,telephone1,mobilephone,description,createdon&$expand=parentcustomerid_account($select=name)&$filter=statecode eq 0'
      ),
      dataverseGet('/emails?$select=activityid,subject,description,createdon,_regardingobjectid_value'),
      dataverseGet('/phonecalls?$select=activityid,subject,description,createdon,_regardingobjectid_value'),
      dataverseGet('/appointments?$select=activityid,subject,description,createdon,_regardingobjectid_value'),
      dataverseGet('/annotations?$select=annotationid,subject,notetext,createdon,_objectid_value&$filter=isdocument eq false'),
    ]);

    res.json(buildDataset({ contacts, emails, phonecalls, appointments, annotations }));
  } catch (error) {
    console.error('CRM sync failed:', error);
    res.status(502).json({ error: error instanceof Error ? error.message : 'CRM sync failed' });
  }
});

app.listen(PORT, () => {
  console.log(`CRM proxy listening on http://localhost:${PORT}`);
  if (!isConfigured()) {
    console.log('⚠ Dynamics credentials not set — /api/crm/data will return 503. See server/.env.example.');
  }
});
