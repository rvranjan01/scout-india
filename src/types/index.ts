export interface UserProfile {
  name: string;
  headline: string;
  email: string;
  location: string;
  targetRoles: string[];
  education: string[];
  pastCompanies: string[];
  skills: string[];
  interests: string[];
  projects: string[];
  whyStartups: string;
  cvFileName?: string;
}

export interface FounderProfile {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  company: string;
  domain: string;
  websiteUrl: string;
  city: string;
  stage: "Seed" | "Series A" | "Series B" | "Series C+" | "Growth" | "Unicorn";
  sector:
    | "AI & Agents"
    | "DevTools & Infra"
    | "B2B SaaS"
    | "Fintech"
    | "DeepTech & Space"
    | "Consumer & Creator";
  foundedYear: number;
  companyOneLiner: string;
  whyWorkHere: string;
  techStack: string[];
  education: string[];
  pastCompanies: string[];
  focusAreas: string[];
  bio: string;
  predictedEmail: string;
  emailPattern: string;
  sourceNote: string;
}

export type MatchCategory =
  | "education"
  | "past_company"
  | "skills"
  | "interests"
  | "location"
  | "role_fit";

export interface MatchReason {
  category: MatchCategory;
  label: string;
  detail: string;
  points: number;
}

export interface RankedMatch {
  founder: FounderProfile;
  score: number;
  reasons: MatchReason[];
  overlapHighlights: string[];
}

export type EmailTone = "concise_founder" | "builder_led" | "alumni_angle";

export interface DraftEmail {
  founderId: string;
  subject: string;
  body: string;
  tone: EmailTone;
  usedFacts: string[];
  generatorMode: "grounded_nlg" | "ollama_local";
}

export type OutreachStatus = "drafted" | "test_sent" | "replied" | "follow_up";

export interface OutreachRecord {
  id: string;
  founderId: string;
  founderName: string;
  company: string;
  role: string;
  predictedEmail: string;
  testRecipient: string;
  subject: string;
  body: string;
  status: OutreachStatus;
  previewUrl?: string;
  sentAt: string;
  notes: string;
  matchScore: number;
}

export interface MxVerificationResult {
  domain: string;
  emailCandidate: string;
  hasMx: boolean;
  mxHosts: string[];
  providerHint: string;
  patternCandidates: string[];
  checkedAt: string;
  error?: string;
}
