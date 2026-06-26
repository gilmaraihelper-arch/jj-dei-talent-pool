import { Users, Briefcase } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AFFINITY_LABELS, AFFINITY_COLORS, type Candidate } from '@/types';

interface Props {
  recruiter: string;
  candidates: Candidate[];
  onBack: () => void;
  onSelectCandidate: (id: string) => void;
}

export function RecruiterDetail({ recruiter, candidates, onBack, onSelectCandidate }: Props) {
  const counts: Record<string, number> = {};
  for (const c of candidates) {
    for (const g of c.affinityGroups) {
      counts[g] = (counts[g] || 0) + 1;
    }
  }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-sm text-red-600 hover:underline">← Voltar para recrutadores</button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-red-600" />
            {recruiter}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 flex-wrap">
            <div>
              <p className="text-xs text-slate-400">Total de candidatos</p>
              <p className="text-3xl font-extrabold text-slate-900">{candidates.length}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(counts).map(([g, n]) => {
                const c = AFFINITY_COLORS[g as keyof typeof AFFINITY_COLORS];
                if (!c) return null;
                return (
                  <Badge key={g} className={`${c.bg} ${c.text} border ${c.border}`}>
                    {AFFINITY_LABELS[g as keyof typeof AFFINITY_LABELS]}: {n}
                  </Badge>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
        {candidates.map((c) => (
          <Card key={c.id} className="card-hover cursor-pointer border hover:border-red-300"
                onClick={() => onSelectCandidate(c.id)}>
            <CardContent className="pt-4 pb-3">
              <h3 className="font-bold text-sm text-slate-900">{c.name}</h3>
              <p className="text-xs text-slate-600 mt-0.5">{c.currentRole}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {c.affinityGroups.slice(0, 3).map((g) => {
                  const colors = AFFINITY_COLORS[g];
                  return (
                    <Badge key={g} className={`${colors.bg} ${colors.text} border ${colors.border} text-xs`}>
                      {AFFINITY_LABELS[g]}
                    </Badge>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <Briefcase className="h-3 w-3" />
                {c.appliedRole || '—'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}