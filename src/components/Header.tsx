import { Menu, Download, Link2, Lock, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ViewType } from '@/types';

interface Props {
  onNavigate: (view: ViewType) => void;
  currentView: ViewType;
  onToggleSidebar: () => void;
  onExport: () => void;
  isClientMode?: boolean;
  isAdminMode?: boolean;
  onGenerateClientLink?: () => void;
  onSetClientPassword?: () => void;
  onLogout?: () => void;
}

export function Header({
  onToggleSidebar,
  onExport,
  isClientMode,
  isAdminMode,
  onGenerateClientLink,
  onSetClientPassword,
  onLogout,
}: Props) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b shadow-sm h-14">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onToggleSidebar}>
            <Menu className="h-5 w-5" />
          </Button>
          <img src="/logo-bm-vagas.png" alt="BM Vagas" className="h-9 w-auto object-contain" />
          <div className="hidden sm:block h-6 w-px bg-slate-200" />
          <span className="hidden sm:inline text-sm font-semibold text-slate-500 tracking-wide uppercase">
            Market Mapping
          </span>
          {isClientMode && (
            <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full uppercase tracking-wide">
              Client View
            </span>
          )}
          {isAdminMode && (
            <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded-full uppercase tracking-wide">
              Admin
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isClientMode ? (
            <Button variant="outline" size="sm" onClick={onLogout} className="text-xs text-red-500 border-red-200 hover:bg-red-50">
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              Sair
            </Button>
          ) : isAdminMode ? (
            <>
              <Button variant="outline" size="sm" onClick={onGenerateClientLink} className="text-xs" title="Generate client link">
                <Link2 className="h-3.5 w-3.5 mr-1.5" />
                Client Link
              </Button>
              <Button variant="outline" size="sm" onClick={onSetClientPassword} className="text-xs" title="Set client password">
                <Lock className="h-3.5 w-3.5 mr-1.5" />
                Password
              </Button>
              <Button variant="outline" size="sm" onClick={onExport} className="text-xs">
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={onLogout} className="text-xs text-red-500 border-red-200 hover:bg-red-50">
                <LogOut className="h-3.5 w-3.5 mr-1.5" />
                Sair
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
