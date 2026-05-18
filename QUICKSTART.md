# Quick Start Guide

Get the Asset Management CRM running in **5 minutes**.

## Prerequisites

- Node.js 18+ and npm
- An Anthropic API key (get one free at [console.anthropic.com](https://console.anthropic.com/account/keys))

## 1. Install & Run

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app opens automatically at `http://localhost:5173`.

## 2. Configure API Key

1. Click the **⚙️ Settings** button (top-right)
2. Paste your Anthropic API key in the "API Key" field
3. (Optional) Choose your working language for AI briefs
4. Click **Save Settings**

Your key is stored locally in your browser — never transmitted to external servers.

## 3. Explore the Dashboard

You're now viewing the **Pipeline Dashboard** with 4 pre-loaded prospects:

- **Marc Dupont** 🇫🇷 (Family Office, Conviction stage, 78 engagement)
- **Sophie Renard** 🇫🇷 (Wealth Manager, Education stage, 52 engagement)
- **James Mitchell** 🇬🇧 (Pension Fund, Discovery stage, 35 engagement)
- **Margot Schneider** 🇩🇪 (Private Bank, Decision stage, 89 engagement)

Color-coded cards:
- 🟢 **Green** = 80+ engagement (on track)
- 🟡 **Amber** = 60–79 engagement (follow up soon)
- 🔴 **Red** = <60 engagement (at risk)

## 4. Open a Prospect Profile

Click any prospect card to see their full profile:
- Contact information and preferred channels
- Language, tone, and communication preferences
- Relationship history and fund interests
- Interaction timeline with past touchpoints
- Form to log new interactions

## 5. Try an AI Feature

On the right side of the profile, find the **AI Recommendations** panel:

### **Action Trigger**
Click **Get Action Trigger** to see what to do next (call/email/content/event) based on engagement and stage.

### **Call Brief**
Click **Generate Call Brief** for a pre-call summary of what they know, what resonated, and what to focus on.

### **Content Gap**
Click **Check for Content Gap** to see if they haven't been touched in 6+ weeks.

### **Draft Message**
Click **Draft [Channel]** to generate an AI-written email/LinkedIn message in their preferred language and tone, with correct salutation.

## 6. Try Different Languages

Notice the language flags (🇫🇷 🇬🇧 🇩🇪) on prospect cards:

- **Marc & Sophie** are French prospects
  - Marc prefers formal distant ("Cher Monsieur")
  - Sophie prefers familiar ("Salut Sophie,")
- **James** is English (formal warm)
- **Margot** is German (formal distant)

Generate AI content for each to see how the model adapts language, tone, and gender agreement.

## 7. Add an Interaction

Scroll to the bottom of the profile and find **Add Interaction**:

1. Click the **+** button to expand the form
2. Select interaction type (email_sent, call_made, meeting_held, etc.)
3. Set the date
4. Add outcome and next action (optional)
5. Click **Log Interaction**

The interaction appears in the journey timeline.

## Common Tasks

### View Interaction History
Scroll to **Journey Timeline** — shows all touchpoints in chronological order with outcomes and next steps.

### See Relationship Context
On the profile, find **Relationship Context** block:
- How you met (conference, referral, cold outreach, etc.)
- Relationship warmth (cold, lukewarm, warm, strong)
- Risk profile (conservative, balanced, growth)
- Funds they're interested in
- Notes on the relationship

### Find Prospects by Stage
On the dashboard, the 4 columns show prospects grouped by journey stage. Drag cards mentally through the pipeline as they progress.

### Change App Settings
Click ⚙️ **Settings** to:
- Update your API key
- Change your working language (for AI briefs)
- View feature documentation

## Demo Data

The app comes with realistic sample data to explore immediately:

**3 Sample Funds:**
- European Infrastructure Fund (Infrastructure)
- Private Credit Fund II (Credit)
- Global Real Assets (Real Assets)

**4 Sample Prospects:**
- 3-month interaction history for Marc Dupont (showing full journey)
- Different communication preferences across languages and tones
- Various engagement scores and relationship warmth levels

**Seed Interactions:**
- Show realistic patterns: email → opened → call → meeting → positive outcome

## Troubleshooting

### "API key not configured" Error
→ Go to Settings, paste your API key, and save.

### AI features not working
→ Check your API key in Settings. Ensure it starts with `sk-ant-`.

### App feels slow
→ Make sure you have internet connection. API calls to Anthropic take 1–3 seconds.

### Want to reset data?
→ Open browser dev tools → Application → Local Storage → Clear all → Refresh page.
→ The app reloads with fresh seed data.

## Next Steps

1. **Add your own prospects** — Click "Add New Prospect" (coming in future version) or manually modify seed data in `src/seedData.ts`

2. **Customize funds** — Edit the fund catalogue to match your products

3. **Try the journey planner** (future feature) — AI recommends next 3 months of content for a prospect

4. **Integrate with email** (future feature) — Auto-sync sent emails and replies

5. **Deploy to production** — Run `npm run build` and deploy `dist/` folder to Netlify, Vercel, or S3

## Getting Help

- **Feature overview:** See README.md
- **Architecture details:** Check `src/` folder structure
- **API details:** Review `src/services/anthropicService.ts`
- **Type definitions:** See `src/types.ts`

## What's Inside

- **React 18** + TypeScript for type safety
- **Tailwind CSS** with custom financial-grade theme
- **Vite** for fast development and builds
- **Anthropic Claude Sonnet 4** for AI features
- **localStorage** for persistence (no backend)
- **Zero setup** — just install, configure API key, run

---

**You're all set! Explore the app and start managing your prospect journey.** 🚀
