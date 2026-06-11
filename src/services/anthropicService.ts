import Anthropic from '@anthropic-ai/sdk';
import {
  Prospect,
  Interaction,
  PlannedContent,
  Fund,
  JourneyPlannerOutput,
  AIRecommendation,
  ActionTrigger,
  SalesBriefing,
  SalesTask,
} from '../types';

const MODEL = 'claude-opus-4-8';
const MAX_TOKENS = 1000;

// Models sometimes wrap JSON in markdown fences despite instructions
const parseJsonResponse = (text: string): any => {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
  return JSON.parse(cleaned);
};

const getToneDescription = (prospect: Prospect): string => {
  const { language, toneRegister, gender } = prospect.communicationPreferences;
  const genderStr = gender === 'male' ? 'male' : gender === 'female' ? 'female' : 'neutral';
  return `Language: ${language.toUpperCase()}, Tone: ${toneRegister}, Gender: ${genderStr}`;
};

const getSalutation = (prospect: Prospect): string => {
  if (prospect.communicationPreferences.salutationOverride) {
    return prospect.communicationPreferences.salutationOverride;
  }

  const { language, toneRegister, gender } = prospect.communicationPreferences;
  const firstName = prospect.firstName;
  const lastName = prospect.lastName;

  if (language === 'fr') {
    if (toneRegister === 'formal_distant') {
      return gender === 'female' ? `Chère Madame ${lastName},` : `Cher Monsieur ${lastName},`;
    } else if (toneRegister === 'formal_warm') {
      return gender === 'female' ? `Chère ${firstName},` : `Cher ${firstName},`;
    } else {
      return `Salut ${firstName},`;
    }
  } else if (language === 'de') {
    if (toneRegister === 'formal_distant') {
      return gender === 'female' ? `Sehr geehrte Frau ${lastName},` : `Sehr geehrter Herr ${lastName},`;
    } else {
      return gender === 'female' ? `Liebe ${firstName},` : `Lieber ${firstName},`;
    }
  } else if (language === 'en') {
    if (toneRegister === 'formal_warm') {
      return `Dear ${firstName},`;
    } else if (toneRegister === 'formal_distant') {
      return `Dear Mr. ${lastName},`;
    } else {
      return `Hi ${firstName},`;
    }
  } else if (language === 'it') {
    return `Caro ${firstName},`;
  } else if (language === 'es') {
    return `Estimado ${firstName},`;
  }

  return `Hello ${firstName},`;
};

export async function generateNarrativeThread(
  client: Anthropic,
  prospect: Prospect,
  contentType: string,
  contentTitle: string,
  fund: Fund
): Promise<string> {
  const salutation = getSalutation(prospect);
  const toneDesc = getToneDescription(prospect);

  const prompt = `You are an expert financial communications writer. Generate a personalized, brief 3–5 sentence introduction paragraph for a prospect.

Prospect: ${prospect.firstName} ${prospect.lastName}, ${prospect.role} at ${prospect.company}
Profile: AUM ${prospect.aumManaged}, ${prospect.investorType}
Stage: ${prospect.journeyStage}
Relationship warmth: ${prospect.relationshipContext.relationshipWarmth}

Communication Style: ${toneDesc}
Salutation: ${salutation}
Fund: ${fund.name} (${fund.strategy})
Content Type: ${contentType}
Content Title: ${contentTitle}

Rules:
- Start with the provided salutation
- Match language, tone, and gender agreement exactly
- Keep it warm but professional
- Reference their role/company context if appropriate
- Bridge from their known interests to this specific content
- NO MORE than 5 sentences total
- Output ONLY the paragraph, no metadata

If language is French, use appropriate tutoiement/vouvoiement and feminine/masculine agreement.
If language is German, use appropriate Sie/du and gender agreement.`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });

  return message.content[0].type === 'text' ? message.content[0].text : '';
}

export async function generateJourneyPlan(
  client: Anthropic,
  prospect: Prospect,
  funds: Fund[],
  recentInteractions: Interaction[],
  plannedContent: PlannedContent[]
): Promise<JourneyPlannerOutput> {
  const recentContentTypes = plannedContent.slice(-3).map((c) => c.contentType);
  const lastInteraction = recentInteractions[recentInteractions.length - 1];

  const prompt = `You are a strategic CRM planner for asset management. Recommend the next 3 monthly content pieces for a prospect.

Prospect: ${prospect.firstName} ${prospect.lastName}
Stage: ${prospect.journeyStage}
Funds of interest: ${prospect.relationshipContext.fundsOfInterest.join(', ')}
Engagement score: ${prospect.engagementScore}/100
Last interaction: ${lastInteraction?.date || 'None'} (${lastInteraction?.type || 'N/A'})

Available funds: ${funds.map((f) => `${f.id}: ${f.name} (${f.assetClass})`).join('; ')}

Recent content sent (avoid repetition): ${recentContentTypes.join(', ') || 'None yet'}

Journey guidance:
- Discovery: Focus on education and strategy overview
- Education: Deep dives on fund track record and fit
- Conviction: Handle objections, emphasize performance and risk control
- Decision: Technical documentation, terms, next steps

Output JSON in this exact format (NO markdown, just JSON):
{
  "nextThreeMonths": [
    {
      "month": "YYYY-MM",
      "contentType": "market_insight|fund_update|case_study|thought_leadership|event_invitation",
      "title": "Specific, compelling title",
      "fundId": "fund-001|fund-002|fund-003",
      "rationale": "1-2 sentences explaining why this content at this time"
    }
  ]
}`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  return parseJsonResponse(text);
}

export async function generateCallMeetingTrigger(
  client: Anthropic,
  prospect: Prospect,
  recentInteractions: Interaction[],
  daysRec = 7
): Promise<AIRecommendation> {
  const lastInteraction = recentInteractions[recentInteractions.length - 1];
  const daysSinceInteraction = lastInteraction
    ? Math.floor((Date.now() - new Date(lastInteraction.date).getTime()) / (1000 * 60 * 60 * 24))
    : 999;

  const prompt = `You are a sales engagement strategist. Analyze this prospect and recommend the next action.

Prospect: ${prospect.firstName} ${prospect.lastName}, ${prospect.role}
Stage: ${prospect.journeyStage}
Engagement: ${prospect.engagementScore}/100
Days since last interaction: ${daysSinceInteraction}
Relationship warmth: ${prospect.relationshipContext.relationshipWarmth}

Last interaction: ${lastInteraction ? `${lastInteraction.type} on ${lastInteraction.date}` : 'Never'}

Recommend one of:
- send_content (if they need fresh material to stay engaged)
- call_now (if warmth + engagement warrant direct conversation)
- propose_meeting (if conviction is high and terms/structure discussion needed)
- invite_to_event (if peer/group setting makes sense)

Output JSON:
{
  "actionTrigger": "send_content|call_now|propose_meeting|invite_to_event",
  "rationale": "1-2 sentences",
  "suggestedMessage": "Optional: 1-line suggested subject line or message",
  "suggestedTalkingPoints": ["Point 1", "Point 2"]
}`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  const parsed = parseJsonResponse(text);
  return {
    actionTrigger: parsed.actionTrigger,
    rationale: parsed.rationale,
    suggestedMessage: parsed.suggestedMessage,
    suggestedTalkingPoints: parsed.suggestedTalkingPoints || [],
  };
}

export async function generateProspectSummary(
  client: Anthropic,
  prospect: Prospect,
  recentInteractions: Interaction[],
  workingLanguage: 'fr' | 'en'
): Promise<string> {
  const interactionSummary = recentInteractions
    .slice(-5)
    .map((i) => `${i.date}: ${i.type} - ${i.outcome || i.nextAction || 'No details'}`)
    .join('\n');

  const prompt = `You are preparing a brief for a sales call. Write a concise 1-paragraph summary in ${workingLanguage === 'fr' ? 'French' : 'English'}.

Prospect: ${prospect.firstName} ${prospect.lastName}
Role: ${prospect.role}
Company: ${prospect.company} (${prospect.investorType})
AUM: ${prospect.aumManaged}
Stage: ${prospect.journeyStage}
Engagement: ${prospect.engagementScore}/100

Recent interactions:
${interactionSummary}

Create a brief that a salesperson can scan in 30 seconds. Include:
- What they know about us
- What has resonated
- Key objections or hesitations (if any)
- What to focus on in today's conversation

Style: ${workingLanguage === 'fr' ? 'Professional French' : 'Professional English'}, conversational`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });

  return message.content[0].type === 'text' ? message.content[0].text : '';
}

export async function detectContentGap(
  client: Anthropic,
  prospect: Prospect,
  recentInteractions: Interaction[],
  funds: Fund[]
): Promise<{ hasGap: boolean; recommendation: string }> {
  const lastInteraction = recentInteractions[recentInteractions.length - 1];
  const daysSince = lastInteraction
    ? Math.floor((Date.now() - new Date(lastInteraction.date).getTime()) / (1000 * 60 * 60 * 24))
    : 999;

  const hasGap = daysSince > 42;

  if (!hasGap) {
    return { hasGap: false, recommendation: '' };
  }

  const prompt = `Suggest a re-engagement content piece for this prospect who hasn't been touched in ${daysSince} days.

Prospect: ${prospect.firstName} ${prospect.lastName}, stage: ${prospect.journeyStage}
Funds of interest: ${prospect.relationshipContext.fundsOfInterest.join(', ')}
Risk profile: ${prospect.relationshipContext.riskProfile}
Engagement: ${prospect.engagementScore}/100

Suggest a SINGLE content piece that:
- Re-engages without being pushy
- Aligns with their interests
- Moves them forward in their journey

Output one line: "[ContentType]: [Title]"`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 100,
    messages: [{ role: 'user', content: prompt }],
  });

  const recommendation = message.content[0].type === 'text' ? message.content[0].text : '';
  return { hasGap: true, recommendation };
}

const interactionTypeLabels: Record<Interaction['type'], string> = {
  email_sent: 'Email',
  call_made: 'Call',
  meeting_held: 'Meeting',
  content_shared: 'Content shared',
  event_attended: 'Event',
};

// Builds a per-prospect digest of emails and notes only. Fund interests and
// planned content (opportunities) are intentionally left out — the briefing is
// based purely on what was communicated and noted.
function buildCommunicationDigest(prospects: Prospect[], interactions: Interaction[]): string {
  return prospects
    .map((p) => {
      const history = interactions
        .filter((i) => i.prospectId === p.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map((i) => {
          const parts = [`${i.date} — ${interactionTypeLabels[i.type]}`];
          if (i.contentTitle) parts.push(`subject: "${i.contentTitle}"`);
          if (i.outcome) parts.push(`outcome: ${i.outcome}`);
          if (i.nextAction) parts.push(`next action noted: ${i.nextAction}`);
          return `  - ${parts.join(' | ')}`;
        })
        .join('\n');

      return [
        `### ${p.firstName} ${p.lastName} (id: ${p.id})`,
        `${p.role} at ${p.company} — ${p.investorType}, AUM ${p.aumManaged}`,
        `Relationship notes: ${p.relationshipContext.notes || 'None'}`,
        `Warmth: ${p.relationshipContext.relationshipWarmth} | Last contact: ${p.lastInteractionDate || 'Never'}`,
        `Communication log:`,
        history || '  - No interactions logged yet',
      ].join('\n');
    })
    .join('\n\n');
}

export interface SalesBriefingResult {
  briefing: SalesBriefing;
  tasks: SalesTask[];
}

export async function generateSalesBriefing(
  client: Anthropic,
  prospects: Prospect[],
  interactions: Interaction[],
  workingLanguage: 'fr' | 'en'
): Promise<SalesBriefingResult> {
  const digest = buildCommunicationDigest(prospects, interactions);
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `You are a sales operations coach for an asset management salesperson. Today is ${today}.

Below is the full CRM communication record: every email, call, meeting, and the salesperson's own notes for each prospect. Pipeline opportunities and fund-interest data have been deliberately excluded — base your analysis ONLY on what was communicated and noted.

${digest}

Analyze this record and produce:
1. A short summary (3-4 sentences) of where the salesperson's day-to-day attention should go.
2. Insights: patterns, risks, and openings you see across emails and notes (e.g. promised follow-ups never sent, prospects going quiet, objections recurring, momentum worth capitalizing on).
3. A prioritized task list for the coming days. Each task should be concrete and immediately actionable ("Call X about Y", "Reply to Z's question about W"), grounded in something in the record.
4. Suggested views/reports the salesperson should check regularly, phrased as short recommendations.

Write all user-facing text in ${workingLanguage === 'fr' ? 'French' : 'English'}.

Output ONLY valid JSON (no markdown fences) in this exact shape:
{
  "summary": "string",
  "insights": [
    {
      "title": "string",
      "detail": "1-3 sentences",
      "severity": "opportunity|warning|info",
      "prospectIds": ["prospect-001"]
    }
  ],
  "tasks": [
    {
      "prospectId": "prospect-001 or null if not prospect-specific",
      "title": "string",
      "rationale": "1-2 sentences citing the email/note that motivates it",
      "priority": "high|medium|low",
      "category": "follow_up|call|email|meeting|relationship|admin",
      "suggestedTiming": "e.g. today, this week, before Friday"
    }
  ],
  "suggestedViews": ["string"]
}`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  const parsed = parseJsonResponse(text);

  const now = new Date().toISOString();
  const prospectById = new Map(prospects.map((p) => [p.id, p]));

  const tasks: SalesTask[] = (parsed.tasks || []).map((t: any, index: number) => {
    const prospect = t.prospectId ? prospectById.get(t.prospectId) : undefined;
    return {
      id: `task-${Date.now()}-${index}`,
      prospectId: prospect ? t.prospectId : undefined,
      prospectName: prospect ? `${prospect.firstName} ${prospect.lastName}` : undefined,
      title: t.title,
      rationale: t.rationale,
      priority: t.priority === 'high' || t.priority === 'low' ? t.priority : 'medium',
      category: t.category || 'follow_up',
      suggestedTiming: t.suggestedTiming,
      done: false,
      createdAt: now,
    };
  });

  const briefing: SalesBriefing = {
    generatedAt: now,
    summary: parsed.summary || '',
    insights: (parsed.insights || []).map((i: any) => ({
      title: i.title,
      detail: i.detail,
      severity: i.severity === 'opportunity' || i.severity === 'warning' ? i.severity : 'info',
      prospectIds: Array.isArray(i.prospectIds) ? i.prospectIds.filter((id: string) => prospectById.has(id)) : [],
    })),
    suggestedViews: Array.isArray(parsed.suggestedViews) ? parsed.suggestedViews : [],
  };

  return { briefing, tasks };
}

export async function draftOutreach(
  client: Anthropic,
  prospect: Prospect,
  channel: 'email' | 'linkedin' | 'whatsapp' | 'sms',
  contextMessage?: string
): Promise<string> {
  const salutation = getSalutation(prospect);
  const { language, toneRegister } = prospect.communicationPreferences;

  const prompt = `Draft a concise, engaging outreach ${channel} message for a prospect.

Prospect: ${prospect.firstName} ${prospect.lastName}, ${prospect.role} at ${prospect.company}
Language: ${language.toUpperCase()}
Tone: ${toneRegister}
Preferred channel: ${prospect.contact.preferredChannel}

Context: ${contextMessage || 'Initial check-in to reconnect and explore fund opportunities'}

Rules:
- Start with: ${salutation}
- Keep it SHORT (${channel === 'email' ? '200 words max' : '100 words max'})
- Use proper language, tone, and gender agreement
- End with a clear CTA (call, video chat, meeting, etc.)
- If language is French, use proper tutoiement/vousoiement
- If language is German, use proper Sie/du
- Output the COMPLETE message ready to send, no explanations`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });

  return message.content[0].type === 'text' ? message.content[0].text : '';
}
