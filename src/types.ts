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

export interface Interaction {
  id: string;
  prospectId: string;
  type: InteractionType;
  date: string;
  outcome?: string;
  nextAction?: string;
  contentType?: ContentType;
  contentTitle?: string;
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

export interface DynamicsConfig {
  tenantId: string;
  clientId: string;
  orgUrl: string;
}

export interface AppSettings {
  workingLanguage: Language;
  apiKey: string;
  dynamics?: DynamicsConfig;
}

export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskCategory = 'follow_up' | 'call' | 'email' | 'meeting' | 'relationship' | 'admin';
export type InsightSeverity = 'opportunity' | 'warning' | 'info';

export interface SalesTask {
  id: string;
  prospectId?: string;
  prospectName?: string;
  title: string;
  rationale: string;
  priority: TaskPriority;
  category: TaskCategory;
  suggestedTiming?: string;
  done: boolean;
  createdAt: string;
}

export interface SalesInsight {
  title: string;
  detail: string;
  severity: InsightSeverity;
  prospectIds: string[];
}

export interface SalesBriefing {
  generatedAt: string;
  summary: string;
  insights: SalesInsight[];
  suggestedViews: string[];
}
