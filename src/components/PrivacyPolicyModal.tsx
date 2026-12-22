import React from 'react';
import { ShieldCheck, X, Lock, FileText, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Termos de Uso e Política de Privacidade LGPD"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#D97706]/40 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.2)] w-full max-w-3xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-4 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-bold text-white">
                {language === 'en' ? 'LGPD Compliance, Privacy Policy & Terms' : language === 'es' ? 'Política de Privacidad y Términos LGPD' : 'LGPD · Termos de Uso & Política de Privacidade'}
              </h2>
              <p className="text-xs text-[#F59E0B] font-mono">
                {language === 'en' ? 'Data protection & clinical confidentiality' : language === 'es' ? 'Protección de datos y confidencialidad clínica' : 'Proteção de dados, sigilo terapêutico e conformidade'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-[#334155] leading-relaxed bg-[#FAF8F5]">
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3 text-[#78350F]">
            <Lock className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold mb-1">
                {language === 'en' ? 'Zero Data Harvesting Guarantee' : language === 'es' ? 'Garantía de Cero Recolección de Datos' : 'Garantia de Sigilo & Armazenamento Local / Criptografado'}
              </strong>
              <span>
                {language === 'en'
                  ? 'Maestro Quantum operates with local-first secure storage (localStorage) or private Supabase instances with Row Level Security (RLS). Patient records are never shared or used for advertising.'
                  : language === 'es'
                  ? 'Maestro Cuántico opera con almacenamiento local seguro (localStorage) o instancias privadas de Supabase con RLS estricto. Los datos nunca se comparten.'
                  : 'O Maestro Quântico opera com armazenamento local seguro (localStorage) ou instâncias privadas em Supabase com Row Level Security (RLS) estrito. Seus prontuários nunca são compartilhados ou utilizados para fins publicitários.'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-sm font-bold text-[#0F172A] border-b pb-1">
              1. {language === 'en' ? 'Collection and Purpose of Data' : language === 'es' ? 'Recopilación y Finalidad de Datos' : 'Coleta e Finalidade dos Dados'}
            </h3>
            <p>
              {language === 'en'
                ? 'Clinical data (Anamnesis, sensitivity readings, quantum charts) is collected exclusively to assist therapists in radionic consultations and therapeutic accompaniment.'
                : language === 'es'
                ? 'Los datos clínicos se recopilan exclusivamente para asistir a los terapeutas en consultas radiónicas.'
                : 'Os dados clínicos (Anamnese, leituras sensitivas, gráficos e relatórios) são coletados exclusivamente para assistir o terapeuta na condução de protocolos radiônicos, quânticos e acompanhamento evolutivo.'}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-sm font-bold text-[#0F172A] border-b pb-1">
              2. {language === 'en' ? 'AI Voice Copilot & Transcription' : language === 'es' ? 'Copiloto de Voz IA y Transcripción' : 'Copiloto de Voz IA & Transcrição'}
            </h3>
            <p>
              {language === 'en'
                ? 'Voice notes and audio dictations processed via multimodal AI are used in real-time to extract clinical summaries. Voice records are ephemeral and not retained by AI providers.'
                : language === 'es'
                ? 'Las notas de voz procesadas por IA se utilizan en tiempo real para extraer resúmenes clínicos y no se retienen.'
                : 'As notas de voz e transcrições processadas via IA multimodal são utilizadas em tempo real para estruturar o resumo clínico. O consentimento prévio do consulente ou tutor legal é obrigatório.'}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-sm font-bold text-[#0F172A] border-b pb-1">
              3. {language === 'en' ? 'Data Subject Rights (LGPD Art. 18)' : language === 'es' ? 'Derechos del Titular (LGPD Art. 18)' : 'Direitos do Titular (LGPD Art. 18)'}
            </h3>
            <p>
              {language === 'en'
                ? 'Therapists and patients have the right to access, export, or completely delete their local data at any time using the backup and deletion tools in the clinic settings.'
                : language === 'es'
                ? 'Los terapeutas y pacientes tienen derecho a acceder, exportar o eliminar completamente sus datos en cualquier momento.'
                : 'Terapeutas e consulentes possuem direito ao acesso, portabilidade, retificação e exclusão total dos dados. O botão "Excluir Todos os Meus Dados" apaga instantaneamente todo o banco local.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
            LGPD & GDPR Compliant
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            {language === 'en' ? 'Accept & Close' : language === 'es' ? 'Aceptar y Cerrar' : 'Concordar & Fechar'}
          </button>
        </div>
      </div>
    </div>
  );
};
