import { Users, Globe, TrendingUp, Brain, Sparkles, MapPin, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DashboardStats } from '@/types';

interface Props {
  stats: DashboardStats;
  onNavigate: (view: 'candidates' | 'companies', params?: any) => void;
  onFilterByPosition: (pos: string) => void;
}

export function DashboardOverview({ stats, onNavigate, onFilterByPosition }: Props) {
  const posStyles: Record<string, { gradient: string; iconColor: string; border: string }> = {
    'BP Manager SP': { gradient: 'from-blue-500 to-blue-600', iconColor: 'text-blue-500', border: 'border-blue-200' },
    'Senior Manager SP': { gradient: 'from-emerald-500 to-emerald-600', iconColor: 'text-emerald-500', border: 'border-emerald-200' },
    'Senior Manager Mexico': { gradient: 'from-purple-500 to-purple-600', iconColor: 'text-purple-500', border: 'border-purple-200' },
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Market Mapping Dashboard
        </h1>
        <p className="text-slate-500 mt-1">
          Johnson & Johnson LATAM &mdash; {stats.totalCandidates} professionals across 3 positions
        </p>
      </div>

      {/* Position Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.positionStats.map((pos, i) => (
          <Card 
            key={pos.position} 
            className={`card-hover cursor-pointer border-2 animate-fade-in stagger-${i+1}`}
            onClick={() => onFilterByPosition(pos.position)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className={`text-base font-bold ${posStyles[pos.position]?.iconColor || 'text-slate-600'}`}>
                  {pos.position}
                </CardTitle>
                <Sparkles className={`h-4 w-4 ${posStyles[pos.position]?.iconColor || 'text-slate-400'}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-3xl font-extrabold">{pos.totalCandidates}</span>
                <span className="text-sm text-slate-400">professionals</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-400">Avg Pharma Exp.</p>
                  <p className="font-bold text-slate-700">{pos.avgPharmaYears} yrs</p>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-400">AI / ML</p>
                  <p className="font-bold text-indigo-600">{pos.aiMlCount} ({pos.totalCandidates > 0 ? Math.round(pos.aiMlCount/pos.totalCandidates*100) : 0}%)</p>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-400">Analytics</p>
                  <p className="font-bold text-blue-600">{pos.advancedAnalyticsCount} ({pos.totalCandidates > 0 ? Math.round(pos.advancedAnalyticsCount/pos.totalCandidates*100) : 0}%)</p>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-400">LATAM</p>
                  <p className="font-bold text-purple-600">{pos.latamExperienceCount}</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-dashed">
                <p className="text-xs text-slate-400 mb-1">Top Countries</p>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(pos.byCountry).slice(0, 3).map(([country, count]) => (
                    <Badge key={country} variant="secondary" className="text-xs bg-slate-100">
                      {country} ({count})
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Overall KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Professionals', value: stats.totalCandidates, icon: Users, color: 'kpi-blue', text: 'text-white' },
          { label: 'Avg Pharma Experience', value: `${stats.avgPharmaYears} yrs`, icon: TrendingUp, color: 'kpi-emerald', text: 'text-white' },
          { label: 'Fluent English', value: stats.englishFluentCount, icon: Globe, color: 'kpi-purple', text: 'text-white' },
          { label: 'Fluent Spanish', value: stats.spanishFluentCount, icon: MapPin, color: 'kpi-amber', text: 'text-white' },
        ].map((kpi, i) => (
          <Card key={kpi.label} className={`${kpi.color} border-0 animate-fade-in stagger-${i+1}`}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-xs opacity-80 ${kpi.text}`}>{kpi.label}</p>
                  <p className={`text-2xl font-extrabold mt-1 ${kpi.text}`}>{kpi.value}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center ${kpi.text}`}>
                  <kpi.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Skills + Companies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="card-hover cursor-pointer animate-fade-in stagger-4" onClick={() => onNavigate('candidates')}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Brain className="h-5 w-5 text-indigo-500" />
              Key Capabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'AI / ML', value: stats.aiMlCount, color: 'text-indigo-600 bg-indigo-50' },
                { label: 'Advanced Analytics', value: stats.advancedAnalyticsCount, color: 'text-blue-600 bg-blue-50' },
                { label: 'High Cost Markets', value: stats.highCostMarketsCount, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'LATAM Experience', value: stats.latamExperienceCount, color: 'text-purple-600 bg-purple-50' },
              ].map((cap) => (
                <div key={cap.label} className={`p-3 rounded-xl text-center ${cap.color}`}>
                  <p className="text-2xl font-bold">{cap.value}</p>
                  <p className="text-xs opacity-70">{cap.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover cursor-pointer animate-fade-in stagger-5" onClick={() => onNavigate('companies')}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              Top Companies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.byCurrentCompany.slice(0, 6).map((company, i) => (
                <div key={company.name} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-xs font-bold text-blue-600">
                      {i + 1}
                    </span>
                    <span className="font-medium text-sm">{company.name}</span>
                  </div>
                  <Badge variant="outline" className="bg-white">{company.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
