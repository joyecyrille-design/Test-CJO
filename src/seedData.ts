import { Prospect, Fund, Interaction, PlannedContent, Opportunity } from './types';

export const sampleFunds: Fund[] = [
  {
    id: 'fund-001',
    name: 'European Infrastructure Fund',
    assetClass: 'Infrastructure',
    strategy: 'European transport, utilities, energy transition',
    sellingPoints: [
      'ESG-aligned portfolio with 12% IRR track record',
      'Diversified across 15+ strategic assets across EU',
      'Inflation-protected cash flows with long-term contracts',
    ],
    targetProfiles: ['family_office', 'pension', 'wealth_manager', 'bank'],
    minimumTicket: '€5M',
    performanceHighlight: '+14.2% net IRR (2023)',
  },
  {
    id: 'fund-002',
    name: 'Private Credit Fund II',
    assetClass: 'Credit',
    strategy: 'European mid-market direct lending and structured credit',
    sellingPoints: [
      'Uncorrelated returns, yield-focused strategy',
      'Flexible terms from 3–7 year maturities',
      'Active portfolio management, sector diversification',
    ],
    targetProfiles: ['family_office', 'pension', 'endowment', 'wealth_manager'],
    minimumTicket: '€2M',
    performanceHighlight: '+8.9% net return (2023)',
  },
  {
    id: 'fund-003',
    name: 'Global Real Assets',
    assetClass: 'Real Assets',
    strategy: 'Diversified real estate, agriculture, commodities exposure',
    sellingPoints: [
      'Tangible asset protection against market volatility',
      'Global portfolio spanning 5 continents',
      'Quarterly distributions with growth upside',
    ],
    targetProfiles: ['family_office', 'endowment', 'pension'],
    minimumTicket: '€10M',
    performanceHighlight: '+11.5% net IRR (2023)',
  },
];

export const sampleProspects: Prospect[] = [
  {
    id: 'prospect-001',
    firstName: 'Marc',
    lastName: 'Dupont',
    company: 'Patrimoine Dupont & Associés',
    role: 'Chief Investment Officer',
    aumManaged: '€850M',
    investorType: 'family_office',
    contact: {
      email: 'marc.dupont@patrimoinedupont.fr',
      phoneOffice: '+33 1 42 60 12 34',
      phoneMobile: '+33 6 12 34 56 78',
      linkedinUrl: 'https://linkedin.com/in/marc-dupont',
      preferredChannel: 'email',
      bestTimeToContact: 'morning',
    },
    communicationPreferences: {
      language: 'fr',
      toneRegister: 'formal_distant',
      gender: 'male',
    },
    relationshipContext: {
      howWeMet: 'conference',
      relationshipWarmth: 'warm',
      riskProfile: 'balanced',
      fundsOfInterest: ['fund-001', 'fund-003'],
      notes: 'Met at Euromoney Institutional Investor forum in Paris. Expressed strong interest in infrastructure strategy.',
    },
    journeyStage: 'conviction',
    entryDate: '2024-11-15',
    engagementScore: 78,
    lastInteractionDate: '2025-05-10',
  },
  {
    id: 'prospect-002',
    firstName: 'Sophie',
    lastName: 'Renard',
    company: 'Gestion Patrimoine Suisse',
    role: 'Portfolio Manager',
    aumManaged: '€420M',
    investorType: 'wealth_manager',
    contact: {
      email: 's.renard@gps-zurich.ch',
      phoneOffice: '+41 44 200 56 78',
      linkedinUrl: 'https://linkedin.com/in/sophie-renard',
      preferredChannel: 'linkedin',
      bestTimeToContact: 'afternoon',
    },
    communicationPreferences: {
      language: 'fr',
      toneRegister: 'familiar',
      gender: 'female',
      salutationOverride: 'Salut Sophie,',
    },
    relationshipContext: {
      howWeMet: 'referral',
      relationshipWarmth: 'lukewarm',
      riskProfile: 'growth',
      fundsOfInterest: ['fund-002', 'fund-003'],
      notes: 'Referred by Jean-Paul Leclerc. Active in credit markets, open to alternative strategies.',
    },
    journeyStage: 'education',
    entryDate: '2025-01-22',
    engagementScore: 52,
    lastInteractionDate: '2025-04-18',
  },
  {
    id: 'prospect-003',
    firstName: 'James',
    lastName: 'Mitchell',
    company: 'Thames Pension Trust',
    role: 'Head of Alternative Investments',
    aumManaged: '£2.3B',
    investorType: 'pension',
    contact: {
      email: 'j.mitchell@themespension.co.uk',
      phoneOffice: '+44 20 7123 4567',
      phoneMobile: '+44 7700 123456',
      linkedinUrl: 'https://linkedin.com/in/james-mitchell-pensions',
      preferredChannel: 'email',
      bestTimeToContact: 'morning',
    },
    communicationPreferences: {
      language: 'en',
      toneRegister: 'formal_warm',
      gender: 'male',
    },
    relationshipContext: {
      howWeMet: 'cold_outreach',
      relationshipWarmth: 'cold',
      riskProfile: 'conservative',
      fundsOfInterest: ['fund-001'],
      notes: 'Initial outreach via white paper on infrastructure ESG. Early-stage interest in defensive allocation.',
    },
    journeyStage: 'discovery',
    entryDate: '2025-04-03',
    engagementScore: 35,
  },
  {
    id: 'prospect-004',
    firstName: 'Margot',
    lastName: 'Schneider',
    company: 'Schweizer Privatbank AG',
    role: 'Senior Advisor, Asset Allocation',
    aumManaged: '€1.2B',
    investorType: 'bank',
    contact: {
      email: 'm.schneider@spb-ag.ch',
      phoneOffice: '+41 31 957 82 00',
      linkedinUrl: 'https://linkedin.com/in/margot-schneider-pm',
      preferredChannel: 'phone',
      bestTimeToContact: 'end_of_day',
    },
    communicationPreferences: {
      language: 'de',
      toneRegister: 'formal_distant',
      gender: 'female',
      salutationOverride: 'Sehr geehrte Frau Schneider,',
    },
    relationshipContext: {
      howWeMet: 'conference',
      relationshipWarmth: 'warm',
      riskProfile: 'balanced',
      fundsOfInterest: ['fund-002', 'fund-003'],
      notes: 'Connection from Basel Finance Summit. Keen on diversification and looking to allocate CHF 50M+ in H2 2025.',
    },
    journeyStage: 'decision',
    entryDate: '2024-09-20',
    engagementScore: 89,
    lastInteractionDate: '2025-05-12',
  },
];

export const sampleInteractions: Interaction[] = [
  {
    id: 'int-001',
    prospectId: 'prospect-001',
    type: 'content_shared',
    date: '2025-02-10',
    contentType: 'market_insight',
    contentTitle: 'European Infrastructure: 2025 ESG Outlook',
    outcome: 'Opened email 3 times, clicked through to whitepaper',
    nextAction: 'Send fund update with recent portfolio news',
    emailDirection: 'outbound',
    emailSubject: 'European Infrastructure: 2025 ESG Outlook',
    emailBody: `Cher Monsieur Dupont,

Suite à notre échange à l'Euromoney forum, je vous transmets notre dernière analyse sur les perspectives ESG dans l'infrastructure européenne pour 2025. Le document explore en détail la transition énergétique et les opportunités sur les actifs régulés.

Je reste à votre disposition pour en discuter.

Cordialement,
RAM`,
    isSubstantive: false,
  },
  {
    id: 'int-002',
    prospectId: 'prospect-001',
    type: 'email_sent',
    date: '2025-03-05',
    contentType: 'fund_update',
    contentTitle: 'Q1 2025 Portfolio Performance Review',
    outcome: 'Positive response, requested call to discuss allocation',
    nextAction: 'Schedule call for mid-March',
    emailDirection: 'inbound',
    emailSubject: 'Re: Q1 2025 Portfolio Performance Review',
    emailBody: `Cher,

Merci pour ce document, très complet. La performance sur les actifs régulés est convaincante. Nous regardons actuellement une allocation infrastructure pour H2 2025 et votre fonds correspond bien à notre profil.

Pourriez-vous m'organiser un call la semaine prochaine pour discuter d'une enveloppe potentielle ?

Bien cordialement,
Marc Dupont`,
    isSubstantive: true,
  },
  {
    id: 'int-003',
    prospectId: 'prospect-001',
    type: 'call_made',
    date: '2025-03-18',
    outcome: 'Discussed ticket size (€20M–30M), expressed strong interest',
    nextAction: 'Follow up with case study and investor term sheet',
    emailDirection: 'outbound',
    emailSubject: 'Suivi de notre call - prochaines étapes',
    emailBody: `Cher Monsieur Dupont,

Merci pour notre échange ce matin. Comme convenu, je vous confirme les éléments :
- Ticket envisagé : 20-30M EUR
- Horizon : closing visé H2 2025, idéalement Q3
- Prochaine étape : envoi d'un case study sur les toll roads baltes et term sheet indicative

Je reviens vers vous d'ici 48h avec le pack DD.

Cordialement,
RAM`,
    isSubstantive: true,
  },
  {
    id: 'int-004',
    prospectId: 'prospect-001',
    type: 'content_shared',
    date: '2025-04-15',
    contentType: 'case_study',
    contentTitle: 'Recent Infrastructure Investment: Baltic Toll Roads',
    outcome: 'Read and asked for deeper dive on portfolio construction',
    nextAction: 'Propose in-person meeting in Paris',
    emailDirection: 'inbound',
    emailSubject: 'Re: Baltic Toll Roads case study',
    emailBody: `Très intéressant, merci. Nous avons une question sur la construction du portefeuille - notamment l'exposition FX, qui nous préoccupe un peu compte tenu de notre passif EUR. Pouvez-vous nous envoyer un détail des hedges en place ?

Par ailleurs, je serais ravi de vous rencontrer à Paris. Mon comité d'investissement se réunit le 12 juin, ce serait utile d'avoir un échange avant.

Marc`,
    isSubstantive: true,
  },
  {
    id: 'int-005',
    prospectId: 'prospect-001',
    type: 'meeting_held',
    date: '2025-05-10',
    outcome: 'In-person meeting in Paris, strong conviction to move forward',
    nextAction: 'Send technical DD documentation, schedule follow-up',
    emailDirection: 'inbound',
    emailSubject: 'Suite à notre rencontre',
    emailBody: `Cher,

Excellent échange hier. Je confirme notre intention d'aller de l'avant sur une ligne de 25M EUR sur le fonds infrastructure. Pouvez-vous nous envoyer le pack DD complet ? Notre legal team (Clifford Chance) le prendra en main dès réception.

Le comité d'investissement valide formellement le 12 juin. Si tout est aligné, nous pourrions souscrire fin juin / début juillet.

Bien à vous,
Marc Dupont`,
    isSubstantive: true,
  },
  {
    id: 'int-006',
    prospectId: 'prospect-002',
    type: 'email_sent',
    date: '2025-02-14',
    contentType: 'market_insight',
    contentTitle: 'Credit Markets: Floating Rate Opportunity',
    outcome: 'Opened, no reply',
    emailDirection: 'outbound',
    emailSubject: 'Floating Rate Opportunity in EUR Credit',
    emailBody: `Salut Sophie,

Comme discuté avec Jean-Paul, je t'envoie notre note sur les opportunités en taux variable sur le crédit EUR. Le carry actuel est intéressant et la duration est faible.

À discuter quand tu veux.
RAM`,
    isSubstantive: false,
  },
  {
    id: 'int-007',
    prospectId: 'prospect-002',
    type: 'email_sent',
    date: '2025-04-18',
    contentType: 'fund_update',
    contentTitle: 'Private Credit Fund II - April Update',
    outcome: 'Brief reply, busy with other priorities',
    emailDirection: 'inbound',
    emailSubject: 'Re: Private Credit Fund II - April Update',
    emailBody: `Salut, merci. Pas le temps de regarder en détail là, on est sur d'autres dossiers. Je reviens vers toi en mai/juin si on relance le sujet credit.

Sophie`,
    isSubstantive: true,
  },
  {
    id: 'int-008',
    prospectId: 'prospect-003',
    type: 'email_sent',
    date: '2025-04-03',
    contentType: 'thought_leadership',
    contentTitle: 'ESG in Infrastructure: A Pension Perspective',
    outcome: 'Opened twice',
    emailDirection: 'outbound',
    emailSubject: 'White paper: ESG in Infrastructure for Pension Funds',
    emailBody: `Dear Mr. Mitchell,

I'm reaching out following our publication on ESG integration in European infrastructure, which I believe aligns with Thames Pension Trust's stated allocation framework.

I would welcome a brief introductory conversation at your convenience.

Best regards,
RAM`,
    isSubstantive: false,
  },
  {
    id: 'int-009',
    prospectId: 'prospect-003',
    type: 'email_sent',
    date: '2025-04-22',
    emailDirection: 'inbound',
    emailSubject: 'Re: White paper: ESG in Infrastructure for Pension Funds',
    emailBody: `Dear,

Thank you for the document. We are in early-stage research on the asset class. Realistically any allocation would be 2026, not before. Happy to be kept in the loop with quarterly insights.

Regards,
James Mitchell`,
    outcome: 'Reply received, slow timeline',
    isSubstantive: true,
  },
  {
    id: 'int-010',
    prospectId: 'prospect-004',
    type: 'meeting_held',
    date: '2025-02-08',
    outcome: 'Met at Basel Finance Summit - strong interest',
    emailDirection: 'outbound',
    emailSubject: 'Folgetreffen Basel Finance Summit',
    emailBody: `Sehr geehrte Frau Schneider,

vielen Dank für das anregende Gespräch beim Basel Finance Summit. Wie besprochen sende ich Ihnen unsere aktuellen Unterlagen zum Private Credit Fund II sowie Global Real Assets.

Mit freundlichen Grüßen
RAM`,
    isSubstantive: true,
  },
  {
    id: 'int-011',
    prospectId: 'prospect-004',
    type: 'email_sent',
    date: '2025-03-20',
    emailDirection: 'inbound',
    emailSubject: 'AW: Private Credit Fund II - Term Sheet',
    emailBody: `Sehr geehrte,

vielen Dank. Unser Investment Committee tagt am 15. Mai. Wir prüfen aktuell eine Allokation von CHF 50M, aufgeteilt auf zwei Fonds (Credit und Real Assets).

Bitte senden Sie uns die formellen Subscription Documents sowie den DD-Pack. Unsere Rechtsabteilung sowie Bär & Karrer (externe Anwälte) werden den Prozess begleiten.

Mit freundlichen Grüßen
Margot Schneider`,
    outcome: 'Confirmed CHF 50M allocation intent, IC May 15',
    isSubstantive: true,
  },
  {
    id: 'int-012',
    prospectId: 'prospect-004',
    type: 'email_sent',
    date: '2025-05-12',
    emailDirection: 'inbound',
    emailSubject: 'AW: DD-Pack Übermittlung',
    emailBody: `Sehr geehrte,

DD-Pack erhalten und an Bär & Karrer weitergeleitet. Investment Committee hat am 15. Mai grünes Licht gegeben für CHF 50M (CHF 30M Real Assets, CHF 20M Private Credit). Closing-Zielsetzung Ende Juni.

Können wir nächste Woche einen Call zum Subscription-Prozess machen?

MfG
Margot Schneider`,
    outcome: 'IC approved, closing target end of June',
    nextAction: 'Schedule subscription call this week',
    isSubstantive: true,
  },
];

export const sampleOpportunities: Opportunity[] = [
  {
    id: 'opp-001',
    prospectId: 'prospect-001',
    fundId: 'fund-001',
    estimatedValueEur: 25_000_000,
    estimatedValueRaw: '€25M (range 20–30M)',
    expectedCloseDate: '2025-07-15',
    probability: 75,
    stage: 'conviction',
    stageEnteredAt: '2025-03-18',
    lastSubstantiveReplyAt: '2025-05-10',
    lastUpdatedAt: '2025-05-10',
    stakeholders: ['Marc Dupont (CIO)', 'Investment Committee', 'Clifford Chance (legal)'],
    ticketSignals: [
      {
        sourceInteractionId: 'int-003',
        quote: 'Ticket envisagé : 20-30M EUR',
        valueEur: 25_000_000,
        raw: '20-30M EUR',
        confidence: 0.85,
        extractedAt: '2025-03-18',
      },
      {
        sourceInteractionId: 'int-005',
        quote: "intention d'aller de l'avant sur une ligne de 25M EUR",
        valueEur: 25_000_000,
        raw: '25M EUR',
        confidence: 0.95,
        extractedAt: '2025-05-10',
      },
    ],
    timingSignals: [
      {
        sourceInteractionId: 'int-002',
        quote: 'allocation infrastructure pour H2 2025',
        expectedCloseDate: '2025-09-30',
        raw: 'H2 2025',
        confidence: 0.6,
        extractedAt: '2025-03-05',
      },
      {
        sourceInteractionId: 'int-005',
        quote: 'comité d\'investissement valide formellement le 12 juin',
        expectedCloseDate: '2025-06-30',
        raw: 'fin juin / début juillet',
        confidence: 0.9,
        extractedAt: '2025-05-10',
      },
    ],
    buyingSignals: [
      {
        sourceInteractionId: 'int-005',
        type: 'dd_requested',
        quote: 'Pouvez-vous nous envoyer le pack DD complet ?',
        confidence: 0.95,
        extractedAt: '2025-05-10',
      },
      {
        sourceInteractionId: 'int-005',
        type: 'legal_involved',
        quote: 'Notre legal team (Clifford Chance) le prendra en main',
        confidence: 0.9,
        extractedAt: '2025-05-10',
      },
      {
        sourceInteractionId: 'int-005',
        type: 'ic_mentioned',
        quote: "comité d'investissement valide formellement le 12 juin",
        confidence: 0.9,
        extractedAt: '2025-05-10',
      },
    ],
    objections: [
      {
        sourceInteractionId: 'int-004',
        topic: 'FX exposure',
        quote: "l'exposition FX, qui nous préoccupe un peu compte tenu de notre passif EUR",
        confidence: 0.85,
        extractedAt: '2025-04-15',
      },
    ],
    sentimentSignals: [
      {
        sourceInteractionId: 'int-005',
        sentiment: 'positive',
        quote: "Excellent échange hier. Je confirme notre intention d'aller de l'avant",
        confidence: 0.95,
        extractedAt: '2025-05-10',
      },
    ],
  },
  {
    id: 'opp-002',
    prospectId: 'prospect-002',
    fundId: 'fund-002',
    estimatedValueEur: undefined,
    probability: 15,
    stage: 'education',
    stageEnteredAt: '2025-01-22',
    lastSubstantiveReplyAt: '2025-04-18',
    lastUpdatedAt: '2025-04-18',
    stakeholders: ['Sophie Renard (PM)'],
    ticketSignals: [],
    timingSignals: [
      {
        sourceInteractionId: 'int-007',
        quote: 'Je reviens vers toi en mai/juin si on relance le sujet credit',
        expectedCloseDate: '2025-12-31',
        raw: 'mai/juin (conditional)',
        confidence: 0.3,
        extractedAt: '2025-04-18',
      },
    ],
    buyingSignals: [],
    objections: [
      {
        sourceInteractionId: 'int-007',
        topic: 'Competing priorities',
        quote: "on est sur d'autres dossiers",
        confidence: 0.8,
        extractedAt: '2025-04-18',
      },
    ],
    sentimentSignals: [
      {
        sourceInteractionId: 'int-007',
        sentiment: 'neutral',
        quote: "Pas le temps de regarder en détail là",
        confidence: 0.7,
        extractedAt: '2025-04-18',
      },
    ],
  },
  {
    id: 'opp-003',
    prospectId: 'prospect-003',
    fundId: 'fund-001',
    estimatedValueEur: undefined,
    probability: 8,
    stage: 'discovery',
    stageEnteredAt: '2025-04-03',
    lastSubstantiveReplyAt: '2025-04-22',
    lastUpdatedAt: '2025-04-22',
    stakeholders: ['James Mitchell (Head of Alts)'],
    ticketSignals: [],
    timingSignals: [
      {
        sourceInteractionId: 'int-009',
        quote: 'any allocation would be 2026, not before',
        expectedCloseDate: '2026-06-30',
        raw: '2026',
        confidence: 0.7,
        extractedAt: '2025-04-22',
      },
    ],
    buyingSignals: [],
    objections: [
      {
        sourceInteractionId: 'int-009',
        topic: 'Long timeline',
        quote: 'We are in early-stage research on the asset class',
        confidence: 0.85,
        extractedAt: '2025-04-22',
      },
    ],
    sentimentSignals: [
      {
        sourceInteractionId: 'int-009',
        sentiment: 'neutral',
        quote: 'Happy to be kept in the loop with quarterly insights',
        confidence: 0.7,
        extractedAt: '2025-04-22',
      },
    ],
  },
  {
    id: 'opp-004',
    prospectId: 'prospect-004',
    fundId: 'fund-002',
    estimatedValueEur: 53_000_000,
    estimatedValueRaw: 'CHF 50M (€53M equiv.) - split Real Assets 30M / Credit 20M',
    expectedCloseDate: '2025-06-30',
    probability: 90,
    stage: 'decision',
    stageEnteredAt: '2025-03-20',
    lastSubstantiveReplyAt: '2025-05-12',
    lastUpdatedAt: '2025-05-12',
    stakeholders: ['Margot Schneider (Senior Advisor)', 'Investment Committee', 'Bär & Karrer (legal)'],
    ticketSignals: [
      {
        sourceInteractionId: 'int-011',
        quote: 'Wir prüfen aktuell eine Allokation von CHF 50M',
        valueEur: 53_000_000,
        raw: 'CHF 50M',
        confidence: 0.9,
        extractedAt: '2025-03-20',
      },
      {
        sourceInteractionId: 'int-012',
        quote: 'grünes Licht gegeben für CHF 50M (CHF 30M Real Assets, CHF 20M Private Credit)',
        valueEur: 53_000_000,
        raw: 'CHF 50M confirmed',
        confidence: 0.99,
        extractedAt: '2025-05-12',
      },
    ],
    timingSignals: [
      {
        sourceInteractionId: 'int-012',
        quote: 'Closing-Zielsetzung Ende Juni',
        expectedCloseDate: '2025-06-30',
        raw: 'Ende Juni',
        confidence: 0.95,
        extractedAt: '2025-05-12',
      },
    ],
    buyingSignals: [
      {
        sourceInteractionId: 'int-011',
        type: 'term_sheet_requested',
        quote: 'Bitte senden Sie uns die formellen Subscription Documents',
        confidence: 0.95,
        extractedAt: '2025-03-20',
      },
      {
        sourceInteractionId: 'int-011',
        type: 'legal_involved',
        quote: 'Unsere Rechtsabteilung sowie Bär & Karrer',
        confidence: 0.9,
        extractedAt: '2025-03-20',
      },
      {
        sourceInteractionId: 'int-012',
        type: 'ic_mentioned',
        quote: 'Investment Committee hat am 15. Mai grünes Licht gegeben',
        confidence: 0.99,
        extractedAt: '2025-05-12',
      },
      {
        sourceInteractionId: 'int-012',
        type: 'subscription_intent',
        quote: 'Können wir nächste Woche einen Call zum Subscription-Prozess machen?',
        confidence: 0.95,
        extractedAt: '2025-05-12',
      },
    ],
    objections: [],
    sentimentSignals: [
      {
        sourceInteractionId: 'int-012',
        sentiment: 'positive',
        quote: 'IC approved, closing target end of June',
        confidence: 0.95,
        extractedAt: '2025-05-12',
      },
    ],
  },
];

export const samplePlannedContent: PlannedContent[] = [
  {
    id: 'pc-001',
    prospectId: 'prospect-001',
    contentType: 'thought_leadership',
    title: 'The Case for Real Assets in 2025',
    month: '2025-06',
    fundId: 'fund-001',
    status: 'planned',
    createdAt: '2025-05-18',
  },
  {
    id: 'pc-002',
    prospectId: 'prospect-001',
    contentType: 'event_invitation',
    title: 'European Infrastructure Summit – Vienna',
    month: '2025-06',
    fundId: 'fund-001',
    status: 'planned',
    createdAt: '2025-05-18',
  },
  {
    id: 'pc-003',
    prospectId: 'prospect-002',
    contentType: 'market_insight',
    title: 'Credit Markets 2025: Floating Rate Advantage',
    month: '2025-05',
    fundId: 'fund-002',
    status: 'planned',
    createdAt: '2025-05-18',
  },
  {
    id: 'pc-004',
    prospectId: 'prospect-003',
    contentType: 'market_insight',
    title: 'ESG in Infrastructure: What Pension Funds Need to Know',
    month: '2025-05',
    fundId: 'fund-001',
    status: 'planned',
    createdAt: '2025-05-18',
  },
];
