import React, { useEffect, useRef, useState, useMemo } from 'react';
import {  BookOpen,  Building2,  CheckCircle2,  Crown,  DatabaseBackup,  Download,  RefreshCw,  Upload,  X,  LogOut,} from 'lucide-react';
import { QuantumRoomSession, ScreenId } from '../types/quantum';
import { SubscriptionState } from '../types/subscription';
import { loadSessions } from '../data/seedSessions';
import {  BACKUP_RESTORED_EVENT,  BackupRestoreMode,  DEFAULT_CLINIC_LOGO_URL,  PROFESSIONAL_PROFILE_UPDATED_EVENT,  ProfessionalProfile,  downloadFullBackup,  getProfessionalProfile,  importFullBackup,} from '../utils/storage';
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
  subscription: SubscriptionState;
  onSubscriptionUpdated: (sub: SubscriptionState) => void;
  onLogout?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeScreen,
  onNavigate,
  onNewConsultation,
  onBackupRestored,
  subscription,
  onSubscriptionUpdated,
  onLogout,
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
  const [currentPlan, setCurrentPlan] = useState<string>(() => subscription.planId);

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
    const handleProfileUpdate = () => {
      setProfile(getProfessionalProfile());
    };
    const handleOpenProfileModal = (e: Event) => {
      const custom = e as CustomEvent;
      if (custom.detail?.focusApiKey) {
        setFocusApiKeyOnOpen(true);
      }
      setIsProfileModalOpen(true);
    };

    window.addEventListener(PROFESSIONAL_PROFILE_UPDATED_EVENT, handleProfileUpdate);
    window.addEventListener(OPEN_PROFILE_MODAL_EVENT, handleOpenProfileModal as EventListener);
    return () => {
      window.removeEventListener(PROFESSIONAL_PROFILE_UPDATED_EVENT, handleProfileUpdate);
      window.removeEventListener(OPEN_PROFILE_MODAL_EVENT, handleOpenProfileModal as EventListener);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setIsBackupMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsRestoring(true);
    setBackupFeedback(null);
    try {
      await importFullBackup(file, restoreMode);
      const restoredRooms = loadSessions();
      setBackupFeedback({ type: 'success', text: `Backup restaurado com sucesso! (${restoredRooms.length} salas)` });
      if (onBackupRestored) {
        onBackupRestored(restoredRooms);
      }
      setTimeout(() => setIsBackupMenuOpen(false), 2000);
    } catch (err: any) {
      setBackupFeedback({ type: 'error', text: err?.message || 'Erro ao importar backup.' });
    } finally {
      setIsRestoring(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const activeLogoSrc = profile.logoDataUrl?.trim() || DEFAULT_CLINIC_LOGO_URL;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          {/* Linha Superior: Logo, Título, Emissões e Botões Globais */}
          <div className="flex items-center justify-between gap-4">
            {/* Lado Esquerdo: Logo & Nome */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                title="Configurar Clínica & Identidade Visual"
                className="group relative w-10 h-10 rounded-xl bg-white border border-[#D97706]/40 shadow-xs flex items-center justify-center p-1 overflow-hidden transition-all hover:border-[#D97706] hover:shadow-md cursor-pointer"
              >
                <img
                  src={activeLogoSrc}
                  alt={profile.clinicName || 'Logotipo da Clínica'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </button>
              <div>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  className="text-left font-serif font-bold text-sm sm:text-base text-[#0F172A] hover:text-[#B45309] transition-colors leading-tight cursor-pointer"
                >
                  {profile.clinicName || 'Maestro Quântico'}
                </button>
                <p className="text-[11px] text-[#64748B] font-mono leading-tight">
                  {profile.therapistName || 'Plataforma Clínica Multimodal'}
                </p>
              </div>
            </div>

            {/* Lado Direito: Ações (Emissões Ativas, Backup, Idioma, Planos, Novo Atendimento) */}
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto py-1">
              {/* Botão Emissões Ativas */}
              {activeEmissions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsMultiEmissionOpen(true)}
                  title="Gerenciar Emissões Quânticas Ativas"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer shrink-0 animate-pulse"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                  <span>
                    🟢 {activeEmissions.length} {t.topnav.activeEmissions}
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

              {/* Ajuda */}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('OPEN_MAESTRO_HELP', { detail: { filter: activeScreen, search: '' } }))}
                title="Central de Ajuda Contextual"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border bg-white/90 text-[#0F172A] border-[#CBD5E1] hover:border-[#D97706] hover:bg-amber-50/50 transition-colors cursor-pointer shrink-0 shadow-xs"
              >
                <span className="text-[#B45309]">❓</span>
                <span>{t.common.help || 'Ajuda'}</span>
              </button>

              {/* Trial Countdown Badge */}
              {subscription.status === 'trialing' && (() => {
                const diff = new Date(subscription.trialEndsAt || '').getTime() - Date.now();
                const daysLeft = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
                const isUrgent = daysLeft <= 2;
                return (
                  <button
                    type="button"
                    onClick={() => setIsPlansModalOpen(true)}
                    className={`px-2.5 py-1.5 text-xs font-bold rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-xs ${
                      isUrgent
                        ? 'bg-amber-100 border border-amber-300 text-amber-900 animate-pulse'
                        : 'bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]'
                    }`}
                  >
                    <span>🎁</span>
                    <span>{language === 'en' ? `Trial: ${daysLeft}d` : language === 'es' ? `Prueba: ${daysLeft}d` : `Teste: ${daysLeft} dias`}</span>
                  </button>
                );
              })()}

              {/* Planos & Assinaturas */}
              <button
                type="button"
                onClick={() => setIsPlansModalOpen(true)}
                title="Planos & Assinaturas Maestro Quântico"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:py-2 text-xs font-semibold rounded-lg border bg-[#FEF3C7] text-[#92400E] border-[#D97706]/50 hover:bg-[#FDE68A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                <span>{t.common.plans}</span>
              </button>

              {/* Manual */}
              <button
                type="button"
                onClick={() => setIsManualOpen(true)}
                title="Manual do Usuário & Guia de Referência Vivo"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-medium rounded-lg border bg-white/80 text-[#475569] border-[#CBD5E1] hover:text-[#0F172A] hover:border-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#B45309]" />
                <span className="hidden md:inline">Manual</span>
              </button>

              {/* Backup & Menu */}
              <div className="relative shrink-0" ref={menuContainerRef}>
                <button
                  type="button"
                  onClick={() => setIsBackupMenuOpen((prev) => !prev)}
                  title="Backup, Restauração e Dados"
                  className="p-2 text-[#475569] bg-white border border-[#CBD5E1] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer"
                >
                  <DatabaseBackup className="w-4 h-4" />
                </button>

                {isBackupMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[#CBD5E1] rounded-xl shadow-xl p-3 z-50 space-y-2 text-xs">
                    <div className="font-bold text-[#0F172A] border-b pb-1">Gerenciamento de Dados</div>
                    <button
                      type="button"
                      onClick={() => downloadFullBackup()}
                      className="w-full text-left px-3 py-2 rounded-lg bg-[#FAF8F5] hover:bg-[#F1F5F9] text-[#0F172A] font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#16A34A]" />
                      Baixar Backup (.json)
                    </button>
                    <div className="pt-1">
                      <label className="block text-[11px] font-semibold text-[#64748B] mb-1">Restaurar Modo:</label>
                      <select
                        value={restoreMode}
                        onChange={(e) => setRestoreMode(e.target.value as BackupRestoreMode)}
                        className="w-full px-2 py-1.5 border border-[#CBD5E1] rounded-lg text-xs bg-white text-[#0F172A] mb-2"
                      >
                        <option value="merge">Mesclar com existentes</option>
                        <option value="replace">Substituir tudo</option>
                      </select>
                      <button
                        type="button"
                        disabled={isRestoring}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full text-left px-3 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-medium flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4 text-[#F59E0B]" />
                        {isRestoring ? 'Restaurando...' : 'Carregar Arquivo de Backup'}
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".json"
                        className="hidden"
                      />
                    </div>
                    {backupFeedback && (
                      <div className={`p-2 rounded text-[11px] ${backupFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                        {backupFeedback.text}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Novo Atendimento */}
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

          {/* Linha Inferior: Barra Dedicada com as 6 Abas */}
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
        onLogout={onLogout}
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
        onSubscriptionUpdated={onSubscriptionUpdated}
      />
    </>
  );
};
