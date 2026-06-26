import { useState, useMemo } from 'react';
import { Search, X, MapPin, Briefcase } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { AFFINITY_LABELS, AFFINITY_COLORS, type AffinityGroup, type Candidate, type FilterState, type DashboardStats } from '@/types';

interface Props {
  candidates: Candidate[];
  filters: FilterState;
  stats: DashboardStats;
  uniqueRecruiters: string[];
  uniqueSources: string[];
  uniqueAppliedRoles: string[];
  uniqueStates: string[];
  uniqueEnglishLevels: string[];
  onFilterChange: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectCandidate: (id: string) => void;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function affinityColor(group: AffinityGroup) {
  return AFFINITY_COLORS[group];
}

export function CandidateList({
  candidates, filters, stats, uniqueRecruiters, uniqueSources, uniqueAppliedRoles,
  uniqueStates, uniqueEnglishLevels, onFilterChange, onResetFilters, onSelectCandidate,
}: Props) {
  const [showFilters, setShowFilters] = useState(true);
  const hasFilters = useMemo(() => {
    return filters.search || filters.recruiter || filters.source || filters.appliedRole
      || filters.state || filters.englishLevel || filters.pcdOnly || filters.multiAffinityOnly
      || filters.affinityGroup !== 'All';
  }, [filters]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidatos</h1>
          <p className="text-sm text-slate-500">
            {candidates.length} de {stats.totalCandidates} candidatos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
          </Button>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={onResetFilters}>
              <X className="h-4 w-4 mr-1" />
              Limpar
            </Button>
          )}
        </div>
      </div>

      {showFilters && (
        <Card>
          <CardContent className="pt-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome, cargo, cidade, afinidade, deficiência..."
                value={filters.search}
                onChange={(e) => onFilterChange({ search: e.target.value })}
                className="pl-9"
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
              <Select value={filters.affinityGroup} onValueChange={(v) => onFilterChange({ affinityGroup: v as any })}>
                <SelectTrigger><SelectValue placeholder="Afinidade" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Todas afinidades</SelectItem>
                  {(Object.keys(AFFINITY_LABELS) as AffinityGroup[]).map((g) => (
                    <SelectItem key={g} value={g}>{AFFINITY_LABELS[g]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filters.recruiter || 'all'} onValueChange={(v) => onFilterChange({ recruiter: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Recrutador" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {uniqueRecruiters.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.source || 'all'} onValueChange={(v) => onFilterChange({ source: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Fonte" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {uniqueSources.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.appliedRole || 'all'} onValueChange={(v) => onFilterChange({ appliedRole: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Cargo aplicado" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {uniqueAppliedRoles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.state || 'all'} onValueChange={(v) => onFilterChange({ state: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Estado" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {uniqueStates.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.englishLevel || 'all'} onValueChange={(v) => onFilterChange({ englishLevel: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Inglês" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {uniqueEnglishLevels.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={filters.pcdOnly} onCheckedChange={(c) => onFilterChange({ pcdOnly: !!c })} />
                Apenas PCDs
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={filters.multiAffinityOnly} onCheckedChange={(c) => onFilterChange({ multiAffinityOnly: !!c })} />
                Multi-afinidade
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {candidates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">
            Nenhum candidato encontrado com esses filtros.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
          {candidates.map((c) => (
            <Card
              key={c.id}
              className="card-hover cursor-pointer border hover:border-red-300 transition-colors"
              onClick={() => onSelectCandidate(c.id)}
            >
              <CardContent className="pt-4 pb-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center text-red-700 font-bold text-sm flex-shrink-0">
                    {getInitials(c.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-sm text-slate-900 truncate">{c.name || 'Sem nome'}</h3>
                    <p className="text-xs text-slate-600 truncate">
                      {c.currentRole || '—'} {c.currentCompany && `· ${c.currentCompany}`}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {c.affinityGroups.slice(0, 3).map((g) => {
                        const colors = affinityColor(g);
                        return (
                          <Badge key={g} className={`${colors.bg} ${colors.text} border ${colors.border} text-xs`}>
                            {AFFINITY_LABELS[g]}
                          </Badge>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 flex-wrap">
                      {c.city && (
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{c.city}{c.state && `/${c.state}`}</span>
                      )}
                      {c.appliedRole && (
                        <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{c.appliedRole.slice(0, 22)}{c.appliedRole.length > 22 && '…'}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}