import { useState } from 'react';
import { Lock, Eye, EyeOff, LogIn, Shield, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
  onLogin: (password: string) => boolean;
}

export function ClientLogin({ onLogin }: Props) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [loginType, setLoginType] = useState<'client' | 'admin'>('client');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    const success = onLogin(password);
    if (!success) {
      setError(true);
      setTimeout(() => setError(false), 3000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">BM Vagas</h1>
            <p className="text-slate-500 mt-1">Market Mapping Dashboard</p>
            <p className="text-sm text-slate-400 mt-2">Johnson & Johnson - LATAM</p>
          </div>

          {/* Login Type Toggle */}
          <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => { setLoginType('client'); setError(false); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                loginType === 'client'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <User className="h-4 w-4" />
              Cliente
            </button>
            <button
              type="button"
              onClick={() => { setLoginType('admin'); setError(false); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                loginType === 'admin'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Shield className="h-4 w-4" />
              Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                {loginType === 'admin' ? 'Admin Password' : 'Client Password'}
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(false); }}
                  placeholder={loginType === 'admin' ? 'Enter admin password' : 'Enter client password'}
                  className={`pr-10 ${error ? 'border-red-400 ring-1 ring-red-400' : ''}`}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <p className="text-sm text-red-500 mt-1.5">Invalid password. Please try again.</p>
              )}
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <LogIn className="h-4 w-4 mr-2" />
              {loginType === 'admin' ? 'Access as Admin' : 'Access as Client'}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t text-center">
            <p className="text-xs text-slate-400">
              {loginType === 'admin' 
                ? 'Restricted admin access - Authorized personnel only'
                : 'Restricted access - Authorized clients only'
              }
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
