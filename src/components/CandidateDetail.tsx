import {
  ArrowLeft, Pencil, Trash2, ExternalLink, MapPin, Building2, GraduationCap,
  Globe, Languages, Brain, Sparkles, StickyNote, FileText, FileBadge,
  FileCheck, FileQuestion, FileDown, Paperclip
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import type { Candidate } from '@/types';

interface Props {
  candidate: Candidate;
  onBack: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

function getCurrencySymbol(country: string): string {
  if (country === 'México') return 'MX$';
  if (country === 'Brasil') return 'R$';
  return 'R$';
}

export function CandidateDetail({ candidate, onBack, onEdit, onDelete }: Props) {
  const positionColors: Record<string, string> = {
    'BP Manager SP': 'bg-blue-100 text-blue-700',
    'Senior Manager SP': 'bg-emerald-100 text-emerald-700',
    'Senior Manager Mexico': 'bg-purple-100 text-purple-700',
    'Shortlist Manager': 'bg-amber-100 text-amber-700',
  };

  const currency = getCurrencySymbol(candidate.country);

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const renderField = (label: string, value: string | number | undefined, icon?: React.ReactNode, prefix?: string) => {
    if (!value || value === 'None' || value === '') return null;
    return (
      <div className="flex items-start gap-2 py-1.5">
        {icon && <span className="mt-0.5 text-muted-foreground">{icon}</span>}
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-sm font-medium break-words">{prefix ? `${prefix} ${value}` : value}</p>
        </div>
      </div>
    );
  };

  const booleanBadge = (label: string, value: string | undefined) => {
    if (!value || value === 'None' || value === '') return null;
    return (
      <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200">
        {label}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Badge className={positionColors[candidate.position_target] || 'bg-slate-100'}>
              {candidate.position_target}
            </Badge>
            <span className="text-xs text-muted-foreground">{candidate.country}</span>
          </div>
        </div>
        {onEdit && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil className="h-4 w-4 mr-1" />
              Edit
            </Button>
            {onDelete && (
              <Button variant="destructive" size="sm" onClick={onDelete}>
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xl">
                {getInitials(candidate.professional_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold">{candidate.professional_name}</h1>
              <p className="text-muted-foreground">{candidate.current_title}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {candidate.linkedin && (
                  <a href={candidate.linkedin} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
                    onClick={(e) => e.stopPropagation()}>
                    <ExternalLink className="h-3 w-3" />
                    LinkedIn
                  </a>
                )}
                {candidate.current_city && (
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {candidate.current_city}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Building2 className="h-5 w-5 text-blue-500" />Professional Background</CardTitle></CardHeader>
          <CardContent className="space-y-1 pt-0">
            {renderField('Current Company', candidate.current_company)}
            {renderField('Other Relevant Companies', candidate.other_relevant_companies)}
            {renderField('Current Title', candidate.current_title)}
            {renderField('Time in Current Role', candidate.time_in_current_role)}
            {renderField('Total Experience', candidate.total_experience)}
            {renderField('Real Seniority', candidate.real_seniority)}
            {renderField('Pharma Industry (Years)', candidate.pharma_industry_years)}
            {renderField('Availability', candidate.availability_start)}
            {renderField('Work Model', candidate.work_model_accepted)}
            {renderField('Willing to Relocate', candidate.willing_to_relocate)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GraduationCap className="h-5 w-5 text-emerald-500" />Education & Languages</CardTitle></CardHeader>
          <CardContent className="space-y-1 pt-0">
            {renderField('Undergraduate', candidate.undergraduate_degree)}
            {renderField('Postgraduate', candidate.postgraduate)}
            {renderField('Institution', candidate.education_institution)}
            {renderField('Graduation Year', candidate.graduation_year)}
            <Separator className="my-2" />
            {renderField('English', candidate.english_level, <Languages className="h-3 w-3" />)}
            {renderField('Portuguese', candidate.portuguese_level)}
            {renderField('Spanish', candidate.spanish_level)}
            {renderField('Language Usage', candidate.language_professional_usage)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Sparkles className="h-5 w-5 text-purple-500" />Domain Experience</CardTitle></CardHeader>
          <CardContent className="space-y-1 pt-0">
            {renderField('Therapeutic Area', candidate.therapeutic_area)}
            {renderField('Diseases / Pathologies', candidate.diseases_pathologies)}
            {renderField('High Cost Markets', candidate.high_cost_markets)}
            {renderField('Regional Experience', candidate.regional_experience)}
            {renderField('LATAM Countries', candidate.latam_countries)}
            {renderField('Senior Stakeholder Exp.', candidate.senior_stakeholder_experience)}
            {renderField('Strategic Influence', candidate.strategic_influence_degree)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Brain className="h-5 w-5 text-indigo-500" />Technical Skills</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2 mb-3">
              {booleanBadge('Advanced Analytics', candidate.advanced_analytics)}
              {booleanBadge('AI / ML', candidate.ai_ml_experience)}
              {booleanBadge('Forecasting', candidate.forecasting_experience)}
              {booleanBadge('Data to Strategic Insights', candidate.data_to_strategic_insights)}
              {booleanBadge('High Cost Markets', candidate.high_cost_markets)}
              {booleanBadge('LATAM Experience', candidate.latam_countries)}
            </div>
            {renderField('Advanced Analytics Detail', candidate.advanced_analytics)}
            {renderField('AI / ML Detail', candidate.ai_ml_experience)}
            {renderField('Forecasting', candidate.forecasting_experience)}
            {renderField('Data to Strategic Insights', candidate.data_to_strategic_insights)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Globe className="h-5 w-5 text-amber-500" />Compensation & Benefits</CardTitle></CardHeader>
          <CardContent className="space-y-1 pt-0">
            {renderField('Last Compensation', candidate.last_compensation, undefined, currency)}
            {renderField('Salary Expectation', candidate.salary_expectation, undefined, currency)}
            {renderField('Expected Grade', candidate.expected_grade)}
            {renderField('Bonus / PLR', candidate.bonus_plr_structure)}
            {renderField('Current Benefits', candidate.current_benefits)}
          </CardContent>
        </Card>

        {/* Documents & Attachments */}
        {(candidate.attachments && candidate.attachments.length > 0) && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Paperclip className="h-5 w-5 text-indigo-500" />
                Documents & Attachments ({candidate.attachments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {candidate.attachments.map((att) => {
                  const iconMap: Record<string, typeof FileText> = {
                    cv: FileText,
                    disc: FileBadge,
                    assessment: FileCheck,
                    document: FileDown,
                    other: FileQuestion,
                  };
                  const Icon = iconMap[att.type] || FileQuestion;
                  const typeLabels: Record<string, string> = {
                    cv: 'CV / Resume',
                    disc: 'DISC Assessment',
                    assessment: 'Technical Assessment',
                    document: 'Document',
                    other: 'Other',
                  };
                  const typeColors: Record<string, string> = {
                    cv: 'bg-blue-500',
                    disc: 'bg-purple-500',
                    assessment: 'bg-emerald-500',
                    document: 'bg-amber-500',
                    other: 'bg-slate-500',
                  };
                  const formatSize = (bytes: number) => {
                    if (bytes < 1024) return bytes + ' B';
                    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
                    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
                  };
                  return (
                    <a
                      key={att.id}
                      href={att.dataUrl}
                      download={att.name}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors group"
                    >
                      <div className={`w-10 h-10 rounded-lg ${typeColors[att.type] || 'bg-slate-500'} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-blue-600 transition-colors">{att.name}</p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] bg-white">{typeLabels[att.type] || 'File'}</Badge>
                          <span className="text-[10px] text-slate-400">{formatSize(att.size)}</span>
                        </div>
                      </div>
                      <FileDown className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </a>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><StickyNote className="h-5 w-5 text-rose-500" />Assessment & Notes</CardTitle></CardHeader>
          <CardContent className="space-y-1 pt-0">
            {renderField('Fit & Challenge', candidate.fit_challenge)}
            {renderField('DEI Contribution', candidate.dei_contribution)}
            {renderField('Notes', candidate.notes)}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
