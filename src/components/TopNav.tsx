import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Crown,
  DatabaseBackup,
  Download,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { QuantumRoomSession, ScreenId } from '../types/quantum';
import { SubscriptionState } from '../types/subscription';

const STORAGE_KEY_SUB = 'maestro_subscription_v1';
function loadSubscription(): SubscriptionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SUB);
    if (raw) return JSON.parse(raw);
  } catch {}
  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  return {
    planId: 'profissional',
    billingCycle: 'annual',
    status: 'trialing',
    trialStartedAt: now.toISOString(),
    trialEndsAt: trialEnd.toISOString(),
    currentPeriodEnd: trialEnd.toISOString(),
    paymentMethod: 'CREDIT_CARD',
    cancelAtPeriodEnd: false,
    asaasCustomerId: null,
    asaasSubscriptionId: null,
  };
}

function saveSubscription(sub: SubscriptionState) {
  try {
    localStorage.setItem(STORAGE_KEY_SUB, JSON.stringify(sub));
  } catch {}
}
import {
  BACKUP_RESTORED_EVENT,
  BackupRestoreMode,
  DEFAULT_CLINIC_LOGO_URL,
  PROFESSIONAL_PROFILE_UPDATED_EVENT,
  ProfessionalProfile,
  downloadFullBackup,
  getProfessionalProfile,
  importFullBackup,
} from '../utils/storage';
import { OPEN_PROFILE_MODAL_EVENT } from '../utils/geminiAudio';
import { ProfessionalProfileModal } from './ProfessionalProfileModal';
import { ManualModal } from './ManualModal';
import { PlansModal } from './PlansModal';
import { loadActiveEmissions, ActiveEmissionRecord, EmissorQuanticoModal } from './EmissorQuanticoModal';
import { useLanguage } from '../i18n/LanguageContext';

interface TopNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onNewConsultation: () => void;
  onBackupRestored?: (rooms: QuantumRoomSession[]) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeScreen,
  onNavigate,
  onNewConsultation,
  onBackupRestored,
}) => {
  const { language, setLanguage, t } = useLanguage();

  const NAV_ITEMS: Array<{ id: ScreenId; label: string }> = [
    { id: 'dashboard', label: t.nav.dashboard },
    { id: 'anamnesis', label: t.nav.anamnese },
    { id: 'sensitivity', label: t.nav.sintonia },
    { id: 'quantum-table', label: t.nav.mesa },
    { id: 'radionic-charts', label: t.nav.graficos },
    { id: 'documents', label: t.nav.documentos },
  ];
  const [profile, setProfile] = useState<ProfessionalProfile>(() => getProfessionalProfile());
  const [activeEmissions, setActiveEmissions] = useState<ActiveEmissionRecord[]>(() => loadActiveEmissions());
  const [isMultiEmissionOpen, setIsMultiEmissionOpen] = useState(false);
  const [isPlansModalOpen, setIsPlansModalOpen] = useState(false);
  
  const [subscription, setSubscription] = useState<SubscriptionState>(() => loadSubscription());
  const [currentPlan, setCurrentPlan] = useState<string>(() => subscription.planId);

  const handleSubscriptionUpdated = (sub: SubscriptionState) => {
    setSubscription(sub);
    saveSubscription(sub);
    setCurrentPlan(sub.planId);
  };

  const hasPendingTransition = useMemo(() => {
    return activeEmissions.some((rec) => {
      if (rec.stageTag !== 'stage1') return false;
      const startedMs = new Date(rec.startedAt).getTime();
      const hoursElapsed = (Date.now() - startedMs) / 3600000;
      return hoursElapsed >= rec.durationHours;
    });
  }, [activeEmissions]);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [focusApiKeyOnOpen, setFocusApiKeyOnOpen] = useState(false);
  const [isBackupMenuOpen, setIsBackupMenuOpen] = useState(false);
  const [restoreMode, setRestoreMode] = useState<BackupRestoreMode>('merge');
  const [isRestoring, setIsRestoring] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncProfile = () => {
      setProfile(getProfessionalProfile());
    };
    const handleOpenProfile = (event: Event) => {
      const customEvt = event as CustomEvent<{ focusApiKey?: boolean }>;
      setIsBackupMenuOpen(false);
      setFocusApiKeyOnOpen(Boolean(customEvt.detail?.focusApiKey));
      setIsProfileModalOpen(true);
    };
    window.addEventListener(PROFESSIONAL_PROFILE_UPDATED_EVENT, syncProfile);
    window.addEventListener(BACKUP_RESTORED_EVENT, syncProfile);
    window.addEventListener(OPEN_PROFILE_MODAL_EVENT, handleOpenProfile);
    const syncEmissions = () => setActiveEmissions(loadActiveEmissions());
    window.addEventListener('MAESTRO_EMISSIONS_UPDATED', syncEmissions);
    window.addEventListener('storage', syncEmissions);
    return () => {
      window.removeEventListener(PROFESSIONAL_PROFILE_UPDATED_EVENT, syncProfile);
      window.removeEventListener(BACKUP_RESTORED_EVENT, syncProfile);
      window.removeEventListener(OPEN_PROFILE_MODAL_EVENT, handleOpenProfile);
      window.removeEventListener('MAESTRO_EMISSIONS_UPDATED', syncEmissions);
      window.removeEventListener('storage', syncEmissions);
    };
  }, []);

  useEffect(() => {
    if (!isBackupMenuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setIsBackupMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsBackupMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isBackupMenuOpen]);

  const handleExportClick = () => {
    try {
      const { filename, payload } = downloadFullBackup();
      setBackupFeedback({
        type: 'success',
        text: `Arquivo ${filename} gerado (${payload.clinicalDatabase.patients.length} pacientes, ${payload.customBiometers.length} biômetros próprios e ${payload.customPrintableGraphics.length} gráficos próprios).`,
      });
    } catch (err) {
      setBackupFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Não foi possível exportar a cópia de segurança.',
      });
    }
  };

  const handleRestoreFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsRestoring(true);
    setBackupFeedback(null);
    try {
      const summary = await importFullBackup(file, restoreMode);
      onBackupRestored?.(summary.rooms);
      const actionLabel =
        summary.mode === 'merge' ? 'Mesclagem concluída' : 'Backup restaurado';
      setBackupFeedback({
        type: 'success',
        text: `${actionLabel}: ${summary.patientsCount} paciente(s), ${summary.sessionsCount} atendimento(s), ${summary.customBiometersCount} biômetro(s) e ${summary.customGraphicsCount} gráfico(s) próprio(s).`,
      });
    } catch (err) {
      setBackupFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Não foi possível ler o arquivo de backup selecionado.',
      });
    } finally {
      setIsRestoring(false);
      e.target.value = '';
    }
  };

  const activeLogoSrc = profile.logoDataUrl || DEFAULT_CLINIC_LOGO_URL;

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E2E8F0] print:hidden">
        <div className="w-full max-w-screen-2xl mx-auto px-3 sm:px-6">
          {/* Linha Superior: Identidade (esquerda) + Ações Rápidas (direita) */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 py-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              title={`${profile.clinicName} · ${profile.therapistName}`}
              className="flex items-center gap-2.5 text-left min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] rounded cursor-pointer"
            >
              <img
                src={activeLogoSrc}
                alt={`Logo ${profile.clinicName}`}
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0 rounded-lg bg-white p-0.5 border border-slate-200 shadow-xs"
              />
              <span className="flex flex-col leading-tight min-w-0">
                <span className="font-serif text-sm sm:text-base font-bold tracking-tight text-[#0F172A] break-words">
                  {profile.clinicName}
                </span>
                <span className="text-xs font-medium text-[#64748B] break-words">
                  {profile.therapistName} {profile.credentials ? `· ${profile.credentials}` : ''}
                </span>
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2 max-w-full">
              <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#64748B] bg-slate-100 border border-slate-200 shrink-0">
                {t.common.autoSaved}
              </span>

              {activeEmissions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsMultiEmissionOpen(true)}
                  title={`Central de Emissões Simultâneas (${activeEmissions.length} ativas). Clique para gerenciar.`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold animate-pulse cursor-pointer shrink-0 border ${
                    hasPendingTransition
                      ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                      : 'bg-[#DCFCE7] border-[#16A34A]/40 text-[#166534]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${hasPendingTransition ? 'bg-[#D97706]' : 'bg-[#16A34A]'}`} />
                  <span className="truncate max-w-[140px] sm:max-w-[200px]">
                    🟢 {activeEmissions.length} {activeEmissions.length === 1 ? t.topnav.activeEmissions : t.topnav.activeEmissions}
                    {hasPendingTransition ? ` 🔔 ${t.topnav.pendingTransition}` : ''}
                  </span>
                </button>
              )}

              {/* Seletor Global de Idioma */}
              <div className="flex items-center gap-0.5 bg-white border border-[#CBD5E1] rounded-lg p-0.5 text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => setLanguage('pt')}
                  className={`px-1.5 py-1 rounded font-semibold transition-colors cursor-pointer ${
                    language === 'pt' ? 'bg-[#0F172A] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                  title="Português (PT-BR)"
                >
                  🇧🇷 PT
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-1 rounded font-semibold transition-colors cursor-pointer ${
                    language === 'en' ? 'bg-[#0F172A] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                  title="English (EN)"
                >
                  🇺🇸 EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('es')}
                  className={`px-1.5 py-1 rounded font-semibold transition-colors cursor-pointer ${
                    language === 'es' ? 'bg-[#0F172A] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                  title="Español (ES)"
                >
                  🇪🇸 ES
                </button>
              </div>

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('OPEN_MAESTRO_HELP', { detail: { filter: activeScreen, search: '' } }))}
                title={language === 'en' ? 'Contextual Help Center' : language === 'es' ? 'Central de Ayuda Contextual' : 'Central de Ajuda Contextual'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border bg-white/90 text-[#0F172A] border-[#CBD5E1] hover:border-[#D97706] hover:bg-amber-50/50 transition-colors cursor-pointer shrink-0 shadow-xs"
              >
                <span className="text-[#B45309]">❓</span>
                <span>{t.common.help || 'Ajuda'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPlansModalOpen(true)}
                title="Planos & Assinaturas Maestro Quântico"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:py-2 text-xs font-semibold rounded-lg border bg-[#FEF3C7] text-[#92400E] border-[#D97706]/50 hover:bg-[#FDE68A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span>{t.common.plans}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsManualOpen(true)}
                title="Manual do Usuário & Guia de Referência Vivo"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-medium rounded-lg border bg-white/80 text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:border-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span className="sm:hidden">Manual</span>
                <span className="hidden sm:inline">{t.topnav.manualAndGuide}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsBackupMenuOpen(false);
                  setIsProfileModalOpen(true);
                }}
                title="Configurar Minha Clínica / Perfil Profissional (White-Label)"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-medium rounded-lg border bg-white/80 text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:border-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                <Building2 className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span className="sm:hidden">Clínica</span>
                <span className="hidden sm:inline">{t.topnav.myClinic}</span>
              </button>

              <div ref={menuContainerRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setIsBackupMenuOpen((prev) => !prev)}
                  aria-expanded={isBackupMenuOpen}
                  aria-haspopup="dialog"
                  title="Backup e sincronização multi-dispositivo"
                  className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                    isBackupMenuOpen
                      ? 'bg-white text-[#0F172A] border-[#B45309]'
                      : 'bg-white/80 text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:border-[#94A3B8]'
                  }`}
                >
                  <DatabaseBackup className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                  <span className="sm:hidden">Backup</span>
                  <span className="hidden sm:inline">{t.topnav.backupSync}</span>
                </button>

                {isBackupMenuOpen && (
                  <div
                    role="dialog"
                    aria-label="Backup e Restauração Completa"
                    className="absolute right-0 mt-2 w-[310px] sm:w-[356px] max-w-[calc(100vw-1.5rem)] bg-white border border-[#CBD5E1] rounded-xl shadow-[0_12px_32px_-4px_rgba(15,23,42,0.14)] p-4 z-50 space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
                      <div>
                        <h3 className="font-serif text-sm font-bold text-[#0F172A]">
                          {t.topnav.backupTitle}
                        </h3>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                          {t.topnav.backupDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsBackupMenuOpen(false)}
                        aria-label="Fechar menu de backup"
                        className="p-1 text-[#64748B] hover:text-[#0F172A] rounded cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportClick}
                      className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                      {t.topnav.exportBackup}
                    </button>

                    <div className="pt-2.5 border-t border-[#E2E8F0] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {t.topnav.restoreBackup}
                        </span>
                        <span className="text-[11px] text-[#64748B]">{t.topnav.importMode}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-1 p-1 bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg">
                        <button
                          type="button"
                          onClick={() => setRestoreMode('merge')}
                          className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                            restoreMode === 'merge'
                              ? 'bg-white text-[#0F172A] font-semibold shadow-sm border border-[#E2E8F0]'
                              : 'text-[#64748B] hover:text-[#0F172A]'
                          }`}
                        >
                          {t.topnav.mergeRecords}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRestoreMode('replace')}
                          className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                            restoreMode === 'replace'
                              ? 'bg-white text-[#B45309] font-semibold shadow-sm border border-[#E2E8F0]'
                              : 'text-[#64748B] hover:text-[#0F172A]'
                          }`}
                        >
                          {t.topnav.replaceAll}
                        </button>
                      </div>

                      <p className="text-[11px] text-[#64748B] leading-snug">
                        {restoreMode === 'merge'
                          ? t.topnav.mergeDesc
                          : t.topnav.replaceDesc}
                      </p>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleRestoreFileChange}
                        className="hidden"
                      />

                      <button
                        type="button"
                        disabled={isRestoring}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg hover:border-[#B45309] hover:bg-[#FEF3C7]/40 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {isRestoring ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#B45309]" />
                            {t.topnav.restoringData}
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5 text-[#B45309]" />
                            {t.topnav.restoreBackup}
                          </>
                        )}
                      </button>
                    </div>

                    {backupFeedback && (
                      <div
                        className={`p-2.5 rounded-lg border text-[11px] leading-relaxed flex items-start gap-2 ${
                          backupFeedback.type === 'success'
                            ? 'bg-[#DCFCE7]/60 border-[#16A34A]/40 text-[#166534]'
                            : 'bg-[#FEF2F2] border-[#BA1A1A]/40 text-[#93000A]'
                        }`}
                      >
                        {backupFeedback.type === 'success' && (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#16A34A]" />
                        )}
                        <span>{backupFeedback.text}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onNewConsultation}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg border border-white/10 hover:shadow-[0_0_16px_rgba(217,119,6,0.25)] hover:bg-[#1E293B] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                <span className="md:hidden">+ Novo</span>
                <span className="hidden md:inline">{t.topnav.newConsultation}</span>
              </button>
            </div>
          </div>

          {/* Linha Inferior: Barra Dedicada com as 6 Abas (Grade 3x2 no mobile, linha única no desktop) */}
          <nav
            aria-label="Navegação Clínica"
            className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 pt-2 mt-2 border-t border-slate-200/80"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  title={item.label}
                  className={`flex items-center justify-center text-center text-xs sm:text-sm py-2 px-3 sm:px-3.5 rounded-lg font-medium transition-colors shrink-0 whitespace-nowrap border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] cursor-pointer ${
                    isActive
                      ? 'bg-amber-50/80 text-amber-900 border-amber-600 font-semibold'
                      : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white/70'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <ProfessionalProfileModal
        isOpen={isProfileModalOpen}
        focusApiKey={focusApiKeyOnOpen}
        onClose={() => {
          setIsProfileModalOpen(false);
          setFocusApiKeyOnOpen(false);
        }}
      />

      {isManualOpen && <ManualModal onClose={() => setIsManualOpen(false)} />}

      <EmissorQuanticoModal
        isOpen={isMultiEmissionOpen}
        onClose={() => setIsMultiEmissionOpen(false)}
        mode="central"
      />

      <PlansModal
        isOpen={isPlansModalOpen}
        onClose={() => setIsPlansModalOpen(false)}
        currentPlan={currentPlan}
        subscription={subscription}
        onSubscriptionUpdated={handleSubscriptionUpdated}
      />
    </>
  );
};

