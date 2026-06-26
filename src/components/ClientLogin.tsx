import { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
  onLogin: (password: string) => boolean;
  loading?: boolean;
  error?: string | null;
}

export function ClientLogin({ onLogin, loading = false, error }: Props) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    const ok = onLogin(password);
    if (!ok) setLocalError('Senha incorreta');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-white to-rose-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg mb-3">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">J&amp;J DEI Talent Pool</h1>
          <p className="text-sm text-slate-500 mt-1">Acesso restrito · Johnson &amp; Johnson LATAM</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Senha de acesso</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a senha"
                  className="pl-9 pr-10"
                  autoFocus
                />
                <button type="button" onClick={() => setShow(!show)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {(localError || error) && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {localError || error}
              </div>
            )}

            <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={loading || !password}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Verificando…</> : 'Entrar'}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            <p>Conta admin: acesso completo</p>
            <p>Conta cliente: acesso somente leitura</p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-4">
          © {new Date().getFullYear()} Johnson &amp; Johnson · DEI Talent Pool
        </p>
      </div>
    </div>
  );
}