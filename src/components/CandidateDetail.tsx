import { ArrowLeft, Linkedin, Mail, Phone, MapPin, Briefcase, GraduationCap, Languages, Calendar, FileText, Accessibility, Stethoscope, Building2, ClipboardList, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AFFINITY_LABELS, AFFINITY_COLORS, type Candidate } from '@/types';

interface Props {
  candidate: Candidate;
  onBack: () => void;
}

function Row({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm text-slate-800 break-words">{value}</p>
      </div>
    </div>
  );
}

export function CandidateDetail({ candidate, onBack }: Props) {
  const initials = (candidate.name || '?')
    .split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={onBack}>
        <ArrowLeft className="h-4 w-4 mr-1" />
        Voltar
      </Button>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center text-red-700 font-extrabold text-2xl flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold text-slate-900">{candidate.name || 'Sem nome'}</h2>
              <p className="text-slate-600">
                {candidate.currentRole}{candidate.currentCompany && ` · ${candidate.currentCompany}`}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {candidate.affinityGroups.map((g) => {
                  const c = AFFINITY_COLORS[g];
                  return (
                    <Badge key={g} className={`${c.bg} ${c.text} border ${c.border}`}>
                      {AFFINITY_LABELS[g]}
                    </Badge>
                  );
                })}
              </div>
              <div className="flex items-center gap-3 mt-3 flex-wrap">
                {candidate.linkedin && (
                  <a href={candidate.linkedin} target="_blank" rel="noopener noreferrer"
                     className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}
                {candidate.email && (
                  <a href={`mailto:${candidate.email}`} className="text-sm text-slate-600 hover:underline flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {candidate.email}
                  </a>
                )}
                {candidate.phone && (
                  <span className="text-sm text-slate-600 flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {candidate.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4 text-slate-500" />
              Pessoal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Row icon={User} label="Gênero" value={candidate.gender} />
            <Separator />
            <Row icon={MapPin} label="Localização" value={[candidate.city, candidate.state].filter(Boolean).join(' / ')} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-slate-500" />
              Profissional
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Row icon={Briefcase} label="Cargo atual" value={candidate.currentRole} />
            <Separator />
            <Row icon={Building2} label="Empresa atual" value={candidate.currentCompany} />
            <Separator />
            <Row icon={ClipboardList} label="Experiência total" value={candidate.totalExperience} />
            <Separator />
            <Row icon={ClipboardList} label="Experiência relevante" value={candidate.relevantExperience} />
            <Separator />
            <Row icon={Briefcase} label="Área de interesse" value={candidate.areaOfInterest} />
            <Separator />
            <Row icon={Briefcase} label="Pretensão salarial" value={candidate.salaryExpectation} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-slate-500" />
              Formação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Row icon={GraduationCap} label="Escolaridade" value={candidate.educationLevel} />
            <Separator />
            <Row icon={Building2} label="Instituição" value={candidate.institution} />
            <Separator />
            <Row icon={Languages} label="Inglês" value={candidate.englishLevel} />
            <Separator />
            <Row icon={FileText} label="Currículo" value={candidate.resumeFile} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Accessibility className="h-4 w-4 text-slate-500" />
              DEI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Row icon={Accessibility} label="Especificação de deficiência" value={candidate.disabilitySpec} />
            <Separator />
            <Row icon={Stethoscope} label="CID" value={candidate.cidCode} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-500" />
              Recrutamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
              <div>
                <Row icon={Briefcase} label="Cargo aplicado (J&J)" value={candidate.appliedRole} />
                <Separator />
                <Row icon={User} label="Recrutador" value={candidate.recruiter} />
              </div>
              <div>
                <Row icon={ClipboardList} label="Fonte" value={candidate.source} />
                <Separator />
                <Row icon={Calendar} label="Data de inclusão" value={candidate.incorporationDate} />
                <Separator />
                <Row icon={ClipboardList} label="Fase do pipeline" value={candidate.pipelinePhase} />
              </div>
            </div>
            {candidate.notes && (
              <>
                <Separator className="my-2" />
                <div className="py-2">
                  <p className="text-xs text-slate-400 mb-1">Observações</p>
                  <p className="text-sm text-slate-800 whitespace-pre-wrap">{candidate.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}