// useSupabaseData.ts - Replacement for useData.ts
// This hook connects to Supabase instead of loading JSON
// Copy this to src/hooks/useData.ts after installing @supabase/supabase-js

import { useState, useMemo, useCallback, useEffect } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Candidate, DashboardStats, FilterState, PositionStats, CompanyComment } from '@/types';

const DEFAULT_FILTER: FilterState = {
  position: 'All',
  search: '',
  country: '',
  seniority: '',
  therapeuticArea: '',
  hasAIL: false,
  hasAdvancedAnalytics: false,
  hasHighCostMarkets: false,
  hasLatamExperience: false,
  englishLevel: '',
  spanishLevel: '',
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const projectId = import.meta.env.VITE_DEFAULT_PROJECT_ID;

const supabase: SupabaseClient | null = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

function generateId() {
  return 'cand-' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

function parsePharmaYears(value: string | number): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const ranges: Record<string, number> = {
    '21 a 22': 21.5, '9 a 10': 9.5, '15 a 16': 15.5, '12 a 13': 12.5,
    '25 a 26': 25.5, '6 a 7': 6.5, '2 a 3': 2.5, '7 a 8': 7.5,
    '10 a 11': 10.5, '14 a 15': 14.5, '20 a 21': 20.5,
  };
  if (ranges[value]) return ranges[value];
  const m = String(value).match(/(\d+)/);
  return m ? parseInt(m[1]) : 0;
}

function parseNumericValue(value: string, baseValue?: number): number {
  if (!value) return 0;
  const lower = value.toLowerCase().trim();
  
  // Check for percentage patterns like "20% up", "20% increase", "20% mais"
  const percentMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*(up|increase|mais|acima|above|over|higher|maior)/);
  if (percentMatch && baseValue && baseValue > 0) {
    const percent = parseFloat(percentMatch[1]);
    if (!isNaN(percent)) {
      return Math.round(baseValue * (1 + percent / 100));
    }
  }
  
  // Check for "X%" pattern (return as percentage of base)
  const simplePercent = lower.match(/(\d+(?:\.\d+)?)\s*%/);
  if (simplePercent && baseValue && baseValue > 0) {
    const percent = parseFloat(simplePercent[1]);
    if (!isNaN(percent)) {
      return Math.round(baseValue * (1 + percent / 100));
    }
  }
  
  // Original logic for fixed values
  const clean = lower.replace(/[^\dk.\s]/g, '').trim();
  if (!clean) return 0;
  if (clean.includes('k')) {
    const num = parseFloat(clean.replace('k', '').trim());
    return isNaN(num) ? 0 : num * 1000;
  }
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

function parseTotalExperience(value: string): number {
  if (!value) return 0;
  const text = value.toLowerCase();
  const m = text.match(/(\d+)/);
  if (!m) return 0;
  return parseInt(m[1]);
}

export function useData() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER);
  const [companyComments, setCompanyComments] = useState<CompanyComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  // Load from Supabase
  useEffect(() => {
    if (!supabase) {
      // Fallback to JSON if Supabase not configured
      fetch('/data/market_mapping.json')
        .then((r) => r.json())
        .then((data: Candidate[]) => { setCandidates(data); setLoading(false); })
        .catch(() => setLoading(false));
      return;
    }

    async function load() {
      setLoading(true);
      try {
        // Load candidates
        const { data: candData, error: candError } = await supabase!
          .from('candidates')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false });

        if (candError) throw candError;
        
        // Load attachments (optional - table may not exist)
        let attData: any[] = [];
        try {
          const { data, error } = await supabase!
            .from('attachments')
            .select('*')
            .eq('project_id', projectId);
          if (!error) attData = data || [];
        } catch (e) {
          // Ignore attachments error
        }

        // Group attachments by candidate
        const attsByCandidate: Record<string, any[]> = {};
        (attData || []).forEach((att) => {
          if (!attsByCandidate[att.candidate_id]) attsByCandidate[att.candidate_id] = [];
          // Get public URL
          const { data: urlData } = supabase!.storage
            .from('attachments')
            .getPublicUrl(att.storage_path);
          attsByCandidate[att.candidate_id].push({
            ...att,
            dataUrl: urlData.publicUrl,
          });
        });

        // Merge
        const merged = (candData || []).map((c) => ({
          ...c,
          attachments: attsByCandidate[c.id] || [],
        }));

        setCandidates(merged);

        // Load company comments
        const { data: commentsData } = await supabase!
          .from('company_comments')
          .select('*')
          .eq('project_id', projectId);
        
        setCompanyComments((commentsData || []).map((c) => ({
          companyName: c.company_name,
          comment: c.comment,
          updatedAt: c.updated_at,
        })));
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const uniqueCountries = useMemo(() => Array.from(new Set(candidates.map((c) => c.country).filter(Boolean))).sort(), [candidates]);
  const uniqueSeniorities = useMemo(() => Array.from(new Set(candidates.map((c) => c.real_seniority).filter(Boolean))).sort(), [candidates]);
  const uniqueTherapeuticAreas = useMemo(() => Array.from(new Set(candidates.map((c) => c.therapeutic_area).filter(Boolean))).sort(), [candidates]);
  const uniqueEnglishLevels = useMemo(() => Array.from(new Set(candidates.map((c) => c.english_level).filter(Boolean))).sort(), [candidates]);
  const uniqueSpanishLevels = useMemo(() => Array.from(new Set(candidates.map((c) => c.spanish_level).filter(Boolean))).sort(), [candidates]);
  const uniqueCompanies = useMemo(() => Array.from(new Set(candidates.map((c) => c.current_company).filter(Boolean))).sort(), [candidates]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      if (filters.position !== 'All' && c.position_target !== filters.position) return false;
      if (filters.search) {
        const s = filters.search.toLowerCase();
        const fields = [c.professional_name, c.current_title, c.current_company, c.current_city, c.country, c.therapeutic_area, c.diseases_pathologies];
        if (!fields.some((f) => f?.toLowerCase().includes(s))) return false;
      }
      if (filters.country && c.country !== filters.country) return false;
      if (filters.seniority && c.real_seniority !== filters.seniority) return false;
      if (filters.therapeuticArea && c.therapeutic_area !== filters.therapeuticArea) return false;
      if (filters.hasAIL && !c.ai_ml_experience) return false;
      if (filters.hasAdvancedAnalytics && !c.advanced_analytics) return false;
      if (filters.hasHighCostMarkets && !c.high_cost_markets) return false;
      if (filters.hasLatamExperience && (!c.latam_countries || c.latam_countries === 'N/A')) return false;
      if (filters.englishLevel && c.english_level !== filters.englishLevel) return false;
      if (filters.spanishLevel && c.spanish_level !== filters.spanishLevel) return false;
      return true;
    });
  }, [candidates, filters]);

  const stats: DashboardStats = useMemo(() => {
    const filtered = filters.position !== 'All' ? candidates.filter((c) => c.position_target === filters.position) : candidates;

    const byPosition: Record<string, number> = {};
    const byCountry: Record<string, number> = {};
    const bySeniority: Record<string, number> = {};
    const byTherapeuticArea: Record<string, number> = {};
    const companyCount: Record<string, number> = {};

    let englishFluentCount = 0;
    let spanishFluentCount = 0;
    let aiMlCount = 0;
    let advancedAnalyticsCount = 0;
    let highCostMarketsCount = 0;
    let latamExperienceCount = 0;
    let forecastingCount = 0;

    const compValues: number[] = [];
    const expectValues: number[] = [];
    const expValues: number[] = [];
    const pharmaYears: number[] = [];

    filtered.forEach((c) => {
      byPosition[c.position_target] = (byPosition[c.position_target] || 0) + 1;
      if (c.country) byCountry[c.country] = (byCountry[c.country] || 0) + 1;
      if (c.real_seniority) bySeniority[c.real_seniority] = (bySeniority[c.real_seniority] || 0) + 1;
      if (c.therapeutic_area) byTherapeuticArea[c.therapeutic_area] = (byTherapeuticArea[c.therapeutic_area] || 0) + 1;
      if (c.current_company) companyCount[c.current_company] = (companyCount[c.current_company] || 0) + 1;

      if (c.english_level && (c.english_level.includes('C1') || c.english_level.includes('C2'))) englishFluentCount++;
      if (c.spanish_level && (c.spanish_level.includes('C1') || c.spanish_level.includes('C2'))) spanishFluentCount++;
      if (c.ai_ml_experience) aiMlCount++;
      if (c.advanced_analytics) advancedAnalyticsCount++;
      if (c.high_cost_markets) highCostMarketsCount++;
      if (c.latam_countries && c.latam_countries !== 'N/A') latamExperienceCount++;
      if (c.forecasting_experience) forecastingCount++;

      const py = parsePharmaYears(c.pharma_industry_years);
      if (py > 0) pharmaYears.push(py);
      const comp = parseNumericValue(c.last_compensation);
      if (comp > 0) compValues.push(comp);
      const exp = parseNumericValue(c.salary_expectation, comp);
      if (exp > 0) expectValues.push(exp);
      const te = parseTotalExperience(c.total_experience);
      if (te > 0) expValues.push(te);
    });

    const avgPharma = pharmaYears.length > 0 ? pharmaYears.reduce((a, b) => a + b, 0) / pharmaYears.length : 0;
    const avgComp = compValues.length > 0 ? Math.round(compValues.reduce((a, b) => a + b, 0) / compValues.length) : 0;
    const avgExpect = expectValues.length > 0 ? Math.round(expectValues.reduce((a, b) => a + b, 0) / expectValues.length) : 0;
    const avgExp = expValues.length > 0 ? Math.round(expValues.reduce((a, b) => a + b, 0) / expValues.length) : 0;

    const mainCurrency = byCountry['México'] && byCountry['Brasil']
      ? (byCountry['México'] > byCountry['Brasil'] ? 'MX$' : 'R$')
      : (byCountry['México'] ? 'MX$' : 'R$');

    const byCurrentCompany = Object.entries(companyCount).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

    const positions = ['BP Manager SP', 'Senior Manager SP', 'Senior Manager Mexico'];
    const positionStats: PositionStats[] = positions.map((pos) => {
      const posCandidates = candidates.filter((c) => c.position_target === pos);
      const posPharma = posCandidates.map((c) => parsePharmaYears(c.pharma_industry_years)).filter((y) => y > 0);
      const posAvgPharma = posPharma.length > 0 ? posPharma.reduce((a, b) => a + b, 0) / posPharma.length : 0;

      const pByCountry: Record<string, number> = {};
      const pBySeniority: Record<string, number> = {};
      const pByCompany: Record<string, number> = {};
      const pEnglish: Record<string, number> = {};
      const pSpanish: Record<string, number> = {};
      let pAiMl = 0, pAdvAn = 0, pHcm = 0, pLatam = 0, pForecast = 0;

      const pCompValues: number[] = [];
      const pExpectValues: number[] = [];
      const pExpValues: number[] = [];

      posCandidates.forEach((c) => {
        if (c.country) pByCountry[c.country] = (pByCountry[c.country] || 0) + 1;
        if (c.real_seniority) pBySeniority[c.real_seniority] = (pBySeniority[c.real_seniority] || 0) + 1;
        if (c.current_company) pByCompany[c.current_company] = (pByCompany[c.current_company] || 0) + 1;
        if (c.english_level) pEnglish[c.english_level] = (pEnglish[c.english_level] || 0) + 1;
        if (c.spanish_level) pSpanish[c.spanish_level] = (pSpanish[c.spanish_level] || 0) + 1;
        if (c.ai_ml_experience) pAiMl++;
        if (c.advanced_analytics) pAdvAn++;
        if (c.high_cost_markets) pHcm++;
        if (c.latam_countries && c.latam_countries !== 'N/A') pLatam++;
        if (c.forecasting_experience) pForecast++;
        const pc = parseNumericValue(c.last_compensation);
        if (pc > 0) pCompValues.push(pc);
        const pe = parseNumericValue(c.salary_expectation, pc);
        if (pe > 0) pExpectValues.push(pe);
        const pte = parseTotalExperience(c.total_experience);
        if (pte > 0) pExpValues.push(pte);
      });

      const pAvgComp = pCompValues.length > 0 ? Math.round(pCompValues.reduce((a, b) => a + b, 0) / pCompValues.length) : 0;
      const pAvgExpect = pExpectValues.length > 0 ? Math.round(pExpectValues.reduce((a, b) => a + b, 0) / pExpectValues.length) : 0;
      const pAvgExp = pExpValues.length > 0 ? Math.round(pExpValues.reduce((a, b) => a + b, 0) / pExpValues.length) : 0;

      const pCurrency = pByCountry['México'] && pByCountry['Brasil']
        ? (pByCountry['México'] > pByCountry['Brasil'] ? 'MX$' : 'R$')
        : (pByCountry['México'] ? 'MX$' : 'R$');

      return {
        position: pos, totalCandidates: posCandidates.length,
        avgPharmaYears: Math.round(posAvgPharma * 10) / 10, avgTotalExperience: pAvgExp,
        avgLastCompensation: pAvgComp, avgSalaryExpectation: pAvgExpect, currency: pCurrency,
        byCountry: pByCountry, bySeniority: pBySeniority, byCurrentCompany: pByCompany,
        englishDistribution: pEnglish, spanishDistribution: pSpanish,
        aiMlCount: pAiMl, advancedAnalyticsCount: pAdvAn, highCostMarketsCount: pHcm, latamExperienceCount: pLatam,
        forecastingCount: pForecast,
      };
    });

    return {
      totalCandidates: filtered.length, byPosition, byCountry, bySeniority,
      avgPharmaYears: Math.round(avgPharma * 10) / 10, avgTotalExperience: avgExp,
      avgLastCompensation: avgComp, avgSalaryExpectation: avgExpect, currency: mainCurrency,
      englishFluentCount, spanishFluentCount, aiMlCount, advancedAnalyticsCount,
      highCostMarketsCount, latamExperienceCount, forecastingCount, byCurrentCompany, byTherapeuticArea, positionStats,
    };
  }, [candidates, filters.position]);

  const updateFilters = useCallback((updates: Partial<FilterState>) => { setFilters((prev) => ({ ...prev, ...updates })); }, []);
  const resetFilters = useCallback(() => { setFilters(DEFAULT_FILTER); }, []);

  const updateCandidate = useCallback(async (id: string, data: Partial<Candidate>) => {
    if (supabase) {
      await supabase.from('candidates').update(data).eq('id', id);
    }
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
  }, []);

  const addCandidate = useCallback(async (data: any) => {
    const newCandidate = { ...data, id: generateId(), project_id: projectId, created_at: new Date().toISOString() };
    if (supabase) {
      await supabase.from('candidates').insert([newCandidate]);
    }
    setCandidates((prev) => [...prev, newCandidate]);
  }, []);

  const deleteCandidate = useCallback(async (id: string) => {
    if (supabase) {
      await supabase.from('candidates').delete().eq('id', id);
    }
    setCandidates((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const createNew = useCallback((): Candidate => ({
    id: '', position_target: 'BP Manager SP', professional_name: '', linkedin: '', current_city: '',
    country: 'Brasil', willing_to_relocate: '', work_model_accepted: '', availability_start: '',
    current_title: '', current_company: '', other_relevant_companies: '', time_in_current_role: '',
    total_experience: '', real_seniority: '', pharma_industry_years: '', therapeutic_area: '',
    diseases_pathologies: '', high_cost_markets: '', advanced_analytics: '', ai_ml_experience: '',
    forecasting_experience: '', data_to_strategic_insights: '', regional_experience: '',
    latam_countries: '', senior_stakeholder_experience: '', strategic_influence_degree: '',
    undergraduate_degree: '', postgraduate: '', education_institution: '', graduation_year: '',
    english_level: '', portuguese_level: '', spanish_level: '', language_professional_usage: '',
    fit_challenge: '', dei_contribution: '', last_compensation: '', salary_expectation: '',
    expected_grade: '', bonus_plr_structure: '', current_benefits: '', status: 'Active',
    notes: '', created_at: new Date().toISOString(),
  } as Candidate), []);

  const updateCompanyComment = useCallback(async (companyName: string, comment: string) => {
    if (supabase) {
      const { data: existing } = await supabase
        .from('company_comments')
        .select('id')
        .eq('project_id', projectId)
        .eq('company_name', companyName)
        .single();
      
      if (existing) {
        await supabase.from('company_comments')
          .update({ comment, updated_at: new Date().toISOString() })
          .eq('id', existing.id);
      } else {
        await supabase.from('company_comments')
          .insert([{ project_id: projectId, company_name: companyName, comment }]);
      }
    }
    setCompanyComments((prev) => {
      const existing = prev.findIndex((c) => c.companyName === companyName);
      if (existing >= 0) return prev.map((c) => (c.companyName === companyName ? { ...c, comment, updatedAt: new Date().toISOString() } : c));
      return [...prev, { companyName, comment, updatedAt: new Date().toISOString() }];
    });
  }, []);

  const getCompanyComment = useCallback((companyName: string) => companyComments.find((c) => c.companyName === companyName)?.comment || '', [companyComments]);

  const exportToCSV = useCallback(() => {
    const headers = Object.keys(filteredCandidates[0] || {}).join(',');
    const rows = filteredCandidates.map((c) => Object.values(c).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
    return [headers, ...rows].join('\n');
  }, [filteredCandidates]);

  return {
    candidates, filteredCandidates, filters, stats, loading,
    uniqueCountries, uniqueSeniorities, uniqueTherapeuticAreas, uniqueEnglishLevels, uniqueSpanishLevels, uniqueCompanies,
    companyComments, updateFilters, resetFilters, updateCandidate, addCandidate, deleteCandidate,
    createNew, updateCompanyComment, getCompanyComment, exportToCSV,
  };
}
