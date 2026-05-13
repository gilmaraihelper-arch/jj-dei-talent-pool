import { useState } from 'react';
import {
  ArrowLeft, Building2, Users, MapPin, TrendingUp, Globe,
  GraduationCap, Brain, Sparkles, MessageSquare, Save, Pencil,
  ExternalLink, Award, BarChart3, Calendar, DollarSign, Briefcase
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { Candidate } from '@/types';

interface Props {
  companyName: string;
  candidates: Candidate[];
  comment: string;
  onUpdateComment?: (companyName: string, comment: string) => void;
  onBack: () => void;
  onSelectCandidate: (candidateId: string) => void;
}

function getCurrencySymbol(country: string): string {
  if (country === 'México') return 'MX$';
  return 'R$';
}

function parsePharmaYears(value: string | number): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const ranges: Record<string, number> = {
    '21 a 22': 21.5, '9 a 10': 9.5, '15 a 16': 15.5, '12 a 13': 12.5,
    '25 a 26': 25.5, '6 a 7': 6.5, '2 a 3': 2.5, '7 a 8': 7.5,
    '10 a 11': 10.5, '14 a 15': 14.5, '20 a 21': 20.5,
    '4 a 5': 4.5, '3 a 4': 3.5, '5 a 6': 5.5, '11 a 12': 11.5,
    '8 a 9': 8.5, '13 a 14': 13.5, '18 a 19': 18.5,
  };
  if (ranges[value]) return ranges[value];
  const m = String(value).match(/(\d+)/);
  return m ? parseInt(m[1]) : 0;
}

export function CompanyDetail({
  companyName,
  candidates,
  comment,
  onUpdateComment,
  onBack,
  onSelectCandidate,
}: Props) {
  const [editingComment, setEditingComment] = useState(false);
  const [commentText, setCommentText] = useState(comment);

  // Stats
  const pharmaYears = candidates
    .map((c) => parsePharmaYears(c.pharma_industry_years))
    .filter((y) => y > 0);
  const avgPharma = pharmaYears.length > 0
    ? (pharmaYears.reduce((a, b) => a + b, 0) / pharmaYears.length).toFixed(1)
    : 'N/A';

  const countries = [...new Set(candidates.map((c) => c.country).filter(Boolean))];
  const aiCount = candidates.filter((c) => c.ai_ml_experience && c.ai_ml_experience !== 'Não').length;
  const analyticsCount = candidates.filter((c) => c.advanced_analytics && c.advanced_analytics !== 'Não').length;
  const forecastingCount = candidates.filter((c) => c.forecasting_experience && c.forecasting_experience !== 'Não').length;
  const englishFluent = candidates.filter((c) =>
    c.english_level && (c.english_level.includes('C1') || c.english_level.includes('C2'))
  ).length;
  const spanishFluent = candidates.filter((c) =>
    c.spanish_level && (c.spanish_level.includes('C1') || c.spanish_level.includes('C2'))
  ).length;

  // By position
  const byPosition: Record<string, Candidate[]> = {};
  candidates.forEach((c) => {
    const pos = c.position_target || 'Other';
    if (!byPosition[pos]) byPosition[pos] = [];
    byPosition[pos].push(c);
  });

  // Get initials
  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const positionColors: Record<string, string> = {
    'BP Manager SP': 'bg-blue-100 text-blue-700 border-blue-200',
    'Senior Manager SP': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Senior Manager Mexico': 'bg-purple-100 text-purple-700 border-purple-200',
  };

  const handleSaveComment = () => {
    onUpdateComment?.(companyName, commentText);
    setEditingComment(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{companyName}</h1>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              {countries.join(', ')}
              <span className="text-slate-300">|</span>
              <Users className="h-3.5 w-3.5" />
              {candidates.length} professionals mapped
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {[
          { label: 'Professionals', value: candidates.length, icon: Users, color: 'from-blue-500 to-blue-600' },
          { label: 'Avg Pharma Yrs', value: avgPharma, icon: TrendingUp, color: 'from-emerald-500 to-emerald-600' },
          { label: 'AI / ML', value: aiCount, icon: Brain, color: 'from-indigo-500 to-indigo-600' },
          { label: 'Analytics', value: analyticsCount, icon: BarChart3, color: 'from-cyan-500 to-cyan-600' },
          { label: 'Forecasting', value: forecastingCount, icon: Calendar, color: 'from-amber-500 to-amber-600' },
          { label: 'Fluent EN', value: englishFluent, icon: Globe, color: 'from-purple-500 to-purple-600' },
        ].map((kpi) => (
          <Card key={kpi.label} className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-slate-400 font-medium">{kpi.label}</p>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${kpi.color} flex items-center justify-center`}>
                  <kpi.icon className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-extrabold">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Professionals by Position */}
        <div className="lg:col-span-2 space-y-4">
          {Object.entries(byPosition).map(([position, posCandidates]) => (
            <Card key={position} className="overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Badge className={positionColors[position] || 'bg-slate-100 text-slate-700'}>
                    {position}
                  </Badge>
                  <span className="text-sm text-slate-400">{posCandidates.length} professionals</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {posCandidates.map((candidate) => (
                    <div
                      key={candidate.id}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors cursor-pointer group"
                      onClick={() => onSelectCandidate(candidate.id)}
                    >
                      <Avatar className="h-10 w-10 flex-shrink-0">
                        <AvatarFallback className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-sm font-bold">
                          {getInitials(candidate.professional_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm group-hover:text-blue-600 transition-colors">
                            {candidate.professional_name}
                          </h4>
                          {candidate.linkedin && (
                            <a
                              href={candidate.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:text-blue-700"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{candidate.current_title}</p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <Badge variant="outline" className="text-[10px] bg-white">
                            <MapPin className="h-2.5 w-2.5 mr-1" />
                            {candidate.current_city}
                          </Badge>
                          {candidate.pharma_industry_years && (
                            <Badge variant="outline" className="text-[10px] bg-white">
                              <Briefcase className="h-2.5 w-2.5 mr-1" />
                              {candidate.pharma_industry_years} yrs pharma
                            </Badge>
                          )}
                          {candidate.english_level && (
                            <Badge variant="outline" className="text-[10px] bg-white">
                              <Globe className="h-2.5 w-2.5 mr-1" />
                              EN: {candidate.english_level}
                            </Badge>
                          )}
                          {candidate.salary_expectation && (
                            <Badge variant="outline" className="text-[10px] bg-white text-emerald-600">
                              <DollarSign className="h-2.5 w-2.5 mr-1" />
                              {getCurrencySymbol(candidate.country)} {candidate.salary_expectation}
                            </Badge>
                          )}
                          {candidate.ai_ml_experience && candidate.ai_ml_experience !== 'Não' && (
                            <Badge className="text-[10px] bg-indigo-50 text-indigo-600 border-indigo-200">AI/ML</Badge>
                          )}
                          {candidate.advanced_analytics && candidate.advanced_analytics !== 'Não' && (
                            <Badge className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">Analytics</Badge>
                          )}
                          {candidate.high_cost_markets && candidate.high_cost_markets !== 'Não' && (
                            <Badge className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-200">High Cost</Badge>
                          )}
                        </div>
                      </div>
                      <Pencil className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Right: Sidebar info */}
        <div className="space-y-4">
          {/* Skills Distribution */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-500" />
                Capabilities Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'Advanced Analytics', count: analyticsCount, total: candidates.length, color: 'bg-blue-500' },
                { label: 'AI / Machine Learning', count: aiCount, total: candidates.length, color: 'bg-indigo-500' },
                { label: 'Forecasting', count: forecastingCount, total: candidates.length, color: 'bg-amber-500' },
                { label: 'High Cost Markets', count: candidates.filter((c) => c.high_cost_markets && c.high_cost_markets !== 'Não').length, total: candidates.length, color: 'bg-emerald-500' },
                { label: 'Fluent English', count: englishFluent, total: candidates.length, color: 'bg-purple-500' },
                { label: 'Fluent Spanish', count: spanishFluent, total: candidates.length, color: 'bg-rose-500' },
              ].map((item) => {
                const pct = item.total > 0 ? Math.round((item.count / item.total) * 100) : 0;
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">{item.label}</span>
                      <span className="font-semibold">{item.count}/{item.total} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Therapeutic Areas */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" />
                Therapeutic Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {[...new Set(candidates.map((c) => c.therapeutic_area).filter(Boolean))].map((ta) => (
                  <Badge key={ta} variant="secondary" className="text-xs bg-slate-100">
                    {ta}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Education Overview */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-emerald-500" />
                Education
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[...new Set(candidates.map((c) => c.undergraduate_degree).filter(Boolean))].map((edu) => (
                <div key={edu} className="text-xs text-slate-600 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                  {edu}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-500" />
                Notes & Comments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {editingComment ? (
                <div className="space-y-2">
                  <Textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={4}
                    placeholder="Add notes about this company... culture, benefits, feedback, interview process..."
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveComment}>
                      <Save className="h-3.5 w-3.5 mr-1" />
                      Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setEditingComment(false); setCommentText(comment); }}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  {comment ? (
                    <div className="bg-blue-50/60 border border-blue-100 rounded-lg p-3 mb-3">
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">{comment}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic mb-3">No notes added yet.</p>
                  )}
                  <Button variant="ghost" size="sm" className="text-blue-600" onClick={() => setEditingComment(true)}>
                    <MessageSquare className="h-3.5 w-3.5 mr-1" />
                    {comment ? 'Edit Notes' : 'Add Notes'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
