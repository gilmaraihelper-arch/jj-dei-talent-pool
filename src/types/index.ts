

export interface PositionStats {
  position: string;
  totalCandidates: number;
  avgPharmaYears: number;
  avgTotalExperience: number;
  avgLastCompensation: number;
  avgSalaryExpectation: number;
  currency: string;
  byCountry: Record<string, number>;
  bySeniority: Record<string, number>;
  byCurrentCompany: Record<string, number>;
  englishDistribution: Record<string, number>;
  spanishDistribution: Record<string, number>;
  aiMlCount: number;
  advancedAnalyticsCount: number;
  highCostMarketsCount: number;
  latamExperienceCount: number;
  forecastingCount: number;
}

export interface DashboardStats {
  totalCandidates: number;
  byPosition: Record<string, number>;
  byCountry: Record<string, number>;
  bySeniority: Record<string, number>;
  avgPharmaYears: number;
  avgTotalExperience: number;
  avgLastCompensation: number;
  avgSalaryExpectation: number;
  currency: string;
  englishFluentCount: number;
  spanishFluentCount: number;
  aiMlCount: number;
  advancedAnalyticsCount: number;
  highCostMarketsCount: number;
  latamExperienceCount: number;
  forecastingCount: number;
  byCurrentCompany: Array<{ name: string; count: number }>;
  byTherapeuticArea: Record<string, number>;
  positionStats: PositionStats[];
}

export type ViewType = 'dashboard' | 'candidates' | 'detail' | 'edit' | 'create' | 'companies' | 'companyDetail' | 'analytics';

export interface FilterState {
  position: string;
  search: string;
  country: string;
  seniority: string;
  therapeuticArea: string;
  hasAIL: boolean;
  hasAdvancedAnalytics: boolean;
  hasHighCostMarkets: boolean;
  hasLatamExperience: boolean;
  englishLevel: string;
  spanishLevel: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'cv' | 'disc' | 'assessment' | 'document' | 'other';
  size: number;
  dataUrl: string;
  uploadedAt: string;
}

export interface Candidate {
  id: string;
  position_target: string;
  professional_name: string;
  linkedin: string;
  current_city: string;
  country: string;
  willing_to_relocate: string;
  work_model_accepted: string;
  availability_start: string;
  current_title: string;
  current_company: string;
  other_relevant_companies: string;
  time_in_current_role: string;
  total_experience: string;
  real_seniority: string;
  pharma_industry_years: string | number;
  therapeutic_area: string;
  diseases_pathologies: string;
  high_cost_markets: string;
  advanced_analytics: string;
  ai_ml_experience: string;
  forecasting_experience: string;
  data_to_strategic_insights: string;
  regional_experience: string;
  latam_countries: string;
  senior_stakeholder_experience: string;
  strategic_influence_degree: string;
  undergraduate_degree: string;
  postgraduate: string;
  education_institution: string;
  graduation_year: string | number;
  english_level: string;
  portuguese_level: string;
  spanish_level: string;
  language_professional_usage: string;
  fit_challenge: string;
  dei_contribution: string;
  last_compensation: string;
  salary_expectation: string;
  expected_grade: string;
  bonus_plr_structure: string;
  current_benefits: string;
  status: string;
  notes: string;
  created_at: string;
  attachments?: Attachment[];
}

export interface CompanyComment {
  companyName: string;
  comment: string;
  updatedAt: string;
}
