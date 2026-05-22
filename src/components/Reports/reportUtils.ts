import { JourneyStage, Opportunity, Prospect, Interaction } from '../../types';

export const STAGE_ORDER: JourneyStage[] = ['discovery', 'education', 'conviction', 'decision'];

export const STAGE_LABEL: Record<JourneyStage, string> = {
  discovery: 'Discovery',
  education: 'Education',
  conviction: 'Conviction',
  decision: 'Decision',
};

export const STAGE_TARGET_DAYS: Record<JourneyStage, number> = {
  discovery: 30,
  education: 45,
  conviction: 60,
  decision: 45,
};

export function formatEur(value: number | undefined): string {
  if (value == null || Number.isNaN(value)) return '—';
  if (value >= 1_000_000) return `€${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `€${(value / 1_000).toFixed(0)}k`;
  return `€${value.toFixed(0)}`;
}

export function daysBetween(a: string | undefined, b: string | undefined = new Date().toISOString()): number {
  if (!a) return 0;
  const aDate = new Date(a).getTime();
  const bDate = new Date(b).getTime();
  return Math.max(0, Math.floor((bDate - aDate) / (1000 * 60 * 60 * 24)));
}

export function weightedValue(opp: Opportunity): number {
  if (!opp.estimatedValueEur) return 0;
  return opp.estimatedValueEur * (opp.probability / 100);
}

export interface UrgencyScore {
  score: number;
  reasons: string[];
}

export function computeUrgency(opp: Opportunity, _prospect: Prospect, lastEmail?: Interaction): UrgencyScore {
  const reasons: string[] = [];
  let score = 0;

  const wv = weightedValue(opp);
  if (wv > 0) {
    score += Math.min(50, wv / 1_000_000);
    reasons.push(`Weighted value ${formatEur(wv)}`);
  }

  if (opp.expectedCloseDate) {
    const daysToClose = daysBetween(new Date().toISOString(), opp.expectedCloseDate);
    if (daysToClose < 30 && daysToClose > 0) {
      score += 25;
      reasons.push(`Closing in ${daysToClose}d`);
    } else if (daysToClose < 60 && daysToClose > 0) {
      score += 12;
      reasons.push(`Closing in ${daysToClose}d`);
    }
  }

  const daysInStage = daysBetween(opp.stageEnteredAt);
  const target = STAGE_TARGET_DAYS[opp.stage];
  if (daysInStage > target) {
    score += 15;
    reasons.push(`${daysInStage}d in ${STAGE_LABEL[opp.stage]} (target ${target}d)`);
  }

  if (lastEmail?.emailDirection === 'inbound' && opp.lastSubstantiveReplyAt) {
    const replyAge = daysBetween(opp.lastSubstantiveReplyAt);
    if (replyAge > 7) {
      score += Math.min(20, replyAge);
      reasons.push(`Unanswered reply (${replyAge}d)`);
    }
  }

  if (opp.objections.length > 0) {
    const topics = Array.from(new Set(opp.objections.map((o) => o.topic))).join(', ');
    score += 8;
    reasons.push(`Open objection: ${topics}`);
  }

  if (opp.buyingSignals.some((b) => b.type === 'dd_requested' || b.type === 'term_sheet_requested')) {
    score += 15;
    reasons.push('Buyer asked for DD / term sheet');
  }

  return { score: Math.round(score), reasons };
}

export function lastEmailFor(prospectId: string, interactions: Interaction[]): Interaction | undefined {
  return interactions
    .filter((i) => i.prospectId === prospectId && i.emailBody)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
}
