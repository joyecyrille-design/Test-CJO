# Architecture & Design Documentation

## Overview

The Asset Management CRM is a **client-side React application** with direct integration to the Anthropic Claude API. It uses React Context for state management and localStorage for data persistence.

**No backend required.** All AI calls are made directly from the browser to Anthropic's API.

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + TypeScript | Component library, state management, views |
| **Styling** | Tailwind CSS + custom theme | Responsive financial-grade UI |
| **Build** | Vite | Fast development and production builds |
| **AI** | Anthropic Claude Sonnet 4 | Narrative generation, recommendations, briefs |
| **State** | React Context + localStorage | Global app state, data persistence |
| **HTTP** | Anthropic SDK (@anthropic-ai/sdk) | API client |

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser (Client)                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              React Components                        │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │ Dashboard (Kanban Pipeline)                    │ │  │
│  │  │ ├─ ProspectCard × 4                            │ │  │
│  │  │ └─ Stage Columns (Discovery/Education/etc)    │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │ ProspectProfile (Detail View)                  │ │  │
│  │  │ ├─ ContactInfo                                 │ │  │
│  │  │ ├─ CommunicationPreferences                    │ │  │
│  │  │ ├─ RelationshipContext                         │ │  │
│  │  │ ├─ JourneyTimeline                             │ │  │
│  │  │ ├─ InteractionLog (form)                       │ │  │
│  │  │ └─ AIRecommendations (AI trigger buttons)      │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │ Settings                                       │ │  │
│  │  │ ├─ API Key Configuration                       │ │  │
│  │  │ └─ Working Language Selection                  │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  └─────────────────────────────────────────────────────┘  │
│                           ↓                               │
│  ┌─────────────────────────────────────────────────────┐  │
│  │       React Context (AppContext.tsx)               │  │
│  │                                                     │  │
│  │  Global State:                                      │  │
│  │  ├─ prospects: Prospect[]                           │  │
│  │  ├─ funds: Fund[]                                   │  │
│  │  ├─ interactions: Interaction[]                     │  │
│  │  ├─ plannedContent: PlannedContent[]               │  │
│  │  └─ settings: AppSettings                           │  │
│  │                                                     │  │
│  │  Methods:                                           │  │
│  │  ├─ addProspect / updateProspect / deleteProspect  │  │
│  │  ├─ addInteraction / addPlannedContent             │  │
│  │  ├─ getProspectInteractions(id)                    │  │
│  │  ├─ getFundById(id)                                │  │
│  │  └─ updateSettings(partial)                        │  │
│  └─────────────────────────────────────────────────────┘  │
│                           ↓                               │
│  ┌─────────────────────────────────────────────────────┐  │
│  │      localStorage (Browser Data Persistence)       │  │
│  │                                                     │  │
│  │  Key-value pairs:                                   │  │
│  │  ├─ "prospects" → JSON                              │  │
│  │  ├─ "funds" → JSON                                  │  │
│  │  ├─ "interactions" → JSON                           │  │
│  │  ├─ "plannedContent" → JSON                         │  │
│  │  └─ "anthropic-api-key" → encrypted string         │  │
│  │                                                     │  │
│  │  (Syncs automatically on every state change)       │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                           ↓
                    (API Calls via HTTPS)
┌─────────────────────────────────────────────────────────────┐
│              Anthropic API (External Service)               │
├─────────────────────────────────────────────────────────────┤
│  Models: claude-sonnet-4-20250514                           │
│  Max tokens per request: 1000                               │
│                                                             │
│  Endpoints:                                                 │
│  ├─ POST /messages (AI text generation)                     │
│  │  ├─ Narrative Thread (intro paragraphs)                  │
│  │  ├─ Journey Planner (3-month recommendations)            │
│  │  ├─ Call/Meeting Trigger (action recommendations)        │
│  │  ├─ Prospect Summary (pre-call briefs)                   │
│  │  ├─ Content Gap Detection (staleness alerts)             │
│  │  └─ Draft Outreach (message generation)                  │
│  │                                                          │
│  └─ (All calls authenticated with sk-ant-* API key)        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Data Model

### Core Entities

#### **Prospect**
```typescript
{
  id: string
  firstName: string
  lastName: string
  company: string
  role: string
  aumManaged: string
  investorType: 'family_office' | 'pension' | 'endowment' | 'wealth_manager' | 'bank'
  contact: ContactInformation
  communicationPreferences: CommunicationPreferences
  relationshipContext: RelationshipContext
  journeyStage: JourneyStage  // 'discovery' | 'education' | 'conviction' | 'decision'
  entryDate: string           // ISO date
  engagementScore: number     // 0–100
  lastInteractionDate?: string
}
```

#### **CommunicationPreferences**
```typescript
{
  language: 'fr' | 'en' | 'de' | 'it' | 'es' | 'other'
  toneRegister: 'formal_distant' | 'formal_warm' | 'familiar'
  gender: 'male' | 'female' | 'prefer_not_to_say'
  salutationOverride?: string  // If set, AI always uses this
}
```

**Why this matters:**
- **Language:** AI generates all text in the specified language
- **Tone:** "formal_distant" uses vouvoiement (French) or Sie (German); "familiar" uses tutoiement or du
- **Gender:** Ensures feminine agreement in French ("Chère Madame", "elle") and German ("Frau", "Sie")
- **Salutation:** Hardcoded override bypasses AI generation ("Chère Sophie," instead of auto-generated)

#### **Fund**
```typescript
{
  id: string
  name: string
  assetClass: string
  strategy: string
  sellingPoints: [string, string, string]
  targetProfiles: InvestorType[]
  minimumTicket: string
  performanceHighlight: string
}
```

#### **Interaction**
```typescript
{
  id: string
  prospectId: string
  type: 'email_sent' | 'call_made' | 'meeting_held' | 'content_shared' | 'event_attended'
  date: string  // ISO date
  outcome?: string
  nextAction?: string
  contentType?: ContentType
  contentTitle?: string
}
```

#### **PlannedContent**
```typescript
{
  id: string
  prospectId: string
  contentType: ContentType
  title: string
  month: string  // 'YYYY-MM'
  fundId: string
  status: 'planned' | 'sent' | 'delivered'
  narrativeIntro?: string  // AI-generated intro paragraph
  createdAt: string
}
```

### Types & Enums

Located in `src/types.ts`:

```typescript
type Language = 'fr' | 'en' | 'de' | 'it' | 'es' | 'other'
type ToneRegister = 'formal_distant' | 'formal_warm' | 'familiar'
type Gender = 'male' | 'female' | 'prefer_not_to_say'
type InvestorType = 'family_office' | 'pension' | 'endowment' | 'wealth_manager' | 'bank'
type RiskProfile = 'conservative' | 'balanced' | 'growth'
type JourneyStage = 'discovery' | 'education' | 'conviction' | 'decision'
type RelationshipWarmth = 'cold' | 'lukewarm' | 'warm' | 'strong'
type ContactChannel = 'email' | 'phone' | 'linkedin' | 'whatsapp'
type TimeToContact = 'morning' | 'afternoon' | 'end_of_day' | 'no_preference'
type HowWeMet = 'conference' | 'referral' | 'cold_outreach' | 'existing_client' | 'other'
type InteractionType = 'email_sent' | 'call_made' | 'meeting_held' | 'content_shared' | 'event_attended'
type ContentType = 'market_insight' | 'fund_update' | 'case_study' | 'thought_leadership' | 'event_invitation'
type ActionTrigger = 'send_content' | 'call_now' | 'propose_meeting' | 'invite_to_event'
```

## State Management with React Context

### AppContext (src/context/AppContext.tsx)

The single source of truth for all app data.

**Provider:**
```tsx
<AppProvider>
  <App />
</AppProvider>
```

**Hook Usage:**
```tsx
const {
  prospects,
  funds,
  interactions,
  plannedContent,
  settings,
  
  // CRUD operations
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
  
  // Query helpers
  getProspectInteractions,
  getProspectPlannedContent,
  getFundById,
  getProspectById,
} = useAppContext()
```

**Persistence:**
Every state change automatically syncs to `localStorage`:
```javascript
useEffect(() => {
  localStorage.setItem('prospects', JSON.stringify(prospects))
}, [prospects])
```

On page reload, data restores from localStorage.

## AI Services (src/services/anthropicService.ts)

All Anthropic API calls centralized here. Each function:
1. Takes prospect/interaction/context data
2. Builds a carefully-crafted prompt
3. Calls Claude Sonnet 4 with max_tokens=1000
4. Parses and returns the result

### Function Signatures

#### generateNarrativeThread
```typescript
async (
  client: Anthropic,
  prospect: Prospect,
  contentType: string,
  contentTitle: string,
  fund: Fund
) => Promise<string>
```
**Output:** 3–5 sentence personalized intro paragraph
**Respects:** Language, tone, gender agreement, salutation

#### generateJourneyPlan
```typescript
async (
  client: Anthropic,
  prospect: Prospect,
  funds: Fund[],
  recentInteractions: Interaction[],
  plannedContent: PlannedContent[]
) => Promise<JourneyPlannerOutput>
```
**Output:** JSON with 3 monthly content recommendations
**Each includes:** month, contentType, title, fundId, rationale

#### generateCallMeetingTrigger
```typescript
async (
  client: Anthropic,
  prospect: Prospect,
  recentInteractions: Interaction[],
  daysRec?: number
) => Promise<AIRecommendation>
```
**Output:** Recommended action (send_content / call_now / propose_meeting / invite_to_event)
**Includes:** Rationale, suggested message, talking points

#### generateProspectSummary
```typescript
async (
  client: Anthropic,
  prospect: Prospect,
  recentInteractions: Interaction[],
  workingLanguage: 'fr' | 'en'
) => Promise<string>
```
**Output:** One-paragraph pre-call brief in salesperson's language
**Includes:** What they know, what resonated, objections, focus areas

#### detectContentGap
```typescript
async (
  client: Anthropic,
  prospect: Prospect,
  recentInteractions: Interaction[],
  funds: Fund[]
) => Promise<{ hasGap: boolean; recommendation: string }>
```
**Output:** Boolean + re-engagement content recommendation
**Triggers:** If >42 days since last interaction

#### draftOutreach
```typescript
async (
  client: Anthropic,
  prospect: Prospect,
  channel: 'email' | 'linkedin' | 'whatsapp' | 'sms',
  contextMessage?: string
) => Promise<string>
```
**Output:** Complete message ready to copy-paste
**Respects:** Language, tone, gender, salutation, channel constraints

## Component Architecture

### Views (Full-Screen Components)

#### Dashboard (src/components/Dashboard.tsx)
- **Purpose:** Main pipeline view
- **Display:** 4 columns (discovery/education/conviction/decision)
- **Cards:** ProspectCard × N (one per prospect)
- **Interactions:** Click card to open ProspectProfile

#### ProspectProfile (src/components/ProspectProfile.tsx)
- **Purpose:** Detailed prospect view
- **Layout:** Left 2/3 (details) + right 1/3 (AI sidebar)
- **Sub-components:** ContactInfo, CommunicationPreferences, RelationshipContext, JourneyTimeline, InteractionLog, AIRecommendations
- **Interactions:** Add interactions, trigger AI features

#### Settings (src/components/Settings.tsx)
- **Purpose:** Configuration and API key setup
- **Sections:** API Key, Working Language, About
- **Persistence:** All changes saved to localStorage via updateSettings()

### Reusable Components

#### ProspectCard (src/components/ProspectCard.tsx)
- **Purpose:** Individual prospect in Kanban column
- **Display:** Name, role, company, engagement bar, language flag, tone badge
- **Colors:** Conditional based on engagement score (green/amber/red)
- **Click:** Triggers parent's onSelect callback

#### ProspectProfile Subcomponents (src/components/ProspectProfile/*.tsx)
- **ContactInfo:** Email, phone, LinkedIn, preferred channel
- **CommunicationPreferences:** Language, tone, gender, salutation preview
- **RelationshipContext:** How met, warmth, risk, funds, notes
- **JourneyTimeline:** Visual timeline of past interactions
- **InteractionLog:** Form to add new interaction
- **AIRecommendations:** Sticky panel with 4 AI feature buttons

## Styling & Theme

### Tailwind Configuration (tailwind.config.js)

Custom color palette:
```javascript
colors: {
  navy: {
    50: '#f8f9fb',
    100: '#f0f2f7',
    // ... gradation to ...
    900: '#1a1f2e',  // Very dark navy background
  },
  gold: '#d4af37',    // Accent for headings and CTAs
  accent: '#00d4ff',  // Electric cyan for links and highlights
}
```

### Typography

```javascript
fontFamily: {
  serif: ['Playfair Display', 'serif'],     // Headings (h1, h2, etc)
  mono: ['Courier New', 'monospace'],       // Data/metrics
}
```

### Responsive Design
- **Mobile-first:** Base styles for mobile, media queries for tablet/desktop
- **Breakpoints:** Use Tailwind defaults (sm, md, lg, xl, 2xl)
- **Grid:** 1 column (mobile) → 2 columns (tablet) → 4 columns (desktop) on Dashboard

## Build & Deployment

### Development (Vite)

```bash
npm run dev
```

- **Entry:** index.html → src/main.tsx → App.tsx
- **Hot reload:** Changes reflect instantly
- **Port:** 5173 (or next available)

### Type Checking

```bash
npm run type-check
```

Runs TypeScript compiler in noEmit mode (no output, just validation).

### Production Build

```bash
npm run build
```

- **Output:** dist/ folder
- **Optimizations:** Code splitting, tree-shaking, minification
- **Size:** ~250–350 KB (with React + Tailwind)

### Deployment Options

1. **Vercel** — `vercel deploy`
2. **Netlify** — Drag-drop dist/ or connect git
3. **AWS S3** — Upload dist/ to S3, CloudFront for CDN
4. **Self-hosted** — Any static file server (nginx, Apache)

## API Key Security

### Client-Side Storage
API key stored in `localStorage` under key `"anthropic-api-key"`.

**Risk mitigation:**
- ✅ Never exposed in source code or git
- ✅ Never sent to our servers
- ✅ Only sent to Anthropic's official API
- ❌ **Not** cryptographically secured (localStorage is plaintext-accessible to JavaScript)

**Best practices:**
- Use a **restricted API key** with rate limits and usage quotas
- Only expose in **trusted environments** (your own device, corporate network)
- **Never** expose in public-facing URLs or share with untrusted parties
- For production SaaS, implement a **backend proxy** to handle API calls server-side

## Extensibility

### Adding a New AI Feature

1. **Add a function to anthropicService.ts:**
   ```typescript
   export async function myNewFeature(
     client: Anthropic,
     prospect: Prospect,
     // ... other params
   ): Promise<string> {
     const prompt = `... carefully craft prompt ...`
     const message = await client.messages.create({
       model: 'claude-sonnet-4-20250514',
       max_tokens: 1000,
       messages: [{ role: 'user', content: prompt }],
     })
     return message.content[0].type === 'text' ? message.content[0].text : ''
   }
   ```

2. **Call it from a component:**
   ```tsx
   const handleMyFeature = async () => {
     const client = new Anthropic({ apiKey: settings.apiKey })
     const result = await myNewFeature(client, prospect)
     setResult(result)
   }
   ```

### Adding a New Data Type

1. **Define in src/types.ts**
2. **Add CRUD methods to AppContext**
3. **Sync to localStorage in useEffect**
4. **Create UI component to display/edit**

### Adding a New View

1. **Create component in src/components/**
2. **Add case to App.tsx view switcher**
3. **Add route/button to navigate to it**

## Testing & QA Checklist

- [ ] Dashboard loads with 4 seed prospects
- [ ] Click prospect card → opens profile
- [ ] Click back → returns to dashboard
- [ ] All 4 prospects show correct language flag + tone badge
- [ ] Settings page loads and saves API key
- [ ] API key persists across page reload
- [ ] Click "Action Trigger" → AI response appears
- [ ] Response is appropriate for prospect's stage/engagement
- [ ] Click "Call Brief" → Summary appears
- [ ] Summary is in configured working language (FR or EN)
- [ ] Click "Check Gap" → Appropriate response (gap or no gap)
- [ ] Click "Draft Email" → Full message appears with correct salutation
- [ ] Message respects prospect's language and tone
- [ ] Add Interaction form works; interaction appears in timeline
- [ ] Engagement bars and colors update correctly
- [ ] localStorage persists all data across reload
- [ ] Responsive design works on mobile (small viewport)
- [ ] No console errors

## Future Architecture Considerations

### Backend API
For production, consider:
- Node.js/Python backend to proxy Anthropic calls
- User authentication and team management
- Database (PostgreSQL) for multi-device sync
- Rate limiting and API key management

### Real-Time Collaboration
- WebSocket for live updates across team members
- Conflict resolution for simultaneous edits

### Advanced AI
- Fine-tuned models for your specific fund narratives
- Embeddings for similar prospect/content matching
- Prompt caching for repeated scenarios

### Analytics & Reporting
- Funnel analysis (discovery → decision conversion)
- Pipeline velocity (avg days per stage)
- Engagement trends over time
- Content performance metrics

---

**This architecture is designed for rapid iteration and MVP validation.** It can scale from single user → team → enterprise with minimal refactoring.
