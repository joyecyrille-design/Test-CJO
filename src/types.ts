export type Language = 'fr' | 'en' | 'de' | 'it' | 'es' | 'other';
export type ToneRegister = 'formal_distant' | 'formal_warm' | 'familiar';
export type Gender = 'male' | 'female' | 'prefer_not_to_say';
export type InvestorType = 'family_office' | 'pension' | 'endowment' | 'wealth_manager' | 'bank';
export type RiskProfile = 'conservative' | 'balanced' | 'growth';
export type JourneyStage = 'discovery' | 'education' | 'conviction' | 'decision';
export type RelationshipWarmth = 'cold' | 'lukewarm' | 'warm' | 'strong';
export type ContactChannel = 'email' | 'phone' | 'linkedin' | 'whatsapp';
export type TimeToContact = 'morning' | 'afternoon' | 'end_of_day' | 'no_preference';
export type HowWeMet = 'conference' | 'referral' | 'cold_outreach' | 'existing_client' | 'other';
export type InteractionType = 'email_sent' | 'call_made' | 'meeting_held' | 'content_shared' | 'event_attended';
export type ContentType = 'market_insight' | 'fund_update' | 'case_study' | 'thought_leadership' | 'event_invitation';
export type ActionTrigger = 'send_content' | 'call_now' | 'propose_meeting' | 'invite_to_event';

export interface Fund {
  id: string;
  name: string;
  assetClass: string;
  strategy: string;
  sellingPoints: [string, string, string];
  targetProfiles: InvestorType[];
  minimumTicket: string;
  performanceHighlight: string;
}

export interface CommunicationPreferences {
  language: Language;
  toneRegister: ToneRegister;
  gender: Gender;
  salutationOverride?: string;
}

export interface ContactInformation {
  email: string;
  phoneOffice?: string;
  phoneMobile?: string;
  linkedinUrl?: string;
  preferredChannel: ContactChannel;
  bestTimeToContact: TimeToContact;
}

export interface Prospect {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  role: string;
  aumManaged: string;
  investorType: InvestorType;
  contact: ContactInformation;
  communicationPreferences: CommunicationPreferences;
  relationshipContext: {
    howWeMet: HowWeMet;
    relationshipWarmth: RelationshipWarmth;
    riskProfile: RiskProfile;
    fundsOfInterest: string[];
    notes: string;
  };
  journeyStage: JourneyStage;
  entryDate: string;
  engagementScore: number;
  lastInteractionDate?: string;
}

export type EmailDirection = 'inbound' | 'outbound';
export type Sentiment = 'positive' | 'neutral' | 'negative';

export interface Interaction {
  id: string;
  prospectId: string;
  type: InteractionType;
  date: string;
  outcome?: string;
  nextAction?: string;
  contentType?: ContentType;
  contentTitle?: string;
  emailSubject?: string;
  emailBody?: string;
  emailDirection?: EmailDirection;
  isSubstantive?: boolean;
}

export type BuyingSignalType =
  | 'dd_requested'
  | 'term_sheet_requested'
  | 'legal_involved'
  | 'ic_mentioned'
  | 'subscription_intent'
  | 'meeting_requested'
  | 'reference_check';

export interface ExtractedSignal {
  sourceInteractionId: string;
  quote: string;
  extractedAt: string;
  confidence: number;
}

export interface TicketSizeSignal extends ExtractedSignal {
  valueEur: number;
  raw: string;
}

export interface TimingSignal extends ExtractedSignal {
  expectedCloseDate: string;
  raw: string;
}

export interface BuyingSignal extends ExtractedSignal {
  type: BuyingSignalType;
}

export interface ObjectionSignal extends ExtractedSignal {
  topic: string;
}

export interface SentimentSignal extends ExtractedSignal {
  sentiment: Sentiment;
}

export interface Opportunity {
  id: string;
  prospectId: string;
  fundId?: string;
  estimatedValueEur?: number;
  estimatedValueRaw?: string;
  expectedCloseDate?: string;
  probability: number;
  stage: JourneyStage;
  stageEnteredAt: string;
  ticketSignals: TicketSizeSignal[];
  timingSignals: TimingSignal[];
  buyingSignals: BuyingSignal[];
  objections: ObjectionSignal[];
  sentimentSignals: SentimentSignal[];
  stakeholders: string[];
  lastSubstantiveReplyAt?: string;
  lastUpdatedAt: string;
}

export interface PlannedContent {
  id: string;
  prospectId: string;
  contentType: ContentType;
  title: string;
  month: string;
  fundId: string;
  status: 'planned' | 'sent' | 'delivered';
  narrativeIntro?: string;
  createdAt: string;
}

export interface AIRecommendation {
  actionTrigger: ActionTrigger;
  rationale: string;
  suggestedMessage?: string;
  suggestedTalkingPoints?: string[];
}

export interface JourneyPlannerOutput {
  nextThreeMonths: Array<{
    month: string;
    contentType: ContentType;
    title: string;
    fundId: string;
    rationale: string;
  }>;
}

export interface AppSettings {
  workingLanguage: Language;
  apiKey: string;
}
