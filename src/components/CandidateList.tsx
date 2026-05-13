import { Search, Plus, Filter, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Candidate, FilterState, DashboardStats } from '@/types';

interface Props {
  candidates: Candidate[];
  filters: FilterState;
  stats: DashboardStats;
  uniqueCountries: string[];
  uniqueSeniorities: string[];
  uniqueTherapeuticAreas: string[];
  uniqueEnglishLevels: string[];
  uniqueSpanishLevels: string[];
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectCandidate: (id: string) => void;
  onCreateCandidate?: () => void;
}

export function CandidateList({
  candidates, filters, stats: _stats, uniqueCountries, uniqueSeniorities, uniqueTherapeuticAreas,
  uniqueEnglishLevels, uniqueSpanishLevels, onFilterChange, onResetFilters, onSelectCandidate, onCreateCandidate,
}: Props) {
  const hasActiveFilters = Object.values(filters).some((v) => v !== '' && v !== 'All' && v !== false);

  const positionColors: Record<string, string> = {
    'BP Manager SP': 'bg-blue-100 text-blue-700',
    'Senior Manager SP': 'bg-emerald-100 text-emerald-700',
    'Senior Manager Mexico': 'bg-purple-100 text-purple-700',
    'Shortlist Manager': 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground text-sm">{candidates.length} professionals found</p>
        </div>
        {onCreateCandidate && (
          <Button onClick={onCreateCandidate} className="bg-gradient-to-r from-blue-500 to-indigo-600">
            <Plus className="h-4 w-4 mr-2" />
            Add Candidate
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Filter className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <button onClick={onResetFilters} className="text-blue-600 hover:underline text-xs ml-2">
              Reset all
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, title, company..."
              value={filters.search}
              onChange={(e) => onFilterChange({ search: e.target.value })}
              className="pl-9"
            />
          </div>

          {/* Position */}
          <select
            value={filters.position}
            onChange={(e) => onFilterChange({ position: e.target.value as any })}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="All">All Positions</option>
            <option value="BP Manager SP">BP Manager SP</option>
            <option value="Senior Manager SP">Senior Manager SP</option>
            <option value="Senior Manager Mexico">Senior Manager Mexico</option>
          </select>

          {/* Country */}
          <select
            value={filters.country}
            onChange={(e) => onFilterChange({ country: e.target.value })}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">All Countries</option>
            {uniqueCountries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Seniority */}
          <select
            value={filters.seniority}
            onChange={(e) => onFilterChange({ seniority: e.target.value })}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">All Seniorities</option>
            {uniqueSeniorities.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Therapeutic Area */}
          <select
            value={filters.therapeuticArea}
            onChange={(e) => onFilterChange({ therapeuticArea: e.target.value })}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">All Therapeutic Areas</option>
            {uniqueTherapeuticAreas.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>

          {/* English */}
          <select
            value={filters.englishLevel}
            onChange={(e) => onFilterChange({ englishLevel: e.target.value })}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">All English Levels</option>
            {uniqueEnglishLevels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>

          {/* Spanish */}
          <select
            value={filters.spanishLevel}
            onChange={(e) => onFilterChange({ spanishLevel: e.target.value })}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">All Spanish Levels</option>
            {uniqueSpanishLevels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        {/* Boolean filters */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'hasAIL' as const, label: 'AI/ML Experience' },
            { key: 'hasAdvancedAnalytics' as const, label: 'Advanced Analytics' },
            { key: 'hasHighCostMarkets' as const, label: 'High Cost Markets' },
            { key: 'hasLatamExperience' as const, label: 'LATAM Experience' },
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => onFilterChange({ [filter.key]: !filters[filter.key] })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filters[filter.key]
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {filters[filter.key] && '✓ '}{filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {candidates.map((candidate) => (
          <Card
            key={candidate.id}
            className="cursor-pointer hover:shadow-lg transition-all hover:ring-2 hover:ring-blue-300 group"
            onClick={() => onSelectCandidate(candidate.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Badge className={positionColors[candidate.position_target] || 'bg-slate-100'}>
                  {candidate.position_target}
                </Badge>
                <span className="text-xs text-muted-foreground">{candidate.country}</span>
              </div>

              <h3 className="font-semibold text-lg mb-1 group-hover:text-blue-600 transition-colors">
                {candidate.professional_name}
              </h3>
              <p className="text-sm text-muted-foreground mb-2">
                {candidate.current_title}
              </p>

              <div className="space-y-1 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Company</span>
                  <span className="font-medium">{candidate.current_company || '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Pharma Exp.</span>
                  <span className="font-medium">{candidate.pharma_industry_years || '—'} years</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">City</span>
                  <span className="font-medium">{candidate.current_city || '—'}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t flex flex-wrap gap-1">
                {candidate.ai_ml_experience && (
                  <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">AI/ML</span>
                )}
                {candidate.advanced_analytics && (
                  <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">Analytics</span>
                )}
                {candidate.high_cost_markets && (
                  <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full">High Cost</span>
                )}
                {candidate.english_level && candidate.english_level.includes('C') && (
                  <span className="text-xs px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full">EN {candidate.english_level}</span>
                )}
                {candidate.spanish_level && candidate.spanish_level.includes('C') && (
                  <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full">ES {candidate.spanish_level}</span>
                )}
                {candidate.therapeutic_area && (
                  <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">{candidate.therapeutic_area}</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {candidates.length === 0 && (
        <div className="text-center py-16">
          <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-medium mb-2">No candidates found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your filters</p>
          <Button variant="outline" onClick={onResetFilters}>Reset Filters</Button>
        </div>
      )}
    </div>
  );
}
