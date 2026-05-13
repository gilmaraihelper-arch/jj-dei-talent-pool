import { useState, useCallback } from 'react';
import { Toaster, toast } from 'sonner';
import { useData } from '@/hooks/useData';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ClientLogin } from '@/components/ClientLogin';
import { DashboardOverview } from '@/components/DashboardOverview';
import { CandidateList } from '@/components/CandidateList';
import { CandidateDetail } from '@/components/CandidateDetail';
import { CandidateForm } from '@/components/CandidateForm';
import { CompaniesView } from '@/components/CompaniesView';
import { CompanyDetail } from '@/components/CompanyDetail';
import { AnalyticsView } from '@/components/AnalyticsView';
import type { Candidate, ViewType } from '@/types';
import './App.css';

const DEFAULT_CLIENT_PASSWORD = 'jjmarket2025';
const CLIENT_PASSWORD_KEY = 'bmvagas_client_password';
const ADMIN_PASSWORD = 'admin-bmvagas-2025'; // Senha especial para admin

function getClientPassword(): string {
  try {
    return localStorage.getItem(CLIENT_PASSWORD_KEY) || DEFAULT_CLIENT_PASSWORD;
  } catch {
    return DEFAULT_CLIENT_PASSWORD;
  }
}

function setClientPassword(pw: string): void {
  try {
    localStorage.setItem(CLIENT_PASSWORD_KEY, pw);
  } catch { /* noop */ }
}

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Auth state
  const [isClientMode, setIsClientMode] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const {
    candidates,
    filteredCandidates,
    filters,
    stats,
    loading,
    uniqueCountries,
    uniqueSeniorities,
    uniqueTherapeuticAreas,
    uniqueEnglishLevels,
    uniqueSpanishLevels,
    uniqueCompanies,
    companyComments,
    updateFilters,
    resetFilters,
    updateCandidate,
    addCandidate,
    deleteCandidate,
    createNew,
    updateCompanyComment,
    getCompanyComment,
    exportToCSV,
  } = useData();

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId) || null;

  const handleNavigate = useCallback((view: ViewType, params?: { candidateId?: string }) => {
    setCurrentView(view);
    if (params?.candidateId) setSelectedCandidateId(params.candidateId);
    setIsCreating(false);
    setIsEditing(false);
  }, []);

  const handleCreateCandidate = useCallback(() => {
    setIsCreating(true);
    setIsEditing(false);
    setSelectedCandidateId(null);
    setCurrentView('create');
  }, []);

  const handleEditCandidate = useCallback((candidateId: string) => {
    setSelectedCandidateId(candidateId);
    setIsCreating(false);
    setIsEditing(true);
    setCurrentView('edit');
  }, []);

  const handleSaveCandidate = useCallback((data: Candidate) => {
    if (isCreating) {
      addCandidate(data);
      toast.success('Candidate added successfully');
    } else if (isEditing && data.id) {
      updateCandidate(data.id, data);
      toast.success('Candidate updated successfully');
    }
    setIsCreating(false);
    setIsEditing(false);
    setCurrentView('candidates');
  }, [isCreating, isEditing, addCandidate, updateCandidate]);

  const handleDeleteCandidate = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      deleteCandidate(id);
      toast.success('Candidate deleted');
      setCurrentView('candidates');
      setSelectedCandidateId(null);
    }
  }, [deleteCandidate]);

  const handleExportCSV = useCallback(() => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `market-mapping-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  }, [exportToCSV]);

  // Unified login handler
  const handleLogin = (password: string): boolean => {
    // Admin login
    if (password === ADMIN_PASSWORD) {
      setIsAdminMode(true);
      setIsClientMode(false);
      setAuthenticated(true);
      return true;
    }
    // Client login
    if (password === getClientPassword()) {
      setIsClientMode(true);
      setIsAdminMode(false);
      setAuthenticated(true);
      return true;
    }
    return false;
  };

  const handleGenerateClientLink = () => {
    const url = window.location.origin + window.location.pathname;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Client link copied to clipboard!\nPassword: ' + getClientPassword());
    }).catch(() => {
      toast.error('Could not copy link. URL: ' + url);
    });
  };

  const handleSetClientPassword = () => {
    const current = getClientPassword();
    const newPw = window.prompt(`Set client access password:\n\nCurrent: ${current}`, current);
    if (newPw && newPw.trim()) {
      setClientPassword(newPw.trim());
      toast.success('Client password updated');
    }
  };

  // Login screen - sempre mostrar primeiro
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
        <ClientLogin onLogin={handleLogin} />
        <Toaster position="top-right" richColors />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <Toaster position="top-right" richColors />
      <Header
        onNavigate={handleNavigate}
        currentView={currentView}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onExport={handleExportCSV}
        isClientMode={isClientMode}
        isAdminMode={isAdminMode}
        onGenerateClientLink={handleGenerateClientLink}
        onSetClientPassword={handleSetClientPassword}
        onLogout={() => {
          setIsClientMode(false);
          setIsAdminMode(false);
          setAuthenticated(false);
          window.history.replaceState({}, '', window.location.pathname);
        }}
      />

      <div className="flex pt-14">
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          collapsed={!sidebarOpen}
          stats={stats}
          isClientMode={isClientMode}
        />

        <main
          className="flex-1 min-h-screen p-4 lg:p-6 overflow-x-hidden transition-all duration-300"
          style={{ marginLeft: sidebarOpen ? '16rem' : '4rem' }}
        >
          <div className="max-w-[1400px] mx-auto">
            {loading ? (
              <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
              </div>
            ) : (
              <>
                {currentView === 'dashboard' && (
                  <DashboardOverview
                    stats={stats}
                    onNavigate={handleNavigate}
                    onFilterByPosition={(pos) => {
                      updateFilters({ position: pos as any });
                      setCurrentView('candidates');
                    }}
                  />
                )}
                {currentView === 'candidates' && (
                  <CandidateList
                    candidates={filteredCandidates}
                    filters={filters}
                    stats={stats}
                    uniqueCountries={uniqueCountries}
                    uniqueSeniorities={uniqueSeniorities}
                    uniqueTherapeuticAreas={uniqueTherapeuticAreas}
                    uniqueEnglishLevels={uniqueEnglishLevels}
                    uniqueSpanishLevels={uniqueSpanishLevels}
                    onFilterChange={updateFilters}
                    onResetFilters={resetFilters}
                    onSelectCandidate={(id) => handleNavigate('detail', { candidateId: id })}
                    onCreateCandidate={isClientMode ? undefined : handleCreateCandidate}
                  />
                )}
                {currentView === 'detail' && selectedCandidate && (
                  <CandidateDetail
                    candidate={selectedCandidate}
                    onBack={() => setCurrentView('candidates')}
                    onEdit={isClientMode ? undefined : () => handleEditCandidate(selectedCandidate.id)}
                    onDelete={isClientMode ? undefined : () => handleDeleteCandidate(selectedCandidate.id)}
                  />
                )}
                {(currentView === 'create' || currentView === 'edit') && !isClientMode && (
                  <CandidateForm
                    candidate={isCreating ? createNew() : selectedCandidate!}
                    isNew={isCreating}
                    onSave={handleSaveCandidate}
                    onCancel={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      setCurrentView(isCreating ? 'candidates' : 'detail');
                    }}
                    uniqueCompanies={uniqueCompanies}
                  />
                )}
                {currentView === 'companies' && (
                  <CompaniesView
                    candidates={candidates}
                    companyComments={companyComments}
                    onUpdateComment={isClientMode ? () => {} : updateCompanyComment}
                    getComment={getCompanyComment}
                    onSelectCompany={(company) => {
                      setSelectedCompany(company);
                      setCurrentView('companyDetail');
                    }}
                  />
                )}
                {currentView === 'companyDetail' && selectedCompany && (
                  <CompanyDetail
                    companyName={selectedCompany}
                    candidates={candidates.filter((c) => c.current_company === selectedCompany)}
                    comment={getCompanyComment(selectedCompany)}
                    onUpdateComment={isClientMode ? () => {} : updateCompanyComment}
                    onBack={() => {
                      setSelectedCompany(null);
                      setCurrentView('companies');
                    }}
                    onSelectCandidate={(id) => handleNavigate('detail', { candidateId: id })}
                  />
                )}
                {currentView === 'analytics' && (
                  <AnalyticsView
                    stats={stats}
                    filters={filters}
                    onFilterChange={updateFilters}
                    onResetFilters={resetFilters}
                    uniqueCountries={uniqueCountries}
                    uniqueSeniorities={uniqueSeniorities}
                    uniqueEnglishLevels={uniqueEnglishLevels}
                    uniqueSpanishLevels={uniqueSpanishLevels}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
