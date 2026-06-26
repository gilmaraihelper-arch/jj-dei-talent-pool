// J&J DEI Talent Pool - Types
// Schema based on Google Sheets planilha

export type AffinityGroup =
  | 'ADA'      // PCDs
  | 'WLI'      // Mulheres
  | 'Soulafro' // Pretos/Pardos
  | 'O&O'      // LGBTQ+
  | 'GENNOW'   // Neurodivergentes / Geracional
  | 'ASIA'     // Asiáticos
  | 'PNR';     // Prefere não responder

export const AFFINITY_LABELS: Record<AffinityGroup, string> = {
  ADA: 'PCDs',
  WLI: 'Mulheres',
  Soulafro: 'Negros/Pardos',
  'O&O': 'LGBTQ+',
  GENNOW: 'Neurodivergentes',
  ASIA: 'Asiáticos',
  PNR: 'Prefere não responder',
};

export const AFFINITY_COLORS: Record<AffinityGroup, { bg: string; text: string; border: string; solid: string }> = {
  ADA:      { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',    solid: 'bg-rose-600' },
  WLI:      { bg: 'bg-pink-50',    text: 'text-pink-700',    border: 'border-pink-200',    solid: 'bg-pink-600' },
  Soulafro: { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   solid: 'bg-amber-600' },
  'O&O':    { bg: 'bg-purple-50',  text: 'text-purple-700',  border: 'border-purple-200',  solid: 'bg-purple-600' },
  GENNOW:   { bg: 'bg-cyan-50',    text: 'text-cyan-700',    border: 'border-cyan-200',    solid: 'bg-cyan-600' },
  ASIA:     { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', solid: 'bg-emerald-600' },
  PNR:      { bg: 'bg-slate-50',   text: 'text-slate-600',   border: 'border-slate-200',   solid: 'bg-slate-500' },
};

export interface Candidate {
  id: string;
  // Identificação
  name: string;
  gender: string;
  linkedin: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  // Profissional
  currentRole: string;
  currentCompany: string;
  totalExperience: string;
  relevantExperience: string;
  areaOfInterest: string;
  salaryExpectation: string;
  educationLevel: string;
  institution: string;
  englishLevel: string;
  notes: string;
  resumeFile: string;
  // DEI
  affinityGroups: AffinityGroup[];
  disabilitySpec: string;
  cidCode: string;
  // Recrutamento
  source: string;
  recruiter: string;
  appliedRole: string;
  incorporationDate: string;
  pipelinePhase: string;
}

export interface AffinityStats {
  group: AffinityGroup;
  total: number;
  byRole: Record<string, number>;
  byRecruiter: Record<string, number>;
  bySource: Record<string, number>;
  avgSalary: number;
  fluentEnglish: number;
}

export interface DashboardStats {
  totalCandidates: number;
  byAffinityGroup: Record<AffinityGroup, number>;
  byRecruiter: Record<string, number>;
  bySource: Record<string, number>;
  byAppliedRole: Record<string, number>;
  byState: Record<string, number>;
  byEnglishLevel: Record<string, number>;
  byEducationLevel: Record<string, number>;
  avgSalary: number;
  pcdCount: number;
  womenCount: number;
  blackCount: number;
  lgbtqCount: number;
  neurodivergentCount: number;
  multiAffinityCount: number;
  affinityStats: AffinityStats[];
  topRoles: Array<{ name: string; count: number }>;
  topRecruiters: Array<{ name: string; count: number }>;
}

export type ViewType = 'dashboard' | 'candidates' | 'detail' | 'recruiters' | 'recruiterDetail' | 'analytics';

export interface FilterState {
  search: string;
  affinityGroup: AffinityGroup | 'All';
  recruiter: string;
  source: string;
  appliedRole: string;
  state: string;
  englishLevel: string;
  pcdOnly: boolean;
  multiAffinityOnly: boolean;
}

export interface RecruiterComment {
  recruiter: string;
  comment: string;
  updatedAt: string;
}