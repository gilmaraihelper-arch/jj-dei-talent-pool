import { LayoutDashboard, Users, Building2, BarChart3 } from 'lucide-react';
import type { ViewType, DashboardStats } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  collapsed: boolean;
  stats: DashboardStats;
  isClientMode?: boolean;
}

export function Sidebar({ currentView, onNavigate, collapsed, stats }: Props) {
  const navItems = [
    { id: 'dashboard' as ViewType, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'candidates' as ViewType, label: 'Candidates', icon: Users, badge: stats.totalCandidates },
    { id: 'companies' as ViewType, label: 'Companies', icon: Building2, badge: stats.byCurrentCompany.length },
    { id: 'analytics' as ViewType, label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className={cn(
      "fixed top-14 left-0 bottom-0 bg-white border-r z-40 transition-all duration-300 overflow-y-auto",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="p-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
              (currentView === item.id || (item.id === 'companies' && currentView === 'companyDetail'))
                ? "sidebar-active"
                : "hover:bg-slate-100 text-slate-600"
            )}
          >
            <item.icon className={cn("h-5 w-5 flex-shrink-0", currentView === item.id ? "text-white" : "text-slate-500")} />
            {!collapsed && (
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span className="font-medium text-sm truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center",
                    currentView === item.id ? "bg-white/25 text-white" : "bg-slate-200 text-slate-600"
                  )}>
                    {item.badge}
                  </span>
                )}
              </div>
            )}
          </button>
        ))}
      </div>

      {!collapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700 text-sm">Johnson & Johnson</p>
            <p className="text-slate-500">Market Mapping - LATAM</p>
            <div className="flex gap-3 pt-1">
              <span className="text-blue-600 font-medium">{stats.positionStats[0]?.totalCandidates || 0} BP</span>
              <span className="text-emerald-600 font-medium">{stats.positionStats[1]?.totalCandidates || 0} Sr.SP</span>
              <span className="text-purple-600 font-medium">{stats.positionStats[2]?.totalCandidates || 0} Sr.MX</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
