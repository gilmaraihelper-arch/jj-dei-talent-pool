import { useState } from 'react';
import {
  Search, Building2, Users, MapPin, TrendingUp, Brain, BarChart3,
  ArrowRight, MessageSquare, Sparkles, Globe
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Candidate, CompanyComment } from '@/types';

interface Props {
  candidates: Candidate[];
  companyComments: CompanyComment[];
  onUpdateComment?: (companyName: string, comment: string) => void;
  getComment: (companyName: string) => string;
  onSelectCompany: (company: string) => void;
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

export function CompaniesView({ candidates, getComment, onSelectCompany }: Props) {
  const [searchTerm, setSearchTerm] = useState('');

  const companiesMap = new Map<string, Candidate[]>();
  candidates.forEach((c) => {
    if (c.current_company) {
      const list = companiesMap.get(c.current_company) || [];
      list.push(c);
      companiesMap.set(c.current_company, list);
    }
  });

  const filteredCompanies = Array.from(companiesMap.entries())
    .filter(([name]) => name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b[1].length - a[1].length);

  const positionColors: Record<string, string> = {
    'BP Manager SP': 'bg-blue-100 text-blue-700',
    'Senior Manager SP': 'bg-emerald-100 text-emerald-700',
    'Senior Manager Mexico': 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
        <p className="text-muted-foreground text-sm">
          {filteredCompanies.length} companies mapped with {candidates.length} professionals
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search companies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCompanies.map(([companyName, companyCandidates], index) => {
          const hasComment = !!getComment(companyName);
          const pharmaYears = companyCandidates
            .map((c) => parsePharmaYears(c.pharma_industry_years))
            .filter((y) => y > 0);
          const avgPharma = pharmaYears.length > 0
            ? (pharmaYears.reduce((a, b) => a + b, 0) / pharmaYears.length).toFixed(1)
            : 'N/A';
          const countries = [...new Set(companyCandidates.map((c) => c.country).filter(Boolean))];
          const aiCount = companyCandidates.filter((c) => c.ai_ml_experience && c.ai_ml_experience !== 'Não').length;
          const analyticsCount = companyCandidates.filter((c) => c.advanced_analytics && c.advanced_analytics !== 'Não').length;
          const englishFluent = companyCandidates.filter((c) =>
            c.english_level && (c.english_level.includes('C1') || c.english_level.includes('C2'))
          ).length;
          const topPositions = [...new Set(companyCandidates.map((c) => c.position_target))];

          return (
            <Card
              key={companyName}
              className="card-hover cursor-pointer animate-fade-in group overflow-hidden"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => onSelectCompany(companyName)}
            >
              <CardContent className="p-0">
                {/* Top section with gradient */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                        <Building2 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg group-hover:text-blue-600 transition-colors">
                          {companyName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            <Users className="h-2.5 w-2.5 mr-1" />
                            {companyCandidates.length}
                          </Badge>
                          {countries.map((c) => (
                            <Badge key={c} variant="outline" className="text-xs bg-slate-50">
                              <MapPin className="h-2.5 w-2.5 mr-1" />
                              {c}
                            </Badge>
                          ))}
                          {hasComment && (
                            <Badge className="text-xs bg-blue-50 text-blue-600 border-blue-200">
                              <MessageSquare className="h-2.5 w-2.5 mr-1" />
                              Notes
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                  </div>

                  {/* Quick stats */}
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    <div className="p-2 bg-slate-50 rounded-lg text-center">
                      <TrendingUp className="h-3.5 w-3.5 mx-auto mb-1 text-emerald-500" />
                      <p className="text-sm font-bold">{avgPharma}</p>
                      <p className="text-[9px] text-slate-400">Pharma Yrs</p>
                    </div>
                    <div className="p-2 bg-indigo-50 rounded-lg text-center">
                      <Brain className="h-3.5 w-3.5 mx-auto mb-1 text-indigo-500" />
                      <p className="text-sm font-bold">{aiCount}</p>
                      <p className="text-[9px] text-slate-400">AI/ML</p>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg text-center">
                      <BarChart3 className="h-3.5 w-3.5 mx-auto mb-1 text-blue-500" />
                      <p className="text-sm font-bold">{analyticsCount}</p>
                      <p className="text-[9px] text-slate-400">Analytics</p>
                    </div>
                    <div className="p-2 bg-purple-50 rounded-lg text-center">
                      <Globe className="h-3.5 w-3.5 mx-auto mb-1 text-purple-500" />
                      <p className="text-sm font-bold">{englishFluent}</p>
                      <p className="text-[9px] text-slate-400">EN Fluent</p>
                    </div>
                  </div>

                  {/* Positions */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {topPositions.map((pos) => (
                      <Badge key={pos} className={`text-xs ${positionColors[pos] || 'bg-slate-100'}`}>
                        {pos}: {companyCandidates.filter((c) => c.position_target === pos).length}
                      </Badge>
                    ))}
                  </div>

                  {/* Mini people list */}
                  <div className="flex flex-wrap gap-1.5">
                    {companyCandidates.slice(0, 6).map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 rounded-md text-[11px] text-slate-600"
                      >
                        <Sparkles className="h-2.5 w-2.5 text-slate-400" />
                        {c.professional_name.split(' ').slice(0, 2).join(' ')}
                      </span>
                    ))}
                    {companyCandidates.length > 6 && (
                      <span className="inline-flex items-center px-2 py-1 bg-slate-100 rounded-md text-[11px] text-slate-500">
                        +{companyCandidates.length - 6} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom bar */}
                <div className="px-5 py-3 bg-gradient-to-r from-slate-50 to-blue-50/30 border-t flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Click to view full details
                  </span>
                  <ArrowRight className="h-4 w-4 text-blue-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredCompanies.length === 0 && (
        <div className="text-center py-16">
          <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-medium mb-2">No companies found</h3>
          <p className="text-muted-foreground">Try adjusting your search</p>
        </div>
      )}
    </div>
  );
}
