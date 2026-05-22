import Anthropic from '@anthropic-ai/sdk';
import {
  Interaction,
  Opportunity,
  Prospect,
  JourneyStage,
  BuyingSignalType,
  TicketSizeSignal,
  TimingSignal,
  BuyingSignal,
  ObjectionSignal,
  SentimentSignal,
  Sentiment,
} from '../types';

const MODEL = 'claude-sonnet-4-20250514';

interface ExtractionResult {
  ticketSignals: Array<{ valueEur: number; raw: string; quote: string; confidence: number }>;
  timingSignals: Array<{ expectedCloseDate: string; raw: string; quote: string; confidence: number }>;
  buyingSignals: Array<{ type: BuyingSignalType; quote: string; confidence: number }>;
  objections: Array<{ topic: string; quote: string; confidence: number }>;
  sentiment: { sentiment: Sentiment; quote: string; confidence: number } | null;
  stakeholders: string[];
  isSubstantive: boolean;
}

const CURRENCY_TO_EUR: Record<string, number> = {
  EUR: 1,
  '€': 1,
  CHF: 1.06,
  USD: 0.92,
  $: 0.92,
  GBP: 1.17,
  '£': 1.17,
};

const MULTIPLIER: Record<string, number> = {
  k: 1_000,
  K: 1_000,
  m: 1_000_000,
  M: 1_000_000,
  bn: 1_000_000_000,
  b: 1_000_000_000,
  B: 1_000_000_000,
};

function parseAmount(numberStr: string, suffix: string): number {
  const num = parseFloat(numberStr.replace(',', '.'));
  const mult = MULTIPLIER[suffix] ?? 1;
  return num * mult;
}

function detectCurrency(text: string, matchIndex: number): number {
  const window = text.slice(Math.max(0, matchIndex - 20), matchIndex + 40);
  for (const key of Object.keys(CURRENCY_TO_EUR)) {
    if (window.includes(key)) return CURRENCY_TO_EUR[key];
  }
  return 1;
}

function snippetAround(text: string, idx: number, length: number, windowSize = 80): string {
  const start = Math.max(0, idx - 20);
  const end = Math.min(text.length, idx + length + windowSize);
  return text.slice(start, end).replace(/\s+/g, ' ').trim();
}

export function extractWithRules(emailBody: string): ExtractionResult {
  const result: ExtractionResult = {
    ticketSignals: [],
    timingSignals: [],
    buyingSignals: [],
    objections: [],
    sentiment: null,
    stakeholders: [],
    isSubstantive: emailBody.trim().split(/\s+/).length >= 15,
  };

  const ticketRange = /(\d+(?:[.,]\d+)?)\s*[-–à]\s*(\d+(?:[.,]\d+)?)\s*(k|K|m|M|bn|b|B)/g;
  let m: RegExpExecArray | null;
  while ((m = ticketRange.exec(emailBody)) !== null) {
    const fxRate = detectCurrency(emailBody, m.index);
    const low = parseAmount(m[1], m[3]);
    const high = parseAmount(m[2], m[3]);
    const mid = ((low + high) / 2) * fxRate;
    result.ticketSignals.push({
      valueEur: mid,
      raw: m[0],
      quote: snippetAround(emailBody, m.index, m[0].length),
      confidence: 0.8,
    });
  }

  const ticketSingle = /(?:€|EUR|CHF|USD|GBP|\$|£)\s*(\d+(?:[.,]\d+)?)\s*(k|K|m|M|bn|b|B)|(\d+(?:[.,]\d+)?)\s*(k|K|m|M|bn|b|B)\s*(?:EUR|CHF|USD|GBP|€|\$|£)/g;
  while ((m = ticketSingle.exec(emailBody)) !== null) {
    const num = m[1] ?? m[3];
    const suffix = m[2] ?? m[4];
    if (!num) continue;
    const fxRate = detectCurrency(emailBody, m.index);
    const valueEur = parseAmount(num, suffix) * fxRate;
    if (valueEur < 100_000) continue;
    const alreadyRange = result.ticketSignals.some((t) => Math.abs(t.valueEur - valueEur) < valueEur * 0.5);
    if (alreadyRange) continue;
    result.ticketSignals.push({
      valueEur,
      raw: m[0].trim(),
      quote: snippetAround(emailBody, m.index, m[0].length),
      confidence: 0.85,
    });
  }

  const monthsFr = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const monthsEn = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  const monthsDe = ['januar','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'];
  const allMonths = [...monthsFr, ...monthsEn, ...monthsDe];

  const quarterRe = /\b(Q[1-4])\s*(\d{4})?\b/gi;
  while ((m = quarterRe.exec(emailBody)) !== null) {
    const q = parseInt(m[1].slice(1));
    const year = m[2] ? parseInt(m[2]) : new Date().getFullYear();
    const month = q * 3;
    const dateStr = `${year}-${String(month).padStart(2, '0')}-28`;
    result.timingSignals.push({
      expectedCloseDate: dateStr,
      raw: m[0],
      quote: snippetAround(emailBody, m.index, m[0].length),
      confidence: 0.7,
    });
  }

  const halfRe = /\b(H[12])\s*(\d{4})?\b/gi;
  while ((m = halfRe.exec(emailBody)) !== null) {
    const h = parseInt(m[1].slice(1));
    const year = m[2] ? parseInt(m[2]) : new Date().getFullYear();
    const month = h === 1 ? 6 : 12;
    const dateStr = `${year}-${String(month).padStart(2, '0')}-28`;
    result.timingSignals.push({
      expectedCloseDate: dateStr,
      raw: m[0],
      quote: snippetAround(emailBody, m.index, m[0].length),
      confidence: 0.65,
    });
  }

  const yearRe = /\b(20\d{2})\b/g;
  while ((m = yearRe.exec(emailBody)) !== null) {
    const year = parseInt(m[1]);
    if (year < new Date().getFullYear()) continue;
    if (result.timingSignals.some((t) => t.expectedCloseDate.startsWith(String(year)))) continue;
    const dateStr = `${year}-06-30`;
    result.timingSignals.push({
      expectedCloseDate: dateStr,
      raw: m[0],
      quote: snippetAround(emailBody, m.index, m[0].length),
      confidence: 0.55,
    });
  }

  for (const month of allMonths) {
    const re = new RegExp(`\\b(?:end of |fin |Ende |début |start of )?${month}\\b`, 'gi');
    while ((m = re.exec(emailBody)) !== null) {
      const lower = month.toLowerCase();
      let monthIdx = monthsEn.indexOf(lower);
      if (monthIdx < 0) monthIdx = monthsFr.indexOf(lower);
      if (monthIdx < 0) monthIdx = monthsDe.indexOf(lower);
      if (monthIdx < 0) continue;
      const dateStr = `${new Date().getFullYear()}-${String(monthIdx + 1).padStart(2, '0')}-28`;
      if (result.timingSignals.some((t) => t.expectedCloseDate === dateStr)) continue;
      result.timingSignals.push({
        expectedCloseDate: dateStr,
        raw: m[0],
        quote: snippetAround(emailBody, m.index, m[0].length),
        confidence: 0.6,
      });
    }
  }

  const buyingPatterns: Array<{ re: RegExp; type: BuyingSignalType; confidence: number }> = [
    { re: /\bDD[\s-]?(pack|package|complet|documentation)?\b|\bdue diligence\b/gi, type: 'dd_requested', confidence: 0.85 },
    { re: /\bterm[\s-]?sheet\b|\bSubscription[\s-]?(Documents?|Agreement)?\b/gi, type: 'term_sheet_requested', confidence: 0.85 },
    { re: /\blegal[\s-]?(team|department)\b|\bRechtsabteilung\b|\bClifford Chance\b|\bBär\s*&\s*Karrer\b|\bavocats?\b/gi, type: 'legal_involved', confidence: 0.85 },
    { re: /\b(IC|Investment Committee|comité d'investissement|Anlageausschuss)\b/gi, type: 'ic_mentioned', confidence: 0.85 },
    { re: /\b(subscription|souscri|zeichnen|aller de l'avant|move forward|grünes Licht)\b/gi, type: 'subscription_intent', confidence: 0.8 },
    { re: /\b(meeting|rencontre|call|appel|Treffen)\b/gi, type: 'meeting_requested', confidence: 0.5 },
  ];

  for (const { re, type, confidence } of buyingPatterns) {
    while ((m = re.exec(emailBody)) !== null) {
      if (result.buyingSignals.some((b) => b.type === type)) break;
      result.buyingSignals.push({
        type,
        quote: snippetAround(emailBody, m.index, m[0].length),
        confidence,
      });
    }
  }

  const objectionPatterns: Array<{ re: RegExp; topic: string }> = [
    { re: /\bFX\b|\bcurrency\b|\bdevise\b|\bWährung\b/gi, topic: 'FX exposure' },
    { re: /\bliquidity\b|\bliquidité\b|\bLiquidität\b/gi, topic: 'Liquidity' },
    { re: /\bfees?\b|\bcosts?\b|\bcommissions?\b|\bGebühren\b/gi, topic: 'Fees' },
    { re: /\block[\s-]?up\b|\bblocage\b/gi, topic: 'Lock-up' },
    { re: /\b(early[\s-]?stage|early stage research)\b/gi, topic: 'Long timeline' },
    { re: /\b(d'autres dossiers|other priorities|other deals|andere Prioritäten)\b/gi, topic: 'Competing priorities' },
    { re: /\b(preoccup|concern|worried|hesit|inquiet|besorgt)\w*/gi, topic: 'General concern' },
  ];

  for (const { re, topic } of objectionPatterns) {
    while ((m = re.exec(emailBody)) !== null) {
      if (result.objections.some((o) => o.topic === topic)) break;
      result.objections.push({
        topic,
        quote: snippetAround(emailBody, m.index, m[0].length),
        confidence: 0.7,
      });
    }
  }

  const positiveRe = /\b(excellent|excellente|great|wunderbar|convaincant|positiv|enthusiastic|move forward|aller de l'avant|grünes Licht|approved|validé)\b/gi;
  const negativeRe = /\b(not interested|pas intéressé|nicht interessiert|decline|refuser|ablehnen|too expensive|trop cher|too risky|trop risqué)\b/gi;

  const posMatch = positiveRe.exec(emailBody);
  const negMatch = negativeRe.exec(emailBody);
  if (negMatch) {
    result.sentiment = {
      sentiment: 'negative',
      quote: snippetAround(emailBody, negMatch.index, negMatch[0].length),
      confidence: 0.7,
    };
  } else if (posMatch) {
    result.sentiment = {
      sentiment: 'positive',
      quote: snippetAround(emailBody, posMatch.index, posMatch[0].length),
      confidence: 0.7,
    };
  } else {
    result.sentiment = { sentiment: 'neutral', quote: '', confidence: 0.4 };
  }

  return result;
}

export async function extractWithClaude(
  client: Anthropic,
  emailBody: string,
  emailSubject: string,
  prospect: Prospect
): Promise<ExtractionResult> {
  const prompt = `You are an expert at extracting sales-opportunity signals from email exchanges between an asset manager and a prospective investor.

PROSPECT CONTEXT
Name: ${prospect.firstName} ${prospect.lastName}
Company: ${prospect.company} (${prospect.investorType})
AUM managed: ${prospect.aumManaged}
Current stage: ${prospect.journeyStage}

EMAIL TO ANALYZE
Subject: ${emailSubject}
Body:
"""
${emailBody}
"""

Extract structured signals. For each signal, include the verbatim quote from the email that justifies it.

Convert any ticket / allocation figures to EUR (CHF→EUR rate 1.06, USD→EUR 0.92, GBP→EUR 1.17).
For timing, output YYYY-MM-DD. If only a quarter / half / year is mentioned, pick a reasonable end date.

Output ONLY raw JSON in this exact schema (no markdown):
{
  "ticketSignals": [{"valueEur": number, "raw": "string", "quote": "string", "confidence": 0.0-1.0}],
  "timingSignals": [{"expectedCloseDate": "YYYY-MM-DD", "raw": "string", "quote": "string", "confidence": 0.0-1.0}],
  "buyingSignals": [{"type": "dd_requested|term_sheet_requested|legal_involved|ic_mentioned|subscription_intent|meeting_requested|reference_check", "quote": "string", "confidence": 0.0-1.0}],
  "objections": [{"topic": "string", "quote": "string", "confidence": 0.0-1.0}],
  "sentiment": {"sentiment": "positive|neutral|negative", "quote": "string", "confidence": 0.0-1.0},
  "stakeholders": ["string"],
  "isSubstantive": boolean
}

isSubstantive = true if the email contains genuine content (not just an auto-reply, OOO, or "thanks, will revert").`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  const cleaned = text.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
  return JSON.parse(cleaned);
}

const BASE_PROBABILITY: Record<JourneyStage, number> = {
  discovery: 10,
  education: 25,
  conviction: 55,
  decision: 80,
};

function probabilityFromSignals(stage: JourneyStage, opp: Partial<Opportunity>): number {
  let p = BASE_PROBABILITY[stage];
  const types = new Set((opp.buyingSignals ?? []).map((b) => b.type));
  if (types.has('dd_requested')) p += 8;
  if (types.has('term_sheet_requested')) p += 8;
  if (types.has('legal_involved')) p += 6;
  if (types.has('ic_mentioned')) p += 7;
  if (types.has('subscription_intent')) p += 10;
  if ((opp.ticketSignals?.length ?? 0) >= 2) p += 5;
  const openObjections = (opp.objections ?? []).length;
  p -= Math.min(openObjections * 4, 15);
  const negSentiment = (opp.sentimentSignals ?? []).some((s) => s.sentiment === 'negative');
  if (negSentiment) p -= 10;
  return Math.max(2, Math.min(95, p));
}

export function applyExtractionToOpportunity(
  existing: Opportunity | undefined,
  interaction: Interaction,
  extraction: ExtractionResult,
  prospect: Prospect
): Opportunity {
  const now = new Date().toISOString();
  const id = existing?.id ?? `opp-${prospect.id.slice(-3)}`;
  const stage = prospect.journeyStage;

  const newTicketSignals: TicketSizeSignal[] = extraction.ticketSignals.map((t) => ({
    sourceInteractionId: interaction.id,
    quote: t.quote,
    valueEur: t.valueEur,
    raw: t.raw,
    confidence: t.confidence,
    extractedAt: interaction.date,
  }));
  const newTimingSignals: TimingSignal[] = extraction.timingSignals.map((t) => ({
    sourceInteractionId: interaction.id,
    quote: t.quote,
    expectedCloseDate: t.expectedCloseDate,
    raw: t.raw,
    confidence: t.confidence,
    extractedAt: interaction.date,
  }));
  const newBuyingSignals: BuyingSignal[] = extraction.buyingSignals.map((b) => ({
    sourceInteractionId: interaction.id,
    quote: b.quote,
    type: b.type,
    confidence: b.confidence,
    extractedAt: interaction.date,
  }));
  const newObjections: ObjectionSignal[] = extraction.objections.map((o) => ({
    sourceInteractionId: interaction.id,
    quote: o.quote,
    topic: o.topic,
    confidence: o.confidence,
    extractedAt: interaction.date,
  }));
  const newSentiment: SentimentSignal[] = extraction.sentiment
    ? [{
        sourceInteractionId: interaction.id,
        quote: extraction.sentiment.quote,
        sentiment: extraction.sentiment.sentiment,
        confidence: extraction.sentiment.confidence,
        extractedAt: interaction.date,
      }]
    : [];

  const merged: Opportunity = {
    id,
    prospectId: prospect.id,
    fundId: existing?.fundId ?? prospect.relationshipContext.fundsOfInterest[0],
    stage,
    stageEnteredAt: existing?.stage === stage ? existing.stageEnteredAt : interaction.date,
    ticketSignals: [...(existing?.ticketSignals ?? []), ...newTicketSignals].sort(
      (a, b) => b.confidence - a.confidence
    ),
    timingSignals: [...(existing?.timingSignals ?? []), ...newTimingSignals].sort(
      (a, b) => b.confidence - a.confidence
    ),
    buyingSignals: [...(existing?.buyingSignals ?? []), ...newBuyingSignals],
    objections: [...(existing?.objections ?? []), ...newObjections],
    sentimentSignals: [...(existing?.sentimentSignals ?? []), ...newSentiment],
    stakeholders: Array.from(new Set([...(existing?.stakeholders ?? []), ...extraction.stakeholders])),
    estimatedValueEur: 0,
    estimatedValueRaw: existing?.estimatedValueRaw,
    expectedCloseDate: existing?.expectedCloseDate,
    probability: 0,
    lastSubstantiveReplyAt: extraction.isSubstantive && interaction.emailDirection === 'inbound'
      ? interaction.date
      : existing?.lastSubstantiveReplyAt,
    lastUpdatedAt: now,
  };

  const bestTicket = merged.ticketSignals[0];
  if (bestTicket) {
    merged.estimatedValueEur = bestTicket.valueEur;
    merged.estimatedValueRaw = bestTicket.raw;
  } else {
    merged.estimatedValueEur = existing?.estimatedValueEur;
  }

  const bestTiming = merged.timingSignals[0];
  if (bestTiming) merged.expectedCloseDate = bestTiming.expectedCloseDate;

  merged.probability = probabilityFromSignals(stage, merged);
  return merged;
}

export async function extractFromInteraction(
  client: Anthropic | null,
  interaction: Interaction,
  prospect: Prospect,
  existing: Opportunity | undefined
): Promise<Opportunity | null> {
  if (!interaction.emailBody) return existing ?? null;

  let extraction: ExtractionResult;
  if (client) {
    try {
      extraction = await extractWithClaude(
        client,
        interaction.emailBody,
        interaction.emailSubject ?? '',
        prospect
      );
    } catch {
      extraction = extractWithRules(interaction.emailBody);
    }
  } else {
    extraction = extractWithRules(interaction.emailBody);
  }

  return applyExtractionToOpportunity(existing, interaction, extraction, prospect);
}
