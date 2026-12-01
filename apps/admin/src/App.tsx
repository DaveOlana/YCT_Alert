import React, { useState, useEffect } from 'react';
import type { AdminUser, IncidentDetail } from './types/admin.js';
import { adminAuthService } from './services/adminAuthService.js';
import { adminIncidentService } from './services/adminIncidentService.js';
import { AdminHeader } from './components/layout/AdminHeader.js';
import { AdminFooter } from './components/layout/AdminFooter.js';
import { LoginForm } from './components/auth/LoginForm.js';
import { ReviewQueue } from './components/moderation/ReviewQueue.js';
import { IncidentDetailModal } from './components/moderation/IncidentDetailModal.js';
import { UserManagementView } from './components/users/UserManagementView.js';
import { ShieldAlert, Layers, Users } from 'lucide-react';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'INCIDENTS' | 'USERS'>('INCIDENTS');
  const [selectedIncidentDetail, setSelectedIncidentDetail] = useState<IncidentDetail | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Check initial session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const user = await adminAuthService.getProfile();
        setCurrentUser(user);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const handleInspect = async (incidentId: string) => {
    setModalLoading(true);
    setModalOpen(true);
    try {
      const detail = await adminIncidentService.getIncidentDetails(incidentId);
      setSelectedIncidentDetail(detail);
    } catch (err) {
      console.error('Failed to load incident details', err);
      setModalOpen(false);
    } finally {
      setModalLoading(false);
    }
  };

  const handleLogout = async () => {
    await adminAuthService.logout();
    setCurrentUser(null);
    setSelectedIncidentDetail(null);
    setModalOpen(false);
  };

  const handleIncidentUpdated = (updated: IncidentDetail) => {
    setSelectedIncidentDetail(updated);
    setRefreshTrigger((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-canvas)] flex items-center justify-center text-sm text-[var(--color-text-secondary)] gap-2.5">
        <ShieldAlert className="w-5 h-5 animate-spin text-[var(--color-accent)]" aria-hidden="true" />
        <span>Verifying security session...</span>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-canvas)] flex flex-col justify-between">
        <main className="py-8 px-4 flex-1 flex flex-col justify-center">
          <LoginForm onSuccess={(user) => setCurrentUser(user)} />
        </main>
        <AdminFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] flex flex-col justify-between">
      <div>
        <AdminHeader
          user={currentUser}
          onLogout={handleLogout}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Mobile Navigation Bar */}
          {currentUser.role === 'SUPERADMIN' && (
            <nav
              aria-label="Mobile sections"
              className="sm:hidden flex items-center gap-1.5 mb-6 bg-[var(--color-bg-surface)] p-1.5 rounded-xl border border-[var(--color-border-subtle)]"
            >
              <button
                type="button"
                aria-current={activeTab === 'INCIDENTS' ? 'page' : undefined}
                onClick={() => setActiveTab('INCIDENTS')}
                className={`flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'INCIDENTS'
                    ? 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-canvas)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Incident Queue</span>
              </button>
              <button
                type="button"
                aria-current={activeTab === 'USERS' ? 'page' : undefined}
                onClick={() => setActiveTab('USERS')}
                className={`flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'USERS'
                    ? 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-canvas)]'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>User Governance</span>
              </button>
            </nav>
          )}

          {activeTab === 'USERS' && currentUser.role === 'SUPERADMIN' ? (
            <UserManagementView currentUser={currentUser} />
          ) : (
            <ReviewQueue onInspect={handleInspect} refreshTrigger={refreshTrigger} />
          )}
        </main>
      </div>

      <AdminFooter />

      {modalOpen && (
        <IncidentDetailModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedIncidentDetail(null);
          }}
          detail={selectedIncidentDetail}
          currentUser={currentUser}
          onUpdated={handleIncidentUpdated}
        />
      )}

      {modalLoading && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center">
          <div className="bg-[var(--color-bg-surface)] px-5 py-4 rounded-xl border border-[var(--color-border-subtle)] shadow-lg flex items-center gap-3 text-xs font-semibold text-[var(--color-text-heading)]">
            <ShieldAlert className="w-4 h-4 animate-spin text-[var(--color-accent)]" aria-hidden="true" />
            <span>Loading incident details...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
