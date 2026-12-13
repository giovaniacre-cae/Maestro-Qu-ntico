import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Clock,
  Compass,
  Filter,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { PatientAnamnesis, QuantumGenerationResult, QuantumGeometry } from '../types/quantum';
import { formatInteragentDisplayLabel } from '../utils/antiCatharsis';

export interface ActiveEmissionRecord {
  sessionId: string;
  patientName: string;
  birthDate?: string;
  startedAt: string; // ISO string
  durationHours: number; // e.g. 72, 12, 168 (7 days)
  stageTag: 'stage1' | 'rest' | 'stage2' | 'single';
  frequencyHz: number;
  radionicIndex: string;
  geometries?: string[];
  patientPhoto?: string;
}

const STORAGE_KEY = 'maestro_emissoes_ativas';

export function loadActiveEmissions(): ActiveEmissionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveActiveEmissions(records: ActiveEmissionRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event('MAESTRO_EMISSIONS_UPDATED'));
  } catch {
    // Storage blocked
  }
}

export function addActiveEmission(record: ActiveEmissionRecord): void {
  const current = loadActiveEmissions().filter((r) => r.sessionId !== record.sessionId);
  saveActiveEmissions([record, ...current]);
}

export function removeActiveEmission(sessionId: string): void {
  const current = loadActiveEmissions().filter((r) => r.sessionId !== sessionId);
  saveActiveEmissions(current);
}

export function advanceEmissionStage(sessionId: string): void {
  const current = loadActiveEmissions();
  const next = current.map((r) => {
    if (r.sessionId !== sessionId) return r;
    if (r.stageTag === 'stage1') {
      return { ...r, stageTag: 'rest' as const, durationHours: 12, startedAt: new Date().toISOString() };
    }
    if (r.stageTag === 'rest') {
      return { ...r, stageTag: 'stage2' as const, durationHours: 168, startedAt: new Date().toISOString() };
    }
    return r;
  });
  saveActiveEmissions(next);
}

export function calculateRadionicIndex(name: string, birth: string, focus: string): string {
  const raw = `${name}|${birth}|${focus}`.toUpperCase();
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  const positive = Math.abs(hash);
  const part1 = (positive % 9000 + 1000).toString();
  const part2 = ((positive / 91) % 90000 + 10000).toFixed(0);
  return `MQ-${part1}-${part2}-Å`;
}

interface EmissorQuanticoModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'central' | 'chamber';
  anamnesis?: PatientAnamnesis;
  activeGeometries?: QuantumGeometry[];
  aiResult?: QuantumGenerationResult | null;
  stageTag?: 'stage1' | 'rest' | 'stage2' | 'single';
  initialFrequency?: number;
  selectedFrequencies?: number[];
  selectedGrabovoiCodes?: string[];
}

const FREQUENCY_PRESETS = [
  { hz: 7.83, label: '7.83 Hz', name: 'Ressonância Schumann', desc: 'Aterramento, coerência e homeostase terrestre' },
  { hz: 396, label: '396 Hz', name: 'Solfeggio · Assepsia & Medos', desc: 'Liberação de bloqueios, culpa e desimpregnação sutil' },
  { hz: 432, label: '432 Hz', name: 'Solfeggio · Aterramento & Coerência', desc: 'Relaxamento profundo, meditação e sono reparador' },
  { hz: 528, label: '528 Hz', name: 'Solfeggio · Regeneração & DNA', desc: 'Reparação celular, vitalidade e milagres vibracionais' },
  { hz: 639, label: '639 Hz', name: 'Solfeggio · Amor & Relacionamentos', desc: 'Harmonia e amor incondicional' },
  { hz: 741, label: '741 Hz', name: 'Solfeggio · Transmutação & Limpeza', desc: 'Eliminação de toxinas sutis e interferências eletromagnéticas' },
  { hz: 852, label: '852 Hz', name: 'Solfeggio · Intuição & Alinhamento', desc: 'Despertar espiritual e conexão com a Ordem Superior' },
  { hz: 963, label: '963 Hz', name: 'Solfeggio · Conexão com a Fonte', desc: 'Ativação da glândula pineal e conexão superior' },
];

export const EmissorQuanticoModal: React.FC<EmissorQuanticoModalProps> = ({
  isOpen,
  onClose,
  mode = 'central',
  anamnesis,
  activeGeometries = [],
  aiResult = null,
  stageTag = 'stage1',
  initialFrequency = 528,
  selectedFrequencies = [],
  selectedGrabovoiCodes = [],
}) => {
  const [viewMode, setViewMode] = useState<'central' | 'chamber'>(mode);
  const [activeEmissions, setActiveEmissions] = useState<ActiveEmissionRecord[]>(() => loadActiveEmissions());
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    anamnesis?.id || anamnesis?.fullName || null
  );

  // Filter & Search state for Central view
  const [filterTab, setFilterTab] = useState<'all' | 'stage1' | 'rest' | 'stage2' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Chamber internal state
  const [selectedHz, setSelectedHz] = useState<number>(initialFrequency);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.25);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    setViewMode(mode);
  }, [mode]);

  useEffect(() => {
    const syncEmissions = () => setActiveEmissions(loadActiveEmissions());
    window.addEventListener('MAESTRO_EMISSIONS_UPDATED', syncEmissions);
    window.addEventListener('storage', syncEmissions);
    return () => {
      window.removeEventListener('MAESTRO_EMISSIONS_UPDATED', syncEmissions);
      window.removeEventListener('storage', syncEmissions);
    };
  }, []);

  const currentRecord = useMemo(() => {
    if (!selectedSessionId) return null;
    return activeEmissions.find((r) => r.sessionId === selectedSessionId) || null;
  }, [activeEmissions, selectedSessionId]);

  const sessionId = anamnesis?.id || anamnesis?.fullName || 'sessao-atual';
  const patientDisplayName = anamnesis ? formatInteragentDisplayLabel(anamnesis) : currentRecord?.patientName || 'Consulente';
  const radionicIndex = anamnesis
    ? calculateRadionicIndex(anamnesis.fullName, anamnesis.birthDate, anamnesis.therapeuticFocus)
    : currentRecord?.radionicIndex || 'MQ-1000-0000-Å';

  // Timer interval for chamber
  useEffect(() => {
    if (viewMode !== 'chamber') return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [viewMode]);

  // WebAudio API Synthesizer
  const toggleAudio = (start: boolean) => {
    try {
      if (start) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(selectedHz, ctx.currentTime);
        gain.gain.setValueAtTime(volume, ctx.currentTime);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        oscRef.current = osc;
        gainRef.current = gain;
        setIsPlaying(true);
      } else {
        if (oscRef.current) {
          oscRef.current.stop();
          oscRef.current.disconnect();
          oscRef.current = null;
        }
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close();
          audioCtxRef.current = null;
        }
        setIsPlaying(false);
      }
    } catch {
      setIsPlaying(false);
    }
  };

  const handleFrequencyChange = (hz: number) => {
    setSelectedHz(hz);
    if (oscRef.current && audioCtxRef.current) {
      oscRef.current.frequency.setValueAtTime(hz, audioCtxRef.current.currentTime);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setValueAtTime(vol, audioCtxRef.current.currentTime);
    }
  };

  const handleStartCurrentEmission = () => {
    addActiveEmission({
      sessionId,
      patientName: patientDisplayName,
      birthDate: anamnesis?.birthDate,
      startedAt: new Date().toISOString(),
      durationHours: stageTag === 'stage1' ? 72 : stageTag === 'rest' ? 12 : 168,
      stageTag,
      frequencyHz: selectedHz,
      radionicIndex,
      geometries: activeGeometries.map((g) => g.name),
      patientPhoto: anamnesis?.patientPhoto,
    });
    setActiveEmissions(loadActiveEmissions());
  };

  const handleEndEmission = (targetSessionId: string) => {
    removeActiveEmission(targetSessionId);
    setActiveEmissions(loadActiveEmissions());
    if (selectedSessionId === targetSessionId) {
      setViewMode('central');
    }
  };

  const handleAdvanceStage = (targetSessionId: string) => {
    advanceEmissionStage(targetSessionId);
    setActiveEmissions(loadActiveEmissions());
  };

  useEffect(() => {
    return () => {
      toggleAudio(false);
    };
  }, []);

  if (!isOpen) return null;

  const formatElapsed = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const filteredEmissions = activeEmissions.filter((rec) => {
    const matchesSearch = rec.patientName.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      rec.radionicIndex.toLowerCase().includes(searchQuery.toLowerCase().trim());
    if (!matchesSearch) return false;

    const startedMs = new Date(rec.startedAt).getTime();
    const hoursElapsed = (Date.now() - startedMs) / 3600000;
    const isReadyForTransition = rec.stageTag === 'stage1' && hoursElapsed >= rec.durationHours;

    if (filterTab === 'stage1') return rec.stageTag === 'stage1';
    if (filterTab === 'rest') return rec.stageTag === 'rest';
    if (filterTab === 'stage2') return rec.stageTag === 'stage2';
    if (filterTab === 'pending') return isReadyForTransition;
    return true;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Central de Emissões Simultâneas e Ressonador Digital"
      className={`fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-6 overflow-y-auto ${
        isFullscreen ? 'p-0' : ''
      }`}
    >
      <div
        className={`bg-white border border-[#D97706]/60 rounded-2xl shadow-[0_24px_80px_rgba(217,119,6,0.25)] w-full max-w-6xl flex flex-col overflow-hidden transition-all ${
          isFullscreen ? 'max-w-none h-screen rounded-none border-none' : 'max-h-[94vh]'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0 border-b border-[#D97706]/40">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B] animate-pulse">
              <Radio className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold truncate text-white">
                {viewMode === 'central'
                  ? `Central de Emissões Simultâneas (${activeEmissions.length} Ativas)`
                  : `Câmara de Emissão Quântica · ${patientDisplayName}`}
              </h2>
              <p className="text-[11px] text-[#F59E0B] font-mono">
                {viewMode === 'central' ? 'Isolamento vibracional multi-paciente em tempo real' : `Índice: ${radionicIndex}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {viewMode === 'chamber' && (
              <button
                type="button"
                onClick={() => setViewMode('central')}
                className="px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-colors cursor-pointer"
              >
                ← Voltar à Central
              </button>
            )}
            {viewMode === 'chamber' && (
              <button
                type="button"
                onClick={() => setIsFullscreen((prev) => !prev)}
                title={isFullscreen ? 'Sair da Tela Cheia' : 'Lâmina de Dinamização (Tela Cheia)'}
                className="px-2.5 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                toggleAudio(false);
                onClose();
              }}
              aria-label="Fechar central"
              className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* View Mode: Central (Multi-Patient List) */}
        {viewMode === 'central' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#FAF8F5]">
            {/* Filter Toolbar & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-sm">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `Todos (${activeEmissions.length})` },
                    { id: 'stage1', label: 'Etapa 1' },
                    { id: 'rest', label: 'Intervalo 12h' },
                    { id: 'stage2', label: 'Etapa 2' },
                    { id: 'pending', label: '🔔 Transição Pendente' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      filterTab === tab.id
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#45464D] border-[#CBD5E1] hover:border-[#D97706]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[240px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar paciente ou índice radiônico..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                />
              </div>
            </div>

            {/* Patients Cards Grid */}
            {filteredEmissions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEmissions.map((rec) => {
                  const startedMs = new Date(rec.startedAt).getTime();
                  const hoursElapsed = Math.floor((Date.now() - startedMs) / 3600000);
                  const hoursRemaining = Math.max(0, rec.durationHours - hoursElapsed);
                  const progressPct = Math.min(100, Math.round((hoursElapsed / rec.durationHours) * 100));
                  const isReady = rec.stageTag === 'stage1' && hoursElapsed >= rec.durationHours;

                  const stageLabel =
                    rec.stageTag === 'stage1'
                      ? 'Etapa 1 · Limpeza & Assepsia (48h–72h)'
                      : rec.stageTag === 'rest'
                      ? 'Intervalo de Repouso (12h)'
                      : rec.stageTag === 'stage2'
                      ? 'Etapa 2 · Regeneração (7–10 dias)'
                      : 'Etapa Única';

                  return (
                    <div
                      key={rec.sessionId}
                      className={`p-5 rounded-2xl bg-white border shadow-sm space-y-4 relative overflow-hidden ${
                        isReady ? 'border-[#D97706] ring-2 ring-[#D97706]/20' : 'border-[#E2E8F0]'
                      }`}
                    >
                      {isReady && (
                        <div className="absolute top-0 right-0 px-3 py-1 bg-[#D97706] text-white text-[10px] font-bold uppercase tracking-wider rounded-bl-xl shadow">
                          🔔 Transição Pendente
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse shrink-0" />
                          <h3 className="font-serif text-base font-bold text-[#0F172A] truncate">
                            {rec.patientName}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono">
                          <span>Índice: {rec.radionicIndex}</span>
                          <span>·</span>
                          <span>Frequência: {rec.frequencyHz} Hz</span>
                        </div>
                      </div>

                      <div className="space-y-2 bg-[#FAF8F5] p-3 rounded-xl border border-[#E2E8F0]">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                          <span>{stageLabel}</span>
                          <span className="font-mono text-[#B45309]">
                            {hoursRemaining > 0 ? `${hoursRemaining}h restantes` : 'Concluído'}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#16A34A] transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {rec.geometries && rec.geometries.length > 0 && (
                        <p className="text-xs text-[#45464D] truncate">
                          <strong>Geometrias:</strong> {rec.geometries.join(' · ')}
                        </p>
                      )}

                      {/* 3 Quick Action Buttons per Patient */}
                      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#E2E8F0]">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSessionId(rec.sessionId);
                            setSelectedHz(rec.frequencyHz);
                            setViewMode('chamber');
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                          Abrir Câmara
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdvanceStage(rec.sessionId)}
                          title="Avançar para a próxima etapa (Intervalo 12h ou Etapa 2)"
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:border-[#D97706] hover:text-[#B45309] rounded-lg transition-colors cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5 text-[#B45309]" />
                          Avançar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEndEmission(rec.sessionId)}
                          title="Encerrar ciclo e arquivar emissão"
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#991B1B] bg-white border border-[#FCA5A5] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Encerrar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-3">
                <Radio className="w-10 h-10 text-[#CBD5E1] mx-auto animate-pulse" />
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">Nenhuma emissão ativa encontrada</h3>
                <p className="text-xs text-[#64748B] max-w-md mx-auto">
                  Vá até a aba Mesa Radiônica de qualquer paciente e clique em &ldquo;⚡ Ativar Emissão Quântica&rdquo; para iniciar tratamentos simultâneos.
                </p>
              </div>
            )}
          </div>
        ) : (
          /* View Mode: Chamber (Single Patient Active Chamber) */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[#FAF8F5]">
            <div className="relative p-6 sm:p-10 rounded-2xl bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A] border-2 border-[#D97706] shadow-[0_0_40px_rgba(217,119,6,0.15)] flex flex-col items-center justify-center text-center overflow-hidden min-h-[380px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,119,6,0.2)_0%,transparent_70%)] animate-pulse pointer-events-none" />

              <div className="relative w-64 h-64 sm:w-80 sm:h-80 my-4 flex items-center justify-center">
                <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-[0_0_20px_rgba(245,158,11,0.4)] animate-[spin_120s_linear_infinite]">
                  <polygon
                    points="200,10 258,22 309,55 348,103 368,160 368,220 348,277 309,325 258,358 200,370 142,358 91,325 52,277 32,220 32,160 52,103 91,55 142,22"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="2.5"
                    strokeOpacity="0.85"
                  />
                  <polygon
                    points="200,30 248,40 290,68 322,110 338,162 338,218 322,270 290,312 248,340 200,350 152,340 110,312 78,270 62,218 62,162 78,110 110,68 152,40"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                    strokeOpacity="0.7"
                  />
                  <circle cx="200" cy="200" r="130" fill="none" stroke="#D97706" strokeWidth="1" strokeOpacity="0.4" />
                  <circle cx="200" cy="200" r="90" fill="none" stroke="#F59E0B" strokeWidth="1" strokeOpacity="0.5" />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                  {(anamnesis?.patientPhoto || currentRecord?.patientPhoto) && (
                    <img
                      src={anamnesis?.patientPhoto || currentRecord?.patientPhoto}
                      alt={patientDisplayName}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#D97706] shadow-xl mb-2"
                    />
                  )}
                  <div className="px-3 py-1 rounded-full bg-[#0F172A]/90 border border-[#D97706] text-[#F59E0B] font-mono text-xs font-bold shadow-lg">
                    {radionicIndex}
                  </div>
                  <p className="font-serif text-white text-sm sm:text-base font-bold mt-2 truncate max-w-[220px]">
                    {patientDisplayName}
                  </p>
                  <p className="text-[10px] text-[#94A3B8] font-mono mt-0.5">
                    Frequência: {selectedHz} Hz · {stageTag === 'stage1' ? 'Etapa 1' : stageTag === 'rest' ? 'Intervalo 12h' : 'Etapa 2'}
                  </p>
                </div>
              </div>

              {/* Holographic Frequencies & Grabovoi projection */}
              {(selectedFrequencies.length > 0 || selectedGrabovoiCodes.length > 0) && (
                <div className="w-full max-w-xl mx-auto my-3 p-3 bg-[#0F172A]/90 border border-[#D97706]/50 rounded-xl flex flex-col gap-2 text-left shadow-lg">
                  {selectedFrequencies.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[#F59E0B] font-semibold font-mono">Hz Ativos:</span>
                      {selectedFrequencies.map((hz) => (
                        <span key={hz} className="px-2 py-0.5 rounded bg-[#D97706]/25 text-[#F59E0B] font-mono font-bold border border-[#D97706]/50">
                          {hz} Hz
                        </span>
                      ))}
                    </div>
                  )}
                  {selectedGrabovoiCodes.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[#F59E0B] font-semibold font-mono">Grabovoi:</span>
                      {selectedGrabovoiCodes.map((code) => (
                        <span key={code} className="px-2 py-0.5 rounded bg-white/10 text-white font-mono font-bold border border-white/20">
                          {code}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#DCFCE7] border border-[#16A34A]/50 text-[#166534]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-ping" />
                  Emissão Ativa · Tempo: {formatElapsed(elapsedSeconds)}
                </span>

                <button
                  type="button"
                  onClick={handleStartCurrentEmission}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-[#D97706] hover:bg-[#B45309] shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  Sincronizar &amp; Salvar na Central
                </button>
              </div>
            </div>

            {/* Frequency Generator */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#B45309]" />
                  <h3 className="font-serif text-base font-bold text-[#0F172A]">
                    Gerador de Frequências Sonoras (WebAudio API Nativa)
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-[#B45309]">
                  {selectedHz} Hz · {isPlaying ? 'Áudio Ativo' : 'Áudio Silencioso'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {FREQUENCY_PRESETS.map((preset) => {
                  const active = selectedHz === preset.hz;
                  return (
                    <button
                      key={preset.hz}
                      type="button"
                      onClick={() => handleFrequencyChange(preset.hz)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F172A] border-[#0F172A] text-white'
                          : 'bg-[#FAF8F5] border-[#CBD5E1] text-[#0F172A] hover:border-[#D97706]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono tabular-nums text-xs font-bold">{preset.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#F59E0B]" />}
                      </div>
                      <p className={`text-xs font-serif font-bold mt-1 ${active ? 'text-[#F59E0B]' : 'text-[#0F172A]'}`}>
                        {preset.name}
                      </p>
                      <p className={`text-[10px] mt-0.5 line-clamp-2 ${active ? 'text-slate-300' : 'text-[#64748B]'}`}>
                        {preset.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => toggleAudio(!isPlaying)}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    isPlaying
                      ? 'bg-[#B45309] text-white hover:bg-[#904d00]'
                      : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      Pausar Frequência Sonora
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-[#F59E0B]" />
                      Reproduzir {selectedHz} Hz
                    </>
                  )}
                </button>

                <div className="flex items-center gap-3 flex-1 max-w-[240px]">
                  <span className="text-xs font-medium text-[#64748B] whitespace-nowrap">Volume</span>
                  <input
                    aria-label="Volume do sintetizador"
                    type="range"
                    min={0.02}
                    max={0.5}
                    step={0.02}
                    value={volume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="w-full accent-[#D97706]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Gestão Simultânea Multi-Paciente Isolada
          </span>
          <button
            type="button"
            onClick={() => {
              toggleAudio(false);
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            Fechar Central
          </button>
        </div>
      </div>
    </div>
  );
};
