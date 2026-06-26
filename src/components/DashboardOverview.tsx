import { Users, Heart, Accessibility, Brain, Briefcase, Handshake, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AFFINITY_LABELS, AFFINITY_COLORS, type AffinityGroup, type DashboardStats } from '@/types';

interface Props {
  stats: DashboardStats;
  onFilterByAffinity: (group: AffinityGroup | 'All') => void;
  onNavigateCandidates: () => void;
}

const AFFINITY_ORDER: AffinityGroup[] = ['ADA', 'WLI', 'Soulafro', 'O&O', 'GENNOW', 'ASIA'];

const AFFINITY_ICONS: Record<AffinityGroup, any> = {
  ADA: Accessibility,
  WLI: Heart,
  Soulafro: Users,
  'O&O': Handshake,
  GENNOW: Brain,
  ASIA: Sparkles,
  PNR: Users,
};

export function DashboardOverview({ stats, onFilterByAffinity, onNavigateCandidates }: Props) {
  const pct = (n: number) => stats.totalCandidates > 0 ? Math.round((n / stats.totalCandidates) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">
          J&amp;J DEI Talent Pool
        </h1>
        <p className="text-slate-500 mt-1">
          {stats.totalCandidates} profissionais diversos &mdash; {Object.keys(stats.byRecruiter).length} recrutadores &mdash; {Object.keys(stats.bySource).length} fontes
        </p>
      </div>

      {/* Affinity Group Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {AFFINITY_ORDER.map((group, i) => {
          const Icon = AFFINITY_ICONS[group];
          const total = stats.byAffinityGroup[group] || 0;
          const colors = AFFINITY_COLORS[group];
          return (
            <Card
              key={group}
              className={`card-hover cursor-pointer border-2 ${colors.border} animate-fade-in stagger-${Math.min(i + 1, 5)}`}
              onClick={() => onFilterByAffinity(group)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className={`text-sm font-bold ${colors.text}`}>
                    {AFFINITY_LABELS[group]}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${colors.text}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className={`text-3xl font-extrabold ${colors.text}`}>{total}</span>
                  <span className="text-xs text-slate-400">{pct(total)}%</span>
                </div>
                <p className="text-xs text-slate-500">{AFFINITY_LABELS[group]}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Overall KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Candidatos', value: stats.totalCandidates, icon: Users, gradient: 'from-red-500 to-red-600' },
          { label: 'Multi-Afinidade', value: stats.multiAffinityCount, icon: Sparkles, gradient: 'from-pink-500 to-pink-600' },
          { label: 'PCDs', value: stats.pcdCount, icon: Accessibility, gradient: 'from-rose-500 to-rose-600' },
          { label: 'Mulheres (WLI)', value: stats.womenCount, icon: Heart, gradient: 'from-fuchsia-500 to-fuchsia-600' },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className={`border-0 bg-gradient-to-br ${kpi.gradient} text-white animate-fade-in stagger-${Math.min(i + 1, 5)}`}>
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs opacity-80">{kpi.label}</p>
                    <p className="text-2xl font-extrabold mt-1">{kpi.value}</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recrutadores + Cargos + Fontes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="card-hover cursor-pointer animate-fade-in stagger-4" onClick={onNavigateCandidates}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-red-500" />
              Top Cargos Aplicados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.topRoles.slice(0, 6).map((role, i) => (
                <div key={role.name} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center text-xs font-bold text-red-600">
                      {i + 1}
                    </span>
                    <span className="font-medium text-sm">{role.name}</span>
                  </div>
                  <Badge variant="outline" className="bg-white">{role.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover cursor-pointer animate-fade-in stagger-4" onClick={onNavigateCandidates}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-500" />
              Top Recrutadores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.topRecruiters.slice(0, 6).map((r, i) => (
                <div key={r.name} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center text-xs font-bold text-amber-600">
                      {i + 1}
                    </span>
                    <span className="font-medium text-sm">{r.name}</span>
                  </div>
                  <Badge variant="outline" className="bg-white">{r.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover cursor-pointer animate-fade-in stagger-5" onClick={onNavigateCandidates}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Fontes de Candidatos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(stats.bySource)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6)
                .map(([src, count], i) => (
                  <div key={src} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center text-xs font-bold text-purple-600">
                        {i + 1}
                      </span>
                      <span className="font-medium text-sm">{src}</span>
                    </div>
                    <Badge variant="outline" className="bg-white">{count}</Badge>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}