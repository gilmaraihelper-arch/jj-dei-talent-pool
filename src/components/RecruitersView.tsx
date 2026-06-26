import { Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Candidate } from '@/types';

interface Props {
  candidates: Candidate[];
  onSelectRecruiter: (name: string) => void;
}

export function RecruitersView({ candidates, onSelectRecruiter }: Props) {
  const grouped: Record<string, Candidate[]> = {};
  for (const c of candidates) {
    const key = c.recruiter || 'Sem recrutador';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(c);
  }
  const recruiters = Object.entries(grouped).sort((a, b) => b[1].length - a[1].length);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Recrutadores</h1>
        <p className="text-sm text-slate-500">{recruiters.length} recrutadores · {candidates.length} candidatos no total</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {recruiters.map(([name, list], i) => {
          const counts: Record<string, number> = {};
          for (const c of list) {
            for (const g of c.affinityGroups) counts[g] = (counts[g] || 0) + 1;
          }
          return (
            <Card
              key={name}
              className={`card-hover cursor-pointer border-2 hover:border-red-300 animate-fade-in stagger-${Math.min(i + 1, 5)}`}
              onClick={() => onSelectRecruiter(name)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Users className="h-4 w-4 text-red-500" />
                    {name}
                  </CardTitle>
                  <Badge className="bg-red-600 text-white">{list.length}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(counts).slice(0, 4).map(([g, n]) => (
                    <Badge key={g} variant="secondary" className="text-xs">
                      {g}: {n}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}