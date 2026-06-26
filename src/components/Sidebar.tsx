import { LayoutDashboard, Users, UserCircle2, BarChart3 } from 'lucide-react';
import type { ViewType } from '@/types';

interface Props {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  stats: { totalCandidates: number; byRecruiter: Record<string, number> };
}

export function Sidebar({ currentView, onNavigate, stats }: Props) {
  const recruiterCount = Object.keys(stats.byRecruiter).length;
  const items: { view: ViewType; label: string; icon: any; count?: number }[] = [
    { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { view: 'candidates', label: 'Candidatos', icon: Users, count: stats.totalCandidates },
    { view: 'recruiters', label: 'Recrutadores', icon: UserCircle2, count: recruiterCount },
    { view: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-64 bg-white border-r border-slate-200 z-40 hidden md:flex flex-col">
      <nav className="flex-1 p-3 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.view ||
            (item.view === 'recruiters' && currentView === 'recruiterDetail');
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'text-slate-700 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.count !== undefined && item.count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-red-200 text-red-800' : 'bg-slate-100 text-slate-600'}`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-200 text-xs text-slate-500">
        <p className="font-bold text-slate-700">J&amp;J DEI Talent Pool</p>
        <p>Market Mapping · LATAM</p>
        <p className="mt-1">{stats.totalCandidates} candidatos · {recruiterCount} recrutadores</p>
      </div>
    </aside>
  );
}