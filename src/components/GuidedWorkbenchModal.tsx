import React, { useEffect, useRef, useState } from 'react';
import { Compass, Play, Pause, SkipForward, CheckCircle2, Volume2, X, Sparkles, Clock } from 'lucide-react';
import { QuantumRoomSession, QuantumGeometry } from '../types/quantum';
import { useLanguage } from '../i18n/LanguageContext';

interface GuidedWorkbenchModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: QuantumRoomSession | null;
}

interface WorkbenchStep {
  id: string;
  title: string;
  instruction: string;
  durationSeconds: number;
  geometryName: string;
  crystalName?: string;
}

export const GuidedWorkbenchModal: React.FC<GuidedWorkbenchModalProps> = ({
  isOpen,
  onClose,
  session,
}) => {
  const { language, t } = useLanguage();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const steps = React.useMemo<WorkbenchStep[]>(() => {
    if (!session) return [];
    const list: WorkbenchStep[] = [];
    const geos = [
      ...(session.protocol.stage1?.geometries || []),
      ...(session.protocol.stage2?.geometries || []),
      ...(session.protocol.singleStage?.geometries || []),
    ];

    if (geos.length === 0) {
      list.push({
        id: 'step-default',
        title: 'Posicionamento Inicial no Decágono Duplo',
        instruction: 'Posicione o testemunho informacional do interagente sobre o Decágono Duplo para aspersão de energia pura e neutralização.',
        durationSeconds: 900, // 15 min
        geometryName: 'Decágono Duplo',
      });
    } else {
      geos.forEach((g, idx) => {
        const durVal = g.durationValue || 15;
        const durUnit = g.durationUnit || 'minutos';
        const mult = durUnit === 'horas' ? 3600 : durUnit === 'dias' ? 86400 : 60;
        const sec = Math.min(3600, durVal * mult); // cap for workbench guide

        const crystal = session.chartCrystals?.[g.name] || 'Quartzo Branco Mestre';
        list.push({
          id: `step-${idx}-${g.name}`,
          title: `Passo ${idx + 1}: Ativação de ${g.name}`,
          instruction: `Posicione o testemunho na placa radiônica ${g.name}, ancore o cristal (${crystal}) e realize o comando cinético correspondente.`,
          durationSeconds: sec,
          geometryName: g.name,
          crystalName: crystal,
        });
      });
    }
    return list;
  }, [session]);

  useEffect(() => {
    if (steps.length > 0 && steps[currentStepIndex]) {
      setTimeLeft(steps[currentStepIndex].durationSeconds);
      setIsRunning(false);
    }
  }, [currentStepIndex, steps]);

  // Timer countdown
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            playTibetanChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, timeLeft]);

  const playTibetanChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(528, ctx.currentTime);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1056, ctx.currentTime);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 3.5);
      osc2.stop(ctx.currentTime + 3.5);
    } catch {
      // Audio blocked
    }
  };

  if (!isOpen || !session) return null;

  const currentStep = steps[currentStepIndex] || steps[0];
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Assistente de Bancada · Mesa Física Guiada"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#D97706]/60 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.25)] w-full max-w-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <Compass className="w-5 h-5 animate-spin" />
            </span>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-white">
                🧭 Assistente de Bancada · Mesa Física Guiada
              </h2>
              <p className="text-[11px] text-[#F59E0B] font-mono">
                Passo {currentStepIndex + 1} de {steps.length} · {session.anamnesis.fullName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar mesa guiada"
            className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 bg-[#FAF8F5] text-center">
          <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/30 text-xs font-bold">
              <span>Etapa {currentStepIndex + 1} / {steps.length}</span>
            </div>

            <h3 className="font-serif text-xl font-bold text-[#0F172A]">{currentStep.title}</h3>
            <p className="text-sm text-[#45464D] leading-relaxed max-w-lg mx-auto">
              {currentStep.instruction}
            </p>

            {currentStep.crystalName && (
              <p className="text-xs font-semibold text-[#B45309]">
                💎 Cristal Ancorado: {currentStep.crystalName}
              </p>
            )}

            {/* Timer Display */}
            <div className="py-6 flex flex-col items-center justify-center space-y-2">
              <span className="font-mono tabular-nums text-5xl font-extrabold text-[#0F172A] tracking-wider">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs text-[#64748B] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#B45309]" />
                Cronômetro Regressivo de Bancada (com sino tibetano ao finalizar)
              </span>
            </div>

            {/* Timer Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsRunning((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl text-white transition-all cursor-pointer ${
                  isRunning ? 'bg-[#B45309] hover:bg-[#904d00]' : 'bg-[#0F172A] hover:bg-[#1E293B]'
                }`}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-[#F59E0B]" />}
                {isRunning ? 'Pausar Cronômetro' : 'Iniciar Contagem'}
              </button>

              <button
                type="button"
                onClick={playTibetanChime}
                title="Tocar sino de teste"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#E2E8F0] cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#B45309]" />
                Tocar Sino
              </button>

              {currentStepIndex < steps.length - 1 && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl shadow transition-all cursor-pointer"
                >
                  <SkipForward className="w-4 h-4 text-white" />
                  Próximo Passo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Assistente de Bancada Física
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            Encerrar Mesa Guiada
          </button>
        </div>
      </div>
    </div>
  );
};
