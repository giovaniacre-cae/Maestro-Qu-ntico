import React, { useState } from 'react';
import { Calendar, Download, ExternalLink, Bell, Check, X, Sparkles } from 'lucide-react';
import { QuantumRoomSession } from '../types/quantum';
import {
  calculateTreatmentMilestones,
  generateGoogleCalendarUrl,
  generateIcsFile,
  requestBrowserNotificationPermission,
  sendLocalNotification,
} from '../utils/calendarSync';
import { useLanguage } from '../i18n/LanguageContext';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: QuantumRoomSession | null;
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  session,
}) => {
  const { language, t } = useLanguage();
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!isOpen || !session) return null;

  const milestones = calculateTreatmentMilestones(session);
  const patientName = session.anamnesis.fullName || 'Consulente';

  const handleEnableNotifications = async () => {
    const granted = await requestBrowserNotificationPermission();
    setNotificationEnabled(granted);
    if (granted) {
      setNotice(
        language === 'en'
          ? 'Browser notifications enabled successfully!'
          : language === 'es'
          ? '¡Notificaciones del navegador activadas!'
          : 'Notificações do navegador ativadas com sucesso!'
      );
      sendLocalNotification(
        'Maestro Quântico · Alertas de Tratamento',
        `Notificações ativadas para o ciclo de ${patientName}.`
      );
    } else {
      setNotice(
        language === 'en'
          ? 'Permission denied or not supported by browser.'
          : language === 'es'
          ? 'Permiso denegado o no soportado.'
          : 'Permissão negada ou não suportada pelo navegador.'
      );
    }
    setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sincronização de Tratamento com Agenda"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#D97706]/40 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.2)] w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <Calendar className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-white">
                {language === 'en' ? 'Treatment Calendar Sync & Alerts' : language === 'es' ? 'Sincronización de Calendario y Alertas' : '📅 Alertas de Tratamento & Sincronização de Agenda'}
              </h2>
              <p className="text-[11px] text-[#F59E0B] font-mono">
                {patientName} · {milestones.length} marcos clínicos calculados
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de agenda"
            className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FAF8F5]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-sm">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                {language === 'en' ? 'Download Smartphone Package (.ics)' : language === 'es' ? 'Descargar Paquete para Smartphone (.ics)' : 'Baixar Pacote Completo para Smartphone (.ics)'}
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {language === 'en' ? 'Compatible with iPhone (iOS Calendar), Android & Outlook with built-in 15m alarms.' : language === 'es' ? 'Compatible con iPhone, Android y Outlook con alarmas de 15m.' : 'Compatível nativamente com iPhone (iOS), Android e Outlook (com alarme VALARM de 15 min antes).'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => generateIcsFile(session)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-xl hover:bg-[#1E293B] shadow transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#F59E0B]" />
              {language === 'en' ? 'Download .ics File' : language === 'es' ? 'Descargar Archivo .ics' : 'Baixar Arquivo .ics'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-sm">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                {language === 'en' ? 'Browser Local Notifications' : language === 'es' ? 'Notificaciones Locales del Navegador' : 'Ativar Notificações Locais do Navegador'}
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {language === 'en' ? 'Receive system alerts when emission timers expire while app is open.' : language === 'es' ? 'Reciba alertas del sistema cuando caduquen los temporizadores.' : 'Receba alertas automáticos no sistema quando o app estiver aberto.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleEnableNotifications}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                notificationEnabled
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#FAF8F5] text-[#0F172A] border border-[#CBD5E1] hover:bg-[#E2E8F0]'
              }`}
            >
              {notificationEnabled ? <Check className="w-4 h-4 text-white" /> : <Bell className="w-4 h-4 text-[#B45309]" />}
              {notificationEnabled ? (language === 'en' ? 'Active' : language === 'es' ? 'Activas' : 'Notificações Ativas') : (language === 'en' ? 'Enable Notifications' : language === 'es' ? 'Activar Notificaciones' : 'Ativar Notificações')}
            </button>
          </div>

          {notice && (
            <div className="p-3 rounded-lg bg-[#DCFCE7] border border-[#16A34A]/40 text-xs text-[#166534] font-medium">
              {notice}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-serif text-sm font-bold text-[#0F172A]">
              {language === 'en' ? 'Individual Milestones & Google Calendar Sync' : language === 'es' ? 'Hitos Individuales y Google Calendar' : 'Marcos Clínicos & Sincronização com Google Calendar'}
            </h3>

            <div className="space-y-2.5">
              {milestones.map((m) => {
                const gcalUrl = generateGoogleCalendarUrl(m);
                const dateFormatted = new Date(m.isoDate).toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div key={m.id} className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-serif font-bold text-[#0F172A] truncate">{m.title}</p>
                      <p className="text-[11px] text-[#64748B] line-clamp-1">{m.description}</p>
                      <p className="text-[10px] font-mono text-[#B45309]">{dateFormatted}</p>
                    </div>

                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg hover:border-[#D97706] hover:text-[#B45309] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {language === 'en' ? 'Add to Google Calendar' : language === 'es' ? 'Añadir a Google Calendar' : 'Adicionar ao Google Calendar'}
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Gestão Preditiva de Prazos Terapêuticos
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            {language === 'en' ? 'Close' : language === 'es' ? 'Cerrar' : 'Fechar'}
          </button>
        </div>
      </div>
    </div>
  );
};
