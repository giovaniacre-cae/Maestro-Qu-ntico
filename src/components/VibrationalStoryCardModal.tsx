import React, { useRef, useState } from 'react';
import { Share2, Download, X, Sparkles, Smartphone, Radio } from 'lucide-react';
import { QuantumRoomSession } from '../types/quantum';
import { getProfessionalProfile } from '../utils/storage';
import { useLanguage } from '../i18n/LanguageContext';
import { saveAs } from 'file-saver';

interface VibrationalStoryCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: QuantumRoomSession | null;
}

export const VibrationalStoryCardModal: React.FC<VibrationalStoryCardModalProps> = ({
  isOpen,
  onClose,
  session,
}) => {
  const { language, t } = useLanguage();
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  if (!isOpen || !session) return null;

  const profile = getProfessionalProfile();
  const patientName = session.anamnesis.fullName || 'Consulente';
  const focus = session.anamnesis.therapeuticFocus || 'Harmonização Energética';
  const mainChart = session.protocol.stage1?.geometries?.[0]?.name || session.aiResult?.testemunhos?.[0]?.geometria || 'SCAP Cabalístico';
  const solfeggio = `${session.selectedSolfeggioHz || 528} Hz`;
  const grabovoi = session.selectedGrabovoiCodes?.[0] || '888 412 128901';

  const generateCardImage = (): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve('');
        return;
      }

      // Background gradient (Deep Navy to Royal Slate with Golden Aureole)
      const grad = ctx.createLinearGradient(0, 0, 0, 1920);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(0.5, '#1E293B');
      grad.addColorStop(1, '#0B0F19');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1920);

      // Gold Radial Glow in center
      const radial = ctx.createRadialGradient(540, 960, 50, 540, 960, 700);
      radial.addColorStop(0, 'rgba(217, 119, 6, 0.25)');
      radial.addColorStop(1, 'transparent');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, 1080, 1920);

      // Border frame
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 6;
      ctx.strokeRect(60, 60, 960, 1800);

      // Inner thin frame
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(75, 75, 930, 1770);

      // Header: Clinic Name
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(profile.clinicName.toUpperCase(), 540, 160);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '20px sans-serif';
      ctx.fillText('MAESTRO TERAPIAS VIBRACIONAIS', 540, 200);

      // Divider line
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(340, 240);
      ctx.lineTo(740, 240);
      ctx.stroke();

      // Title: Cartão Vibracional Diário
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.fillText(
        language === 'en' ? 'Vibrational Energy Card' : language === 'es' ? 'Tarjeta Energética Vibracional' : 'Cartão Vibracional Diário',
        540,
        340
      );

      // Patient / Company badge box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(140, 400, 800, 160, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(
        language === 'en' ? 'CONSULTEE / TARGET' : language === 'es' ? 'CONSULENTE / OBJETIVO' : 'CONSULENTE & FOCO',
        540,
        450
      );

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 36px Georgia, serif';
      ctx.fillText(patientName, 540, 505);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = 'italic 20px sans-serif';
      ctx.fillText(focus.length > 55 ? `${focus.slice(0, 52)}...` : focus, 540, 540);

      // Center Sacred Geometry / Chart Emblem Box
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(200, 620, 680, 360, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('✦ GEOMETRIA & GRÁFICO PRINCIPAL ✦', 540, 680);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 42px Georgia, serif';
      ctx.fillText(mainChart, 540, 770);

      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(`⚡ Solfeggio: ${solfeggio}`, 540, 850);

      ctx.fillStyle = '#60A5FA';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`🔢 Grabovoi: ${grabovoi}`, 540, 915);

      // Inspirational Quote Box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(140, 1040, 800, 280, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('✨ ORIENTAÇÃO VIBRACIONAL DO DIA ✨', 540, 1100);

      const quoteText =
        language === 'en'
          ? '“Your energy field is anchored in the Zero Point. Breathe deeply, maintain harmony and let frequency restore your highest vital potential.”'
          : language === 'es'
          ? '“Tu campo energético está anclado en el Punto Cero. Respira hondo, mantén la armonía y deja que la frecuencia restaure tu potencial.”'
          : '“Seu campo energético está ancorado na frequência de Ponto Zero. Respire fundo, mantenha a serenidade e deixe a harmonia restaurar sua vitalidade.”';

      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'italic 24px Georgia, serif';
      // Word wrap
      const words = quoteText.split(' ');
      let line = '';
      let testLine = '';
      let y = 1150;
      const maxWidth = 720;
      for (let n = 0; n < words.length; n++) {
        testLine += words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
          ctx.fillText(line, 540, y);
          line = words[n] + ' ';
          y += 36;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 540, y);

      // Footer: Therapist signature
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillText(profile.therapistName, 540, 1680);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '18px sans-serif';
      ctx.fillText(profile.credentials || 'Terapeuta Quântico & Radiestesista', 540, 1720);

      resolve(canvas.toDataURL('image/png', 1.0));
    });
  };

  const handleOpenPreview = async () => {
    setIsGenerating(true);
    const dataUrl = await cardImage();
    setPreviewDataUrl(dataUrl);
    setIsGenerating(false);
  };

  const cardImage = generateCardImage;

  const handleDownload = async () => {
    const dataUrl = await cardImage();
    const blob = dataUrlToBlob(dataUrl);
    const safeName = patientName.replace(/[^a-zA-Z0-9]/g, '_');
    saveAs(blob, `Cartao_Vibracional_${safeName}.png`);
  };

  const handleShare = async () => {
    const dataUrl = await cardImage();
    const blob = dataUrlToBlob(dataUrl);
    const file = new File([blob], `Cartao_Vibracional.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Cartão Vibracional Maestro Quântico',
          text: `Harmonização quântica de ${patientName} (${focus})`,
          files: [file],
        });
        return;
      } catch {
        // Fallback to download
      }
    }
    handleDownload();
  };

  function dataUrlToBlob(dataUrl: string): Blob {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cartão Digital Vibracional (Stories / WhatsApp)"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#D97706]/60 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.25)] w-full max-w-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <Smartphone className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-white">
                📲 Cartão Vibracional Stories (9:16)
              </h2>
              <p className="text-[11px] text-[#F59E0B] font-mono">
                {patientName} · Pronto para WhatsApp &amp; Instagram
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de cartão"
            className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 bg-[#FAF8F5] text-center">
          <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
            <p className="text-xs text-[#45464D] leading-relaxed">
              O cartão digital é gerado em formato vertical de alta resolução (1080x1920px), combinando o nome do interagente, geometria sagrada e frequência Solfeggio em um design sofisticado.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#0F172A] rounded-xl hover:bg-[#1E293B] shadow transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#F59E0B]" />
                Baixar Imagem PNG (9:16)
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#D97706] hover:bg-[#B45309] shadow transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-white" />
                Compartilhar no WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Marketing Holístico &amp; Conexão
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
