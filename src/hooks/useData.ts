// useData.ts - J&J DEI Talent Pool
// Loads candidates from Google Sheets via Apps Script Web App
// Falls back to local JSON during dev if VITE_SHEETS_API_URL is empty

import { useState, useMemo, useCallback, useEffect } from 'react';
import type {
  Candidate,
  DashboardStats,
  FilterState,
  AffinityGroup,
  AffinityStats,
} from '@/types';
import { AFFINITY_LABELS } from '@/types';

const CACHE_KEY = 'jjdei_candidates_cache_v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 min

const DEFAULT_FILTER: FilterState = {
  search: '',
  affinityGroup: 'All',
  recruiter: '',
  source: '',
  appliedRole: '',
  state: '',
  englishLevel: '',
  pcdOnly: false,
  multiAffinityOnly: false,
};

const SHEETS_URL: string = (import.meta.env.VITE_SHEETS_API_URL as string | undefined) || '';

function normalizeAffinity(raw: string): AffinityGroup[] {
  if (!raw) return [];
  const upper = raw.toUpperCase();
  const groups: AffinityGroup[] = [];
  if (/ADA|PCD|DEFICIÊNCIA|DIFICIENCIA/.test(upper)) groups.push('ADA');
  if (/WLI|MULHER|MULHERES/.test(upper)) groups.push('WLI');
  if (/SOULAFRO|NEGRO|PARDO|PRETO|AFRO/.test(upper)) groups.push('Soulafro');
  if (/O&O|LGBTQ|LGBTT|LGBT|TRANS/.test(upper)) groups.push('O&O');
  if (/GENNOW|NEURO|TDAH|TEA|TEA1|ADHD|AUTISMO/.test(upper)) groups.push('GENNOW');
  if (/ASIA|ASIAT/.test(upper)) groups.push('ASIA');
  if (/PNR|PREFERE|NAO RESPONDER|NÃO RESPONDER/.test(upper)) groups.push('PNR');
  return groups.length ? groups : ['PNR'];
}

function generateId(name: string, idx: number): string {
  const base = (name || 'cand')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 12) || 'cand';
  return `${base}-${idx}`;
}

function mapRowToCandidate(row: Record<string, string>, idx: number): Candidate {
  // Mapeamento tolerante a variações de cabeçalho
  const get = (...keys: string[]): string => {
    for (const k of keys) {
      const found = Object.keys(row).find(
        (rk) => rk.toLowerCase().trim() === k.toLowerCase().trim()
      );
      if (found && row[found] !== undefined && row[found] !== null) {
        return String(row[found]).trim();
      }
    }
    return '';
  };

  const affinityRaw = get('Affinity Group', 'Grupo de Afinidade', 'DEI', 'Affinity');
  const affinityGroups = affinityRaw
    ? affinityRaw.split(/[;,/|]/).flatMap((s) => normalizeAffinity(s))
    : [];

  return {
    id: generateId(get('Nome', 'Name', 'Professional Name', 'Candidato'), idx),
    name: get('Nome', 'Name', 'Professional Name', 'Candidato'),
    gender: get('Gênero', 'Genero', 'Gender'),
    linkedin: get('LinkedIn', 'Linkedin', 'Perfil LinkedIn'),
    phone: get('Telefone', 'Celular', 'Phone', 'Contato'),
    email: get('E-mail', 'Email', 'E mail'),
    city: get('Cidade', 'City'),
    state: get('Estado', 'State', 'UF'),
    currentRole: get('Cargo Atual', 'Current Role', 'Profissão Atual'),
    currentCompany: get('Empresa Atual', 'Current Company', 'Empresa'),
    totalExperience: get('Experiência Total', 'Total Experience', 'Tempo Total'),
    relevantExperience: get('Experiência Relevante', 'Relevant Experience'),
    areaOfInterest: get('Área de Interesse', 'Area of Interest', 'Área'),
    salaryExpectation: get('Pretensão Salarial', 'Salary Expectation', 'Pretensão'),
    educationLevel: get('Escolaridade', 'Education Level', 'Formação'),
    institution: get('Instituição', 'Institution', 'Instituição de Ensino'),
    englishLevel: get('Inglês', 'English', 'Nível de Inglês'),
    notes: get('Observações', 'Notes', 'Obs', 'Anotações'),
    resumeFile: get('Currículo', 'CV', 'Resume'),
    affinityGroups,
    disabilitySpec: get('Especificação Deficiência', 'Disability Spec', 'Deficiência'),
    cidCode: get('CID', 'CID Code'),
    source: get('Fonte', 'Source', 'Origem'),
    recruiter: get('Recrutador', 'Recruiter'),
    appliedRole: get('Cargo Aplicado', 'Applied Role', 'Vaga', 'Cargo J&J'),
    incorporationDate: get('Data de Inclusão', 'Incorporation Date', 'Data Inclusão', 'Data'),
    pipelinePhase: get('Fase', 'Phase', 'Status'),
  };
}

function parseSalary(s: string): number {
  if (!s) return 0;
  const cleaned = s.replace(/[^\d,]/g, '').replace(',', '.');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function isPcd(c: Candidate): boolean {
  return c.affinityGroups.includes('ADA') || !!c.disabilitySpec || !!c.cidCode;
}

function isFluentEnglish(c: Candidate): boolean {
  return /fluent|avançado|advanced|c1|c2|nativo/i.test(c.englishLevel);
}

function computeStats(candidates: Candidate[]): DashboardStats {
  const byAffinityGroup: Record<string, number> = {};
  const byRecruiter: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  const byAppliedRole: Record<string, number> = {};
  const byState: Record<string, number> = {};
  const byEnglishLevel: Record<string, number> = {};
  const byEducationLevel: Record<string, number> = {};
  let totalSalary = 0;
  let salaryCount = 0;
  let pcdCount = 0;
  let womenCount = 0;
  let blackCount = 0;
  let lgbtqCount = 0;
  let neurodivergentCount = 0;
  let multiAffinityCount = 0;

  for (const c of candidates) {
    // Affinity (can be multiple)
    if (c.affinityGroups.length > 1) multiAffinityCount++;
    for (const g of c.affinityGroups) {
      byAffinityGroup[g] = (byAffinityGroup[g] || 0) + 1;
    }
    if (c.affinityGroups.includes('ADA')) pcdCount++;
    if (c.affinityGroups.includes('WLI')) womenCount++;
    if (c.affinityGroups.includes('Soulafro')) blackCount++;
    if (c.affinityGroups.includes('O&O')) lgbtqCount++;
    if (c.affinityGroups.includes('GENNOW')) neurodivergentCount++;

    if (c.recruiter) byRecruiter[c.recruiter] = (byRecruiter[c.recruiter] || 0) + 1;
    if (c.source) bySource[c.source] = (bySource[c.source] || 0) + 1;
    if (c.appliedRole) byAppliedRole[c.appliedRole] = (byAppliedRole[c.appliedRole] || 0) + 1;
    if (c.state) byState[c.state] = (byState[c.state] || 0) + 1;
    if (c.englishLevel) byEnglishLevel[c.englishLevel] = (byEnglishLevel[c.englishLevel] || 0) + 1;
    if (c.educationLevel) byEducationLevel[c.educationLevel] = (byEducationLevel[c.educationLevel] || 0) + 1;

    const s = parseSalary(c.salaryExpectation);
    if (s > 0) {
      totalSalary += s;
      salaryCount++;
    }
  }

  // Affinity stats (per group)
  const allGroups: AffinityGroup[] = ['ADA', 'WLI', 'Soulafro', 'O&O', 'GENNOW', 'ASIA', 'PNR'];
  const affinityStats: AffinityStats[] = allGroups.map((group) => {
    const filtered = candidates.filter((c) => c.affinityGroups.includes(group));
    const byRole: Record<string, number> = {};
    const byRec: Record<string, number> = {};
    const bySrc: Record<string, number> = {};
    let salSum = 0;
    let salN = 0;
    let enFluent = 0;
    for (const c of filtered) {
      if (c.appliedRole) byRole[c.appliedRole] = (byRole[c.appliedRole] || 0) + 1;
      if (c.recruiter) byRec[c.recruiter] = (byRec[c.recruiter] || 0) + 1;
      if (c.source) bySrc[c.source] = (bySrc[c.source] || 0) + 1;
      const s = parseSalary(c.salaryExpectation);
      if (s > 0) { salSum += s; salN++; }
      if (isFluentEnglish(c)) enFluent++;
    }
    return {
      group,
      total: filtered.length,
      byRole,
      byRecruiter: byRec,
      bySource: bySrc,
      avgSalary: salN > 0 ? Math.round(salSum / salN) : 0,
      fluentEnglish: enFluent,
    };
  });

  const topRoles = Object.entries(byAppliedRole)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const topRecruiters = Object.entries(byRecruiter)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalCandidates: candidates.length,
    byAffinityGroup: byAffinityGroup as Record<AffinityGroup, number>,
    byRecruiter,
    bySource,
    byAppliedRole,
    byState,
    byEnglishLevel,
    byEducationLevel,
    avgSalary: salaryCount > 0 ? Math.round(totalSalary / salaryCount) : 0,
    pcdCount,
    womenCount,
    blackCount,
    lgbtqCount,
    neurodivergentCount,
    multiAffinityCount,
    affinityStats,
    topRoles,
    topRecruiters,
  };
}

async function loadFromSheets(): Promise<Candidate[]> {
  if (!SHEETS_URL) throw new Error('VITE_SHEETS_API_URL não configurada');
  const res = await fetch(SHEETS_URL, { method: 'GET', redirect: 'follow' });
  if (!res.ok) throw new Error(`Sheets HTTP ${res.status}`);
  const data = await res.json();
  const rows: Record<string, string>[] = Array.isArray(data) ? data : (data.candidates || []);
  return rows.map((r, i) => mapRowToCandidate(r, i));
}

function loadFromCache(): Candidate[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch { return null; }
}

function saveCache(data: Candidate[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch { /* noop */ }
}

export function useData() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  // Load
  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      if (!force) {
        const cached = loadFromCache();
        if (cached) {
          setCandidates(cached);
          setLastUpdated(Date.now());
          setLoading(false);
          // refresh in background
          loadFromSheets()
            .then((fresh) => {
              setCandidates(fresh);
              saveCache(fresh);
              setLastUpdated(Date.now());
            })
            .catch(() => {});
          return;
        }
      }
      const data = await loadFromSheets();
      setCandidates(data);
      saveCache(data);
      setLastUpdated(Date.now());
    } catch (e: any) {
      setError(e?.message || 'Erro ao carregar planilha');
      // fallback cache
      const cached = loadFromCache();
      if (cached) setCandidates(cached);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Derived
  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      if (filters.affinityGroup !== 'All' && !c.affinityGroups.includes(filters.affinityGroup)) return false;
      if (filters.recruiter && c.recruiter !== filters.recruiter) return false;
      if (filters.source && c.source !== filters.source) return false;
      if (filters.appliedRole && c.appliedRole !== filters.appliedRole) return false;
      if (filters.state && c.state !== filters.state) return false;
      if (filters.englishLevel && c.englishLevel !== filters.englishLevel) return false;
      if (filters.pcdOnly && !isPcd(c)) return false;
      if (filters.multiAffinityOnly && c.affinityGroups.length < 2) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const blob = [
          c.name, c.currentRole, c.currentCompany, c.appliedRole,
          c.recruiter, c.city, c.state, c.areaOfInterest, c.notes,
          c.disabilitySpec, c.cidCode, ...c.affinityGroups.map((g) => AFFINITY_LABELS[g]),
        ].join(' ').toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, filters]);

  const stats = useMemo(() => computeStats(candidates), [candidates]);

  const updateFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);
  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTER), []);

  // Unique values for filters
  const uniqueRecruiters = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.recruiter).filter(Boolean))).sort(),
    [candidates]
  );
  const uniqueSources = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.source).filter(Boolean))).sort(),
    [candidates]
  );
  const uniqueAppliedRoles = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.appliedRole).filter(Boolean))).sort(),
    [candidates]
  );
  const uniqueStates = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.state).filter(Boolean))).sort(),
    [candidates]
  );
  const uniqueEnglishLevels = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.englishLevel).filter(Boolean))).sort(),
    [candidates]
  );

  const exportToCSV = useCallback(() => {
    const cols = [
      'name', 'gender', 'city', 'state', 'linkedin', 'email', 'phone',
      'currentRole', 'currentCompany', 'totalExperience', 'relevantExperience',
      'areaOfInterest', 'salaryExpectation', 'educationLevel', 'institution',
      'englishLevel', 'affinityGroups', 'disabilitySpec', 'cidCode',
      'source', 'recruiter', 'appliedRole', 'incorporationDate', 'pipelinePhase', 'notes',
    ] as const;
    const header = cols.join(',');
    const rows = filteredCandidates.map((c) =>
      cols.map((col) => {
        const val = col === 'affinityGroups' ? c.affinityGroups.join('|') : (c as any)[col];
        const s = String(val ?? '').replace(/"/g, '""');
        return `"${s}"`;
      }).join(',')
    );
    return [header, ...rows].join('\n');
  }, [filteredCandidates]);

  return {
    candidates,
    filteredCandidates,
    filters,
    stats,
    loading,
    error,
    lastUpdated,
    uniqueRecruiters,
    uniqueSources,
    uniqueAppliedRoles,
    uniqueStates,
    uniqueEnglishLevels,
    updateFilters,
    resetFilters,
    refresh: () => load(true),
    exportToCSV,
    isPcd,
  };
}