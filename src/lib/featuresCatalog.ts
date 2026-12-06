import type { LucideIcon } from "lucide-react";
import { BarChart3, Bot, FileText, Lightbulb, Lock, Workflow } from "lucide-react";

export type FeatureKey =
  | "automation"
  | "analytics"
  | "content"
  | "validation"
  | "cofounder"
  | "security";

export const VALID_FEATURE_KEYS: readonly FeatureKey[] = [
  "automation",
  "analytics",
  "content",
  "validation",
  "cofounder",
  "security",
] as const;

// Synchronized verbatim with firebase-blueprint.json constraints
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  MAX_ID_LENGTH: 128,
  MAX_DISPLAY_NAME_LENGTH: 100,
  MAX_EMAIL_LENGTH: 254,
  MAX_PHOTO_URL_LENGTH: 500,
  MAX_PINNED_FEATURES: 6,
  MAX_TITLE_LENGTH: 120,
  MAX_NOTES_LENGTH: 500,
} as const;

export interface FeatureDefinition {
  key: FeatureKey;
  title: string;
  category: "Operations" | "Intelligence" | "Growth" | "Governance";
  summary: string;
  description: string;
  icon: LucideIcon;
  capabilities: string[];
  starterTitle: string;
  starterNotes: string;
  typicalOutcome: string;
}

export const FEATURES_CATALOG: FeatureDefinition[] = [
  {
    key: "automation",
    title: "Smart Automation",
    category: "Operations",
    summary: "Automate repetitive tasks across sales, support, and operations.",
    description:
      "Design trigger-based workflows that connect your inbox, CRM, and billing stack without writing glue code.",
    icon: Workflow,
    capabilities: [
      "Lead qualification and automatic CRM enrichment",
      "Support triage routing with draft replies",
      "Recurring weekly founder KPI digest emails",
    ],
    starterTitle: "Automate inbound lead follow-up",
    starterNotes: "Trigger personalized intro sequence when a founder signs up from the landing page.",
    typicalOutcome: "Reclaims 10+ hours per week in manual ops",
  },
  {
    key: "analytics",
    title: "AI Analytics",
    category: "Intelligence",
    summary: "Get real-time insights on customers, retention, and revenue trends.",
    description:
      "Ask plain-language questions about churn, cohort performance, and channel attribution across connected data sources.",
    icon: BarChart3,
    capabilities: [
      "Cohort retention and MRR movement breakdowns",
      "Automated anomaly alerts on conversion drops",
      "Board-ready metric summaries exported cleanly",
    ],
    starterTitle: "Weekly MRR & activation dashboard",
    starterNotes: "Track trial-to-paid conversion across acquisition channels every Monday morning.",
    typicalOutcome: "Cuts weekly reporting prep from hours to minutes",
  },
  {
    key: "content",
    title: "Content Generation",
    category: "Growth",
    summary: "Create on-brand pitch decks, emails, and landing copy in seconds.",
    description:
      "Turn product specs and customer calls into consistent launch messaging, investor updates, and outbound campaigns.",
    icon: FileText,
    capabilities: [
      "Seed and Series A narrative outline builder",
      "Multi-step onboarding and lifecycle email drafts",
      "Positioning variants tailored by buyer persona",
    ],
    starterTitle: "Q2 product launch messaging brief",
    starterNotes: "Draft announcement email, changelog summary, and homepage hero copy variations.",
    typicalOutcome: "Ships launch campaigns 3x faster with consistent voice",
  },
  {
    key: "validation",
    title: "Idea Validation",
    category: "Intelligence",
    summary: "Stress-test your concept against market data and competitor signals.",
    description:
      "Evaluate buyer pain points, pricing willingness, and competitive whitespace before committing engineering cycles.",
    icon: Lightbulb,
    capabilities: [
      "Structured competitor feature and pricing matrix",
      "Customer discovery interview scripts and scorecards",
      "Go-to-market risk register and assumptions log",
    ],
    starterTitle: "Validate B2B workflow pricing tier",
    starterNotes: "Compare 4 adjacent tools and document top 5 objections from discovery interviews.",
    typicalOutcome: "De-risks roadmap bets before writing code",
  },
  {
    key: "cofounder",
    title: "AI Co-founder Chat",
    category: "Growth",
    summary: "A strategic partner that drafts plans and flags operational risks 24/7.",
    description:
      "Brainstorm product tradeoffs, rehearse investor Q&A, and break quarterly objectives into concrete weekly milestones.",
    icon: Bot,
    capabilities: [
      "Investor pitch Q&A rehearsal and objection prep",
      "Quarterly OKR decomposition into weekly priorities",
      "Decision memos with clear pros, cons, and next steps",
    ],
    starterTitle: "Prepare seed investor FAQ memo",
    starterNotes: "Document clear answers on unit economics, distribution moat, and 18-month runway.",
    typicalOutcome: "Sharpens strategic decisions for solo and small teams",
  },
  {
    key: "security",
    title: "Enterprise Security",
    category: "Governance",
    summary: "End-to-end encryption, audit readiness, and granular team permissions.",
    description:
      "Keep customer records isolated with strict access policies, verified identity gates, and clear compliance checklists.",
    icon: Lock,
    capabilities: [
      "Role-based workspace access and SSO readiness",
      "SOC 2 control tracker and vendor review templates",
      "Strict data isolation with zero public model training",
    ],
    starterTitle: "Complete enterprise security questionnaire",
    starterNotes: "Compile encryption, access control, and data retention answers for pilot prospects.",
    typicalOutcome: "Unblocks enterprise procurement and security reviews",
  },
];

export function isFeatureKey(value: string): value is FeatureKey {
  return (VALID_FEATURE_KEYS as readonly string[]).includes(value);
}

export function sanitizePinnedFeatures(keys: string[]): FeatureKey[] {
  const unique: FeatureKey[] = [];
  for (const k of keys) {
    if (isFeatureKey(k) && !unique.includes(k) && unique.length < BLUEPRINT_LIMITS.MAX_PINNED_FEATURES) {
      unique.push(k);
    }
  }
  return unique;
}
