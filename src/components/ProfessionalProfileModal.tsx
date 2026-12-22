import React, { useEffect, useRef, useState } from 'react';
import {  Building2,  Check,  Eye,  EyeOff,  ImageUp,  KeyRound,  Palette,  RotateCcw,  Trash2,  X,  ShieldCheck,  Lock,  LogOut} from 'lucide-react';
import {  DEFAULT_CLINIC_LOGO_URL,  DEFAULT_PROFESSIONAL_PROFILE,  ProfessionalProfile,  getProfessionalProfile,  resetProfessionalProfile,  saveProfessionalProfile,} from '../utils/storage';
import {  getClientGeminiApiKey,  saveClientGeminiApiKey,} from '../utils/geminiAudio';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

interface ProfessionalProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  focusApiKey?: boolean;
  onLogout?: () => void;
}

export const ProfessionalProfileModal: React.FC<ProfessionalProfileModalProps> = ({
  isOpen,
  onClose,
  focusApiKey = false,
  onLogout,
}) => {
  const [form, setForm] = useState<ProfessionalProfile>(() => getProfessionalProfile());
  const [geminiKeyInput, setGeminiKeyInput] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const apiKeyInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setForm(getProfessionalProfile());
      setGeminiKeyInput(getClientGeminiApiKey());
      setFeedback(null);
      setConfirmingReset(false);
      if (focusApiKey) {
        setTimeout(() => {
          apiKeyInputRef.current?.focus();
        }, 150);
      }
    }
  }, [isOpen, focusApiKey]);

  if (!isOpen) return null;

  const handleFieldChange = (field: keyof ProfessionalProfile, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFeedback(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      saveProfessionalProfile(form);
      if (geminiKeyInput.trim() !== '') {
        saveClientGeminiApiKey(geminiKeyInput.trim());
      }
      setFeedback({ type: 'success', text: 'Perfil profissional e chave de segurança salvos com sucesso!' });
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Erro ao salvar alterações.' });
    }
  };

  const handleConfirmReset = () => {
    const def = resetProfessionalProfile();
    setForm(def);
    setConfirmingReset(false);
    setFeedback({ type: 'success', text: 'Perfil restaurado para o padrão original.' });
  };

  const handleLgpdErasure = () => {
    if (window.confirm("⚠️ ATENÇÃO (LGPD): Deseja realmente excluir permanentemente todos os seus dados locais (pacientes, sessões, histórico)? Esta ação é irreversível.")) {
      if (window.confirm("CONFIRMAÇÃO FINAL: Todos os dados armazenados localmente neste navegador serão apagados agora.")) {
        localStorage.clear();
        window.location.reload();
      }
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="professional-profile-title"
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      >
        <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_24px_80px_rgba(15,23,42,0.15)] w-full max-w-2xl flex flex-col overflow-hidden max-h-[92vh]">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 bg-white border-b border-[#E2E8F0]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#F59E0B]" />
              </div>
              <div>
                <h2
                  id="professional-profile-title"
                  className="font-serif text-lg sm:text-xl font-bold text-[#0F172A]"
                >
                  Minha Clínica & Conformidade (LGPD)
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Personalize identidade visual, chaves de segurança e gerencie a privacidade de dados (LGPD).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar configurações da clínica"
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#FAF8F5] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <form onSubmit={handleSave} className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6">
            {feedback && (
              <div
                role="status"
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  feedback.type === 'success'
                    ? 'bg-[#DCFCE7]/70 border-[#16A34A]/40 text-[#166534]'
                    : 'bg-[#FEF2F2] border-[#BA1A1A]/40 text-[#93000A]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            {/* LGPD & Privacy Policy Quick Action */}
            <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[#78350F]">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#D97706] shrink-0" />
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider">Conformidade com a LGPD</div>
                  <p className="text-xs mt-0.5 text-[#92400E]">
                    Consulte os termos de sigilo ou exerça o direito de exclusão total de dados locais.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPrivacyModalOpen(true)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#D97706]/40 text-[#92400E] hover:bg-[#FEF3C7] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Ver Política LGPD
                </button>
              </div>
            </div>

            {/* Clinic Name & Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Dados Institucionais da Clínica / Terapeuta
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    Nome da Clínica / Terapeuta *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clinicName}
                    onChange={(e) => handleFieldChange('clinicName', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    Credenciais / Registro Profissional
                  </label>
                  <input
                    type="text"
                    value={form.credentials}
                    onChange={(e) => handleFieldChange('credentials', e.target.value)}
                    placeholder="Ex: CRTH-BR 0192"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    E-mail ou Redes Sociais
                  </label>
                  <input
                    type="text"
                    value={form.emailOrSocial}
                    onChange={(e) => handleFieldChange('emailOrSocial', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    Contatos / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={form.contacts}
                    onChange={(e) => handleFieldChange('contacts', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
                  />
                </div>
              </div>
            </div>

            {/* Logout Option */}
            {onLogout && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Deseja realmente sair da sua conta?")) {
                      onLogout();
                      onClose();
                    }
                  }}
                  className="w-full py-2.5 px-4 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sair da Conta (Logout)
                </button>
              </div>
            )}

            {/* Right to Erasure (LGPD) Button */}
            <div className="pt-4 border-t border-[#E2E8F0]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
                <div>
                  <div className="font-bold text-xs text-red-800 uppercase tracking-wider">
                    Direito ao Esquecimento (LGPD Art. 18)
                  </div>
                  <p className="text-xs text-red-700 mt-0.5">
                    Excluir permanentemente todos os prontuários e históricos salvos neste dispositivo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLgpdErasure}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0 shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Excluir Todos os Meus Dados Locais
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
              <div>
                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-white border border-transparent hover:border-[#E2E8F0] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar Padrão
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#93000A] font-medium">Restaurar perfil?</span>
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      className="px-2.5 py-1 text-xs font-semibold text-white bg-[#BA1A1A] rounded-md hover:bg-[#93000A] cursor-pointer"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="px-2.5 py-1 text-xs font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-md hover:text-[#0F172A] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-lg hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4 text-[#F59E0B]" />
                  Salvar Alterações
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <PrivacyPolicyModal isOpen={isPrivacyModalOpen} onClose={() => setIsPrivacyModalOpen(false)} />
    </>
  );
};
