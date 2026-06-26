import { useState, useCallback } from 'react';
import { Toaster, toast } from 'sonner';
import { useData } from '@/hooks/useData';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ClientLogin } from '@/components/ClientLogin';
import { DashboardOverview } from '@/components/DashboardOverview';
import { CandidateList } from '@/components/CandidateList';
import { CandidateDetail } from '@/components/CandidateDetail';
import { RecruitersView } from '@/components/RecruitersView';
import { RecruiterDetail } from '@/components/RecruiterDetail';
import { AnalyticsView } from '@/components/AnalyticsView';
import type { ViewType, AffinityGroup } from '@/types';

const DEFAULT_ADMIN_PASSWORD='admin-deitalent-2026';
const DEFAULT_CLIENT_PASSWORD='cliente-deitalent-2026';
const ADMIN_KEY = 'jjdei_admin_password';
const CLIENT_KEY = 'jjdei_client_password';

function getAdminPassword(): string {
  return (import.meta.env.VITE_ADMIN_PASSWORD as string) ||
    (typeof localStorage !== 'undefined' && localStorage.getItem(ADMIN_KEY)) ||
    DEFAULT_ADMIN_PASSWORD;
}
function getClientPassword(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem(CLIENT_KEY)) ||
    DEFAULT_CLIENT_PASSWORD;
}

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedRecruiter, setSelectedRecruiter] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const {
    candidates,
    filteredCandidates,
    filters,
    stats,
    loading,
    error,
    lastUpdated,
    uniqueRecruiters,
    uniqueSources,
    uniqueAppliedRoles,
    uniqueStates,
    uniqueEnglishLevels,
    updateFilters,
    resetFilters,
    refresh,
    exportToCSV,
  } = useData();

  const handleNavigate = useCallback((view: ViewType) => {
    setCurrentView(view);
    setSelectedCandidateId(null);
    setSelectedRecruiter(null);
  }, []);

  const handleLogin = useCallback((password: string): boolean => {
    if (password === getAdminPassword()) {
      setIsAdmin(true);
      setAuthenticated(true);
      toast.success('Bem-vindo, Admin');
      return true;
    }
    if (password === getClientPassword()) {
      setIsAdmin(false);
      setAuthenticated(true);
      toast.success('Bem-vindo, Cliente');
      return true;
    }
    return false;
  }, []);

  const handleExport = useCallback(() => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jj-dei-talent-pool-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportado');
  }, [exportToCSV]);

  const handleFilterByAffinity = useCallback((group: AffinityGroup | 'All') => {
    updateFilters({ affinityGroup: group });
    setCurrentView('candidates');
  }, [updateFilters]);

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId) || null;
  const recruiterCandidates = selectedRecruiter
    ? candidates.filter((c) => c.recruiter === selectedRecruiter)
    : [];

  if (!authenticated) {
    return (
      <>
        <ClientLogin onLogin={handleLogin} loading={loading} error={error} />
        <Toaster position="top-right" richColors />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <Toaster position="top-right" richColors />
      <Header
        onLogout={() => { setAuthenticated(false); setIsAdmin(false); }}
        onRefresh={refresh}
        onExport={handleExport}
        isAdmin={isAdmin}
        lastUpdated={lastUpdated}
        loading={loading}
      />

      <div className="flex pt-14">
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          stats={{ totalCandidates: stats.totalCandidates, byRecruiter: stats.byRecruiter }}
        />

        <main
          className="flex-1 min-h-screen p-4 lg:p-6 overflow-x-hidden transition-all duration-300 md:ml-64"
        >
          <div className="max-w-[1400px] mx-auto">
            {loading && candidates.length === 0 ? (
              <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600" />
              </div>
            ) : (
              <>
                {currentView === 'dashboard' && (
                  <DashboardOverview
                    stats={stats}
                    onFilterByAffinity={handleFilterByAffinity}
                    onNavigateCandidates={() => setCurrentView('candidates')}
                  />
                )}
                {currentView === 'candidates' && (
                  <CandidateList
                    candidates={filteredCandidates}
                    filters={filters}
                    stats={stats}
                    uniqueRecruiters={uniqueRecruiters}
                    uniqueSources={uniqueSources}
                    uniqueAppliedRoles={uniqueAppliedRoles}
                    uniqueStates={uniqueStates}
                    uniqueEnglishLevels={uniqueEnglishLevels}
                    onFilterChange={updateFilters}
                    onResetFilters={resetFilters}
                    onSelectCandidate={(id) => {
                      setSelectedCandidateId(id);
                      setCurrentView('detail');
                    }}
                  />
                )}
                {currentView === 'detail' && selectedCandidate && (
                  <CandidateDetail
                    candidate={selectedCandidate}
                    onBack={() => setCurrentView('candidates')}
                  />
                )}
                {currentView === 'recruiters' && (
                  <RecruitersView
                    candidates={candidates}
                    onSelectRecruiter={(name) => {
                      setSelectedRecruiter(name);
                      setCurrentView('recruiterDetail');
                    }}
                  />
                )}
                {currentView === 'recruiterDetail' && selectedRecruiter && (
                  <RecruiterDetail
                    recruiter={selectedRecruiter}
                    candidates={recruiterCandidates}
                    onBack={() => { setSelectedRecruiter(null); setCurrentView('recruiters'); }}
                    onSelectCandidate={(id) => {
                      setSelectedCandidateId(id);
                      setCurrentView('detail');
                    }}
                  />
                )}
                {currentView === 'analytics' && <AnalyticsView stats={stats} />}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;