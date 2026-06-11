# Asset Management CRM

A **full-stack, storytelling-driven CRM** tailored for asset management sales professionals. Helps sell investment funds through personalized, narrative-driven prospect journeys with AI-powered recommendations and multilingual communication support.

## Core Concept

Each prospect follows a **"storytelling journey"** — a curated sequence of monthly touchpoints (max 2–3 content pieces per month) that progressively builds conviction toward a fund subscription. The CRM tells the salesperson **WHAT to send, WHEN to call, and WHEN to meet**, based on prospect engagement and journey stage.

## Key Features

### Pipeline Management
- **Kanban-style dashboard** with 4 journey stages:
  - **Discovery** — Initial interest, low familiarity
  - **Education** — Building awareness of strategy & track record
  - **Conviction** — Deepening interest, handling objections
  - **Decision** — Ready to discuss terms & ticket size
- Color-coded engagement scoring (green/amber/red)
- Quick prospect cards with language flags and tone badges

### Multilingual, Culturally-Aware Communication
- **6 languages** supported: French, English, German, Italian, Spanish, other
- **3 tone registers**:
  - Formal Distant (e.g., "Cher Monsieur Dupont", vouvoiement strict)
  - Formal Warm (professional but personable, vouvoiement with first name)
  - Familiar (tutoiement, first name, relaxed register)
- **Gender-aware salutations** and pronoun agreement
- **Salutation overrides** for precise, hardcoded addressing
- All AI-generated content respects these preferences

### AI-Powered Features (Claude Opus 4.8)
1. **Action Trigger** — Analyzes engagement and recommends next step: send_content / call_now / propose_meeting / invite_to_event
2. **Call Brief** — One-click AI summary before a call: "Here's what [Name] knows, what resonated, what to focus on"
3. **Content Gap Detection** — Flags if prospect hasn't been touched in 6+ weeks
4. **Draft Message** — AI drafts outreach email/LinkedIn/WhatsApp in correct language, register, and salutation
5. **Journey Planner** — Recommends next 3 monthly content pieces with rationale
6. **Narrative Thread** — AI-generated intro paragraph for each content piece
7. **Daily Briefing** — Reads every email and note across all prospects and produces a focus summary, insights, and a prioritized to-do list

### Sales Insights & Daily Briefing
The **Insights** tab turns the CRM's communication record into day-to-day guidance:
- **AI briefing** — Claude reads all emails, calls, meetings, and notes (deliberately excluding opportunities and fund-interest data) and returns:
  - *Today's Focus* — a short summary of where attention should go
  - *Insights* — patterns, risks, and openings spotted across communications
  - *To-Do List* — concrete, prioritized tasks grounded in specific emails/notes, persisted across sessions with check-off and delete
  - *Suggested Routines* — views and reports worth checking regularly
- **Always-on reports** (no API key required):
  - *This Week's Activity* — emails / calls / meetings counters
  - *Promised Follow-Ups* — pending next actions from the interaction log
  - *Going Quiet* — prospects with no touchpoint in 21+ days

### Prospect Management
- Full contact information (email, phone, LinkedIn)
- Relationship context (how we met, warmth level, risk profile)
- Fund interests and investor type tracking
- Engagement scoring (auto-calculated from interactions)
- Timestamped notes and interaction history

### Fund Catalogue
- Pre-loaded with 3 sample funds
- Tracks fund strategy, selling points, target investors
- Minimum ticket size and performance highlights
- Content tagged to funds

### Interaction Tracking
- Log interactions: email_sent / call_made / meeting_held / content_shared / event_attended
- Timeline view showing full journey progression
- Outcome and next-action tracking

### Dynamics 365 Connection (optional)
Instead of local sample data, the app can read directly from Microsoft Dynamics 365:
- **Delegated sign-in (recommended):** you log in with your own Microsoft account (MSAL popup, PKCE — no secret anywhere). The browser calls the Dataverse Web API directly with your short-lived token, so the tool only sees what you can see, MFA/conditional access apply, and audit logs show you personally
- **Service connection (advanced):** a small Node proxy (`server/`) using client credentials, for unattended/scheduled syncs only
- Both pull **contacts, emails, phone calls, appointments, and notes (annotations)** and map them onto the app's prospect/interaction model
- **Never queries opportunities** — the insights engine works purely from communications and notes
- One-click **Sign in with Microsoft & Sync** in Settings; local sample data remains available as a fallback ("Restore sample data")

## Tech Stack

- **Frontend:** React 18 + TypeScript
- **Styling:** Tailwind CSS + custom navy/gold theme
- **Build:** Vite
- **AI:** Anthropic Claude API (Claude Opus 4.8)
- **State:** React Context + localStorage persistence
- **CRM:** optional Express proxy for Dynamics 365 (Dataverse Web API); local mode needs no backend

## Project Structure

```
src/
├── App.tsx                          # Main app shell
├── main.tsx                         # React entry point
├── index.css                        # Tailwind + custom styles
├── types.ts                         # TypeScript types & interfaces
├── seedData.ts                      # 4 sample prospects, 3 funds, interactions
│
├── context/
│   └── AppContext.tsx              # Global app state management
│
├── services/
│   └── anthropicService.ts         # Anthropic API wrapper functions
│       • generateNarrativeThread()
│       • generateJourneyPlan()
│       • generateCallMeetingTrigger()
│       • generateProspectSummary()
│       • detectContentGap()
│       • draftOutreach()
│       • generateSalesBriefing()
│
├── components/
│   ├── Dashboard.tsx               # Main pipeline view (Kanban)
│   ├── ProspectCard.tsx            # Individual prospect card
│   ├── ProspectProfile.tsx         # Full prospect detail view
│   ├── Settings.tsx                # API key & app settings
│   │
│   └── ProspectProfile/
│       ├── ContactInfo.tsx         # Email, phone, LinkedIn, channel preference
│       ├── CommunicationPreferences.tsx  # Language, tone, gender, salutation
│       ├── RelationshipContext.tsx      # How we met, warmth, risk, funds
│       ├── JourneyTimeline.tsx         # Visual interaction timeline
│       ├── InteractionLog.tsx          # Add new interaction form
│       └── AIRecommendations.tsx       # Trigger, brief, gap, draft buttons
│
├── vite.config.ts                  # Vite configuration
├── tsconfig.json                   # TypeScript config
├── tailwind.config.js              # Tailwind theme (navy, gold, accent)
├── postcss.config.js               # PostCSS plugins
└── index.html                      # HTML entry point
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Get Your API Key

1. Go to [console.anthropic.com](https://console.anthropic.com/account/keys)
2. Create or copy an existing API key
3. Keep it safe — you'll configure it in the app

### 3. Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173` (or next available port).

### 4. Configure API Key

1. Click the ⚙️ Settings icon in the top-right
2. Paste your Anthropic API key
3. (Optional) Choose your working language for AI briefs
4. Click **Save Settings**

### 5. (Optional) Connect Dynamics 365

**Recommended — sign in with your own account (no secrets):**

1. Ask IT for (or create) an Entra ID app registration of type **Single-page application** with:
   - Redirect URI: `http://localhost:5173` (or wherever the app is hosted)
   - Delegated API permission: Dynamics CRM → `user_impersonation`
2. In Settings → **Dynamics 365 Connection**, enter the **tenant ID**, **application (client) ID**, and your
   **org URL** (e.g. `https://yourorg.crm.dynamics.com`) — these are identifiers, not secrets
3. Click **Sign in with Microsoft & Sync** — a Microsoft login popup appears, then your contacts, emails,
   calls, meetings, and notes load directly from Dataverse

**Advanced — unattended service connection** (for scheduled jobs, e.g. an automatic morning briefing):

1. Use an app registration with a client secret added as an **application user** in Dynamics
2. Copy `server/.env.example` to `server/.env`, fill in the four values, and run `npm run server`
3. In Settings → Dynamics 365 Connection → *Advanced*, click **Sync via service connection**

Both paths read contacts, emails, calls, meetings, and notes — opportunities are never queried.
Synced data persists in the browser; **Restore sample data** brings back the demo dataset.

Your API key is stored in browser localStorage and never sent to external servers (except Anthropic).

## Seed Data

The app comes pre-loaded with realistic sample data:

### Prospects
1. **Marc Dupont** (🇫🇷 Family Office, €850M AUM)
   - French, formal distant, male
   - Stage: Conviction (78 engagement)
   - 5 interactions in timeline
   
2. **Sophie Renard** (🇫🇷 Wealth Manager, €420M AUM)
   - French, familiar, female (tutoiement)
   - Stage: Education (52 engagement)
   - Referred contact

3. **James Mitchell** (🇬🇧 Pension Fund, £2.3B AUM)
   - English, formal warm, male
   - Stage: Discovery (35 engagement)
   - Cold outreach

4. **Margot Schneider** (🇩🇪 Private Bank, €1.2B AUM)
   - German, formal distant, female
   - Stage: Decision (89 engagement)
   - Ready to allocate CHF 50M+

### Funds
- **European Infrastructure Fund** — Infrastructure, 12% IRR, min €5M
- **Private Credit Fund II** — Credit, 8.9% return, min €2M
- **Global Real Assets** — Real Assets, 11.5% IRR, min €10M

### Interactions
Full 3-month history for Marc Dupont showing:
- Email sent → opened & clicked
- Fund update → requested call
- Call made → discussed ticket size
- Case study shared → asked for details
- Meeting held → strong conviction

## Usage

### Dashboard View
- See all prospects organized by journey stage
- Quick glance at engagement score, language, tone preference
- Click a card to open prospect profile

### Prospect Profile
- **Contact block** — email, phone, LinkedIn with preferred channel
- **Communication preferences** — language, tone, gender, salutation preview
- **Relationship context** — how you met, warmth, risk profile, fund interests
- **Journey timeline** — visual history of all interactions
- **Interaction log** — quick form to add new touchpoints
- **AI recommendations panel** (sticky on right):
  - **Action** — What to do next (call/email/content/event)
  - **Brief** — Summary for pre-call prep
  - **Gap** — Detect if engagement is stale
  - **Draft** — AI-generated message in correct language/tone/salutation

### Settings
- **API Key** — Configure your Anthropic credentials
- **Working Language** — Choose default language for AI briefs (salesperson's language)
- **About** — Feature overview and attribution

## AI Feature Details

### Narrative Thread
Generates a 3–5 sentence personalized intro paragraph for each content piece.
- **Respects:** Language, tone register, gender agreement, salutation
- Example outputs:
  - FR/formal distant/male → "Cher Monsieur Dupont, Dans un contexte de..."
  - FR/familiar/female → "Salut Sophie, Je pensais à toi en lisant..."
  - EN/formal warm/male → "Dear James, Given your focus on..."
  - DE/formal/female → "Sehr geehrte Frau Müller, Im Hinblick auf..."

### Journey Planner
Given stage + previous content, recommends 3 monthly content pieces.
- Content types: market_insight / fund_update / case_study / thought_leadership / event_invitation
- Includes rationale for each recommendation

### Call/Meeting Trigger
Analyzes engagement score, journey stage, last interaction date.
- Recommends: send_content / call_now / propose_meeting / invite_to_event
- Includes suggested talking points and message starters

### Prospect Summary
One-click AI brief before a call or meeting.
- Available in your working language (set in Settings)
- Summarizes: what they know, what resonated, objections/hesitations, focus areas

### Content Gap Detection
Flags if a prospect hasn't been touched in 6+ weeks.
- Recommends re-engagement content
- Helps prevent deals from going stale

### Draft Message
AI generates a complete outreach message ready to copy-paste.
- Auto-detects channel (email/LinkedIn/WhatsApp) based on preference
- Respects language, register, gender agreement, and salutation
- Customizable context message

## Design Philosophy

**Financial-grade, refined aesthetic** — Think Bloomberg meets modern VC dashboard.
- **Color palette:** Dark navy/slate (navy-900, slate-50) with gold (#d4af37) and electric blue/cyan (#00d4ff) accents
- **Typography:** Playfair Display serif for headings, Courier New monospace for data
- **Feel:** Confident, institutional, professional — not a startup toy
- **Spacing:** Clean, breathing room; no clutter
- **Interaction:** Smooth transitions; purposeful hover/active states

## API Token Usage

Each AI call uses approximately:
- **Journey Planner:** ~300–400 tokens
- **Narrative Thread:** ~200–300 tokens
- **Call/Meeting Trigger:** ~150–250 tokens
- **Prospect Summary:** ~200–400 tokens
- **Content Gap Detection:** ~150–200 tokens
- **Draft Message:** ~250–400 tokens

The daily briefing reads the full communication record, so it scales with CRM size (~1–4k input tokens for 10–15 prospects per run). Typical salesperson using 10–15 prospects might use a few thousand tokens/month plus one briefing run per working day.

## Building & Deploying

### Development
```bash
npm run dev
```

### Type Checking
```bash
npm run type-check
```

### Production Build
```bash
npm run build
```

Output goes to `dist/` folder — can be deployed to any static host (Vercel, Netlify, S3, etc.).

### Preview Production Build
```bash
npm run preview
```

## Future Enhancements

- **Monthly Content Planner** — Calendar view with drag-drop scheduling
- **Fund Catalogue Manager** — Full CRUD for funds and content assets
- **Email Sync** — Automatically import sent emails and replies
- **Slack/Outlook Integration** — Real-time reminders and logging
- **Advanced Analytics** — Conversion funnel, pipeline velocity, deal probability
- **Batch AI Operations** — Journey plans for multiple prospects at once
- **Content Library** — Curated asset repository with AI tagging
- **Multi-user Collaboration** — Team management and shared workspaces
- **Mobile App** — React Native companion for iOS/Android
- **Backend API** — Node.js/Python backend for multi-device sync and security

## License

Internal proprietary tool for asset management sales professionals.

## Support

For issues, feature requests, or feedback, refer to the project documentation or contact your development team.

---

**Built with** ❤️ **for the modern asset manager.**
