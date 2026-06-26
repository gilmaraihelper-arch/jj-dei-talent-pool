import { LogOut, RefreshCw, Download, Clock, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Props {
  onLogout: () => void;
  onRefresh: () => void;
  onExport: () => void;
  isAdmin: boolean;
  lastUpdated: number | null;
  loading: boolean;
}

export function Header({ onLogout, onRefresh, onExport, isAdmin, lastUpdated, loading }: Props) {
  const ts = lastUpdated ? new Date(lastUpdated).toLocaleTimeString('pt-BR') : '—';
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
            J&amp;J
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">J&amp;J DEI Talent Pool</h1>
            <p className="text-xs text-slate-500">Johnson &amp; Johnson · Diversity & Inclusion</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isAdmin ? 'default' : 'secondary'} className={isAdmin ? 'bg-red-600' : ''}>
            {isAdmin ? <Eye className="h-3 w-3 mr-1" /> : <EyeOff className="h-3 w-3 mr-1" />}
            {isAdmin ? 'Admin' : 'Cliente'}
          </Badge>

          <div className="hidden md:flex items-center gap-1 text-xs text-slate-500 px-2">
            <Clock className="h-3 w-3" />
            <span>Atualizado: {ts}</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
            title="Atualizar planilha"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>

          <Button variant="outline" size="sm" onClick={onExport} title="Exportar CSV">
            <Download className="h-4 w-4 mr-1" />
            CSV
          </Button>

          <Button variant="outline" size="sm" onClick={onLogout} title="Sair">
            <LogOut className="h-4 w-4 mr-1" />
            Sair
          </Button>
        </div>
      </div>
    </header>
  );
}