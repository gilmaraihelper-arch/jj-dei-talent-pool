import { useState } from 'react';
import {
  BarChart3, DollarSign, Clock, Globe, Brain, Sparkles,
  TrendingUp, Users, Filter, X, MapPin, Award, Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { DashboardStats, FilterState } from '@/types';

interface Props {
  stats: DashboardStats;
  filters: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  uniqueCountries: string[];
  uniqueSeniorities: string[];
  uniqueEnglishLevels: string[];
  uniqueSpanishLevels: string[];
}

function formatMoney(value: number, currency: string): string {
  if (!value) return 'N/A';
  if (value >= 1000) return `${currency} ${(value / 1000).toFixed(0)}k`;
  return `${currency} ${value.toLocaleString()}`;
}

export function AnalyticsView({
  stats, filters, onFilterChange, onResetFilters,
  uniqueCountries, uniqueSeniorities, uniqueEnglishLevels, uniqueSpanishLevels,
}: Props) {
  const [activeFilterTab, setActiveFilterTab] = useState<'overview' | 'positions' | 'distribution'>('overview');

  const hasActiveFilters =
    filters.position !== 'All' || filters.country !== '' || filters.seniority !== '' ||
    filters.englishLevel !== '' || filters.spanishLevel !== '' ||
    filters.hasAIL || filters.hasAdvancedAnalytics || filters.hasHighCostMarkets || filters.hasLatamExperience;

  // Overall KPI cards
  const overallKpis = [
    {
      label: 'Avg Last Compensation',
      value: formatMoney(stats.avgLastCompensation, stats.currency),
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600',
      lightColor: 'bg-emerald-50 text-emerald-700',
      borderColor: 'border-emerald-200',
    },
    {
      label: 'Avg Salary Expectation',
      value: formatMoney(stats.avgSalaryExpectation, stats.currency),
      icon: TrendingUp,
      color: 'from-blue-500 to-indigo-600',
      lightColor: 'bg-blue-50 text-blue-700',
      borderColor: 'border-blue-200',
    },
    {
      label: 'Avg Total Experience',
      value: stats.avgTotalExperience ? `${stats.avgTotalExperience} yrs` : 'N/A',
      icon: Clock,
      color: 'from-amber-500 to-orange-600',
      lightColor: 'bg-amber-50 text-amber-700',
      borderColor: 'border-amber-200',
    },
    {
      label: 'Avg Pharma Experience',
      value: stats.avgPharmaYears ? `${stats.avgPharmaYears} yrs` : 'N/A',
      icon: Sparkles,
      color: 'from-purple-500 to-violet-600',
      lightColor: 'bg-purple-50 text-purple-700',
      borderColor: 'border-purple-200',
    },
  ];

  const capabilityKpis = [
    { label: 'AI / ML', value: stats.aiMlCount, total: stats.totalCandidates, color: 'bg-indigo-500', lightColor: 'bg-indigo-50' },
    { label: 'Advanced Analytics', value: stats.advancedAnalyticsCount, total: stats.totalCandidates, color: 'bg-blue-500', lightColor: 'bg-blue-50' },
    { label: 'Forecasting', value: stats.forecastingCount, total: stats.totalCandidates, color: 'bg-cyan-500', lightColor: 'bg-cyan-50' },
    { label: 'High Cost Markets', value: stats.highCostMarketsCount, total: stats.totalCandidates, color: 'bg-emerald-500', lightColor: 'bg-emerald-50' },
    { label: 'LATAM Experience', value: stats.latamExperienceCount, total: stats.totalCandidates, color: 'bg-purple-500', lightColor: 'bg-purple-50' },
    { label: 'Fluent English', value: stats.englishFluentCount, total: stats.totalCandidates, color: 'bg-amber-500', lightColor: 'bg-amber-50' },
    { label: 'Fluent Spanish', value: stats.spanishFluentCount, total: stats.totalCandidates, color: 'bg-rose-500', lightColor: 'bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-sm">
          {stats.totalCandidates} professionals analyzed
          {filters.position !== 'All' && (
            <span className="ml-2 text-blue-600 font-medium">— filtered by {filters.position}</span>
          )}
        </p>
      </div>

      {/* Filters Bar */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Filters</span>
            {hasActiveFilters && (
              <button onClick={onResetFilters} className="text-blue-600 hover:underline text-xs ml-2 flex items-center gap-1">
                <X className="h-3 w-3" /> Reset all
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
            {/* Position */}
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold mb-1 block">Position</label>
              <select
                value={filters.position}
                onChange={(e) => onFilterChange({ position: e.target.value })}
                className="w-full h-9 px-2 text-sm rounded-md border bg-white"
              >
                <option value="All">All Positions</option>
                <option value="BP Manager SP">BP Manager SP</option>
                <option value="Senior Manager SP">Senior Manager SP</option>
                <option value="Senior Manager Mexico">Senior Manager Mexico</option>
              </select>
            </div>

            {/* Country */}
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold mb-1 block">Country</label>
              <select
                value={filters.country}
                onChange={(e) => onFilterChange({ country: e.target.value })}
                className="w-full h-9 px-2 text-sm rounded-md border bg-white"
              >
                <option value="">All Countries</option>
                {uniqueCountries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Seniority */}
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold mb-1 block">Seniority</label>
              <select
                value={filters.seniority}
                onChange={(e) => onFilterChange({ seniority: e.target.value })}
                className="w-full h-9 px-2 text-sm rounded-md border bg-white"
              >
                <option value="">All Seniorities</option>
                {uniqueSeniorities.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* English */}
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold mb-1 block">English</label>
              <select
                value={filters.englishLevel}
                onChange={(e) => onFilterChange({ englishLevel: e.target.value })}
                className="w-full h-9 px-2 text-sm rounded-md border bg-white"
              >
                <option value="">All Levels</option>
                {uniqueEnglishLevels.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            {/* Spanish */}
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold mb-1 block">Spanish</label>
              <select
                value={filters.spanishLevel}
                onChange={(e) => onFilterChange({ spanishLevel: e.target.value })}
                className="w-full h-9 px-2 text-sm rounded-md border bg-white"
              >
                <option value="">All Levels</option>
                {uniqueSpanishLevels.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            {/* Boolean filters */}
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold mb-1 block">Capabilities</label>
              <div className="flex flex-wrap gap-1">
                {[
                  { key: 'hasAIL' as const, label: 'AI/ML' },
                  { key: 'hasAdvancedAnalytics' as const, label: 'Analytics' },
                  { key: 'hasHighCostMarkets' as const, label: 'High Cost' },
                  { key: 'hasLatamExperience' as const, label: 'LATAM' },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => onFilterChange({ [f.key]: !filters[f.key] })}
                    className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                      filters[f.key]
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards - Compensation & Experience */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {overallKpis.map((kpi) => (
          <Card key={kpi.label} className="border-0 shadow-md overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-slate-400 font-medium">{kpi.label}</p>
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${kpi.color} flex items-center justify-center`}>
                    <kpi.icon className="h-4 w-4 text-white" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold">{kpi.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Capabilities with progress bars */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            Capabilities Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
            {capabilityKpis.map((cap) => {
              const pct = cap.total > 0 ? Math.round((cap.value / cap.total) * 100) : 0;
              return (
                <div key={cap.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">{cap.label}</span>
                    <span className="font-bold">{cap.value}/{cap.total} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${cap.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Position Breakdown */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg overflow-x-auto">
        {[
          { id: 'overview' as const, label: 'Position Overview' },
          { id: 'positions' as const, label: 'Position Details' },
          { id: 'distribution' as const, label: 'Distribution' },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveFilterTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${activeFilterTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeFilterTab === 'overview' && (
        <div className="space-y-4">
          {stats.positionStats.map((pos) => (
            <Card key={pos.position} className="card-hover animate-fade-in">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Badge className={
                    pos.position === 'BP Manager SP' ? 'bg-blue-100 text-blue-700' :
                    pos.position === 'Senior Manager SP' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-purple-100 text-purple-700'
                  }>{pos.position}</Badge>
                  <span className="text-sm text-slate-400 font-normal">{pos.totalCandidates} professionals</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {/* KPI row */}
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4">
                  {[
                    { label: 'Avg Compensation', value: formatMoney(pos.avgLastCompensation, pos.currency), icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Avg Expectation', value: formatMoney(pos.avgSalaryExpectation, pos.currency), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Avg Experience', value: pos.avgTotalExperience ? `${pos.avgTotalExperience} yrs` : 'N/A', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Avg Pharma', value: pos.avgPharmaYears ? `${pos.avgPharmaYears} yrs` : 'N/A', icon: Sparkles, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'AI / ML', value: `${pos.aiMlCount} (${pos.totalCandidates > 0 ? Math.round((pos.aiMlCount / pos.totalCandidates) * 100) : 0}%)`, icon: Brain, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Analytics', value: `${pos.advancedAnalyticsCount} (${pos.totalCandidates > 0 ? Math.round((pos.advancedAnalyticsCount / pos.totalCandidates) * 100) : 0}%)`, icon: BarChart3, color: 'text-cyan-600', bg: 'bg-cyan-50' },
                  ].map((kpi) => (
                    <div key={kpi.label} className={`${kpi.bg} rounded-xl p-3 text-center`}>
                      <kpi.icon className={`h-4 w-4 mx-auto mb-1 ${kpi.color}`} />
                      <p className="text-lg font-bold">{kpi.value}</p>
                      <p className="text-[10px] text-slate-500">{kpi.label}</p>
                    </div>
                  ))}
                </div>

                <Separator className="my-3" />

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium mb-2 text-slate-500 flex items-center gap-1"><MapPin className="h-3 w-3" /> Countries</h4>
                    {Object.entries(pos.byCountry).map(([c, n]) => (
                      <div key={c} className="flex justify-between py-0.5"><span>{c}</span><Badge variant="outline" className="text-xs">{n}</Badge></div>
                    ))}
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-slate-500 flex items-center gap-1"><Award className="h-3 w-3" /> Seniority</h4>
                    {Object.entries(pos.bySeniority).slice(0, 5).map(([s, n]) => (
                      <div key={s} className="flex justify-between py-0.5"><span className="truncate max-w-[150px]">{s}</span><Badge variant="outline" className="text-xs">{n}</Badge></div>
                    ))}
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-slate-500 flex items-center gap-1"><Globe className="h-3 w-3" /> English</h4>
                    {Object.entries(pos.englishDistribution).map(([l, n]) => (
                      <div key={l} className="flex justify-between py-0.5"><span className="truncate max-w-[150px]">{l || '—'}</span><Badge variant="outline" className="text-xs">{n}</Badge></div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeFilterTab === 'positions' && (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Position Comparison</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2">
                  <th className="text-left py-3 px-3 font-semibold">Metric</th>
                  {stats.positionStats.map((p) => (
                    <th key={p.position} className="text-left py-3 px-3 font-semibold">{p.position}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Total Professionals', key: 'totalCandidates' },
                  { label: 'Avg Last Compensation', key: 'avgLastCompensation', currency: true },
                  { label: 'Avg Salary Expectation', key: 'avgSalaryExpectation', currency: true },
                  { label: 'Avg Total Experience', key: 'avgTotalExperience', suffix: ' yrs' },
                  { label: 'Avg Pharma Years', key: 'avgPharmaYears', suffix: ' yrs' },
                  { label: 'AI / ML Experience', key: 'aiMlCount' },
                  { label: 'Advanced Analytics', key: 'advancedAnalyticsCount' },
                  { label: 'Forecasting', key: 'forecastingCount' },
                  { label: 'High Cost Markets', key: 'highCostMarketsCount' },
                  { label: 'LATAM Experience', key: 'latamExperienceCount' },
                ].map((row) => (
                  <tr key={row.label} className="border-b hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-muted-foreground font-medium">{row.label}</td>
                    {stats.positionStats.map((p) => {
                      const val = p[row.key as keyof typeof p] as number;
                      let display: string;
                      if (row.currency) {
                        display = formatMoney(val, p.currency);
                      } else if (row.suffix) {
                        display = val ? `${val}${row.suffix}` : 'N/A';
                      } else {
                        display = String(val);
                      }
                      return (
                        <td key={p.position} className="py-2.5 px-3 font-semibold">{display}</td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {activeFilterTab === 'distribution' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-500" /> Country Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(stats.byCountry).map(([c, n]) => {
                const pct = stats.totalCandidates > 0 ? Math.round((n / stats.totalCandidates) * 100) : 0;
                return (
                  <div key={c} className="mb-2">
                    <div className="flex justify-between text-xs mb-0.5"><span>{c}</span><span className="font-semibold">{n} ({pct}%)</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4 text-emerald-500" /> Position Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(stats.byPosition).map(([p, n]) => {
                const pct = stats.totalCandidates > 0 ? Math.round((n / stats.totalCandidates) * 100) : 0;
                return (
                  <div key={p} className="mb-2">
                    <div className="flex justify-between text-xs mb-0.5"><span>{p}</span><span className="font-semibold">{n} ({pct}%)</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Award className="h-4 w-4 text-purple-500" /> Seniority Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(stats.bySeniority).slice(0, 8).map(([s, n]) => {
                const pct = stats.totalCandidates > 0 ? Math.round((n / stats.totalCandidates) * 100) : 0;
                return (
                  <div key={s} className="mb-2">
                    <div className="flex justify-between text-xs mb-0.5"><span className="truncate max-w-[200px]">{s}</span><span className="font-semibold">{n} ({pct}%)</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full"><div className="h-full bg-purple-500 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Globe className="h-4 w-4 text-amber-500" /> Therapeutic Areas</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(stats.byTherapeuticArea).slice(0, 8).map(([ta, n]) => {
                const pct = stats.totalCandidates > 0 ? Math.round((n / stats.totalCandidates) * 100) : 0;
                return (
                  <div key={ta} className="mb-2">
                    <div className="flex justify-between text-xs mb-0.5"><span className="truncate max-w-[200px]">{ta}</span><span className="font-semibold">{n} ({pct}%)</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full"><div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
