import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Ban,
  BookmarkPlus,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Columns2,
  Compass,
  Copy,
  FileText,
  Gem,
  Layers,
  Leaf,
  Lock,
  Maximize2,
  Minimize2,
  PauseCircle,
  PawPrint,
  Play,
  Radio,
  RefreshCw,
  Rows2,
  Search,
  ShieldCheck,
  Sparkles,
  Square,
  Timer,
  Trash2,
  TrendingUp,
  Volume2,
  X,
} from 'lucide-react';
import {
  BUILTIN_THERAPEUTIC_KITS,
  TherapeuticKit,
  buildKitFromCurrentProtocol,
} from '../data/therapeuticKits';
import { useLanguage } from '../i18n/LanguageContext';
import { HelpButton } from './HelpButton';
import {
  BiometerDefinition,
  ClinicalAnsaeRhenSheet,
  ClinicalSessionRecord,
  SessionMilestoneType,
} from '../types/clinical';
import {
  AntiCatharsisProtocol,
  AssessmentSnapshot,
  ChartDurationUnit,
  EnergeticRemedyEmission,
  PatientAnamnesis,
  QuantumGenerationResult,
  QuantumGeometry,
  SensitivityReading,
} from '../types/quantum';
import {
  computeChartEmissionMetrics,
  formatAngstromsBR,
  formatChartDurationLabel,
  formatInteragentDisplayLabel,
  formatRadionicBoardDisplay,
  formatTestemunho,
  getHawkinsLevelInfo,
  isPetInteragent,
  resolveCrystalForChart,
} from '../utils/antiCatharsis';
import { BUILTIN_32_BIOMETERS } from '../data/biometrosData';
import {
  BACKUP_RESTORED_EVENT,
  loadBiometerOverrides,
  loadClinicalDatabase,
  loadCustomBiometers,
  loadCustomTherapeuticKits,
  loadHiddenOfficialBiometers,
  saveClinicalDatabase,
  saveCustomBiometers,
  saveCustomTherapeuticKits,
  saveHiddenOfficialBiometers,
} from '../utils/storage';
import { solfeggioSynth } from '../utils/audioSynth';
import {
  AddPendulatedChartPanel,
  AddPendulatedChartPayload,
  PendulumIcon,
} from './AddPendulatedChartPanel';
import { CrystalChartSelector } from './CrystalChartSelector';
import { EnergeticRemedyEmitterPanel } from './EnergeticRemedyEmitterPanel';
import { BiometrosModal, resolveBiometerImageUrl } from './BiometrosModal';
import {
  CONTEXTUAL_BIOMETER_MAP,
  CONTEXT_ORDER,
  SintoniaContextKey,
  findBiometerInCatalog,
} from './SintoniaSensitiva';
import { EmissorQuanticoModal } from './EmissorQuanticoModal';

export interface SelectedTherapeutics {
  florals: string[];
  crystals: string[];
  herbs: string[];
  habits: string[];
}

interface MesaQuanticaProps {
  anamnesis: PatientAnamnesis;
  sensitivity: SensitivityReading;
  protocol: AntiCatharsisProtocol;
  aiResult: QuantumGenerationResult | null;
  isGenerating: boolean;
  generationError: string | null;
  isAnchored: boolean;
  selectedHz: number;
  ansaeSheet?: ClinicalAnsaeRhenSheet;
  sessionType?: SessionMilestoneType;
  previousSession?: ClinicalSessionRecord | null;
  selectedTherapeutics?: SelectedTherapeutics;
  chartCrystals?: Record<string, string>;
  onUpdateTherapeutics?: (updated: SelectedTherapeutics) => void;
  onConfirmChartCrystal?: (
    stageTag: 'stage1' | 'stage2' | 'single',
    geometryName: string,
    crystalName: string
  ) => void;
  onAddPendulatedChart?: (
    payload: AddPendulatedChartPayload
  ) => 'stage1' | 'stage2' | 'single' | void;
  onRemovePendulatedChart?: (
    stageTag: 'stage1' | 'stage2' | 'single',
    geometryName: string
  ) => void;
  onApplyTherapeuticKit?: (kit: TherapeuticKit) => {
    stage1Added: string[];
    stage2Added: string[];
    singleAdded: string[];
  };
  onActivateChartTimer?: (
    stageTag: 'stage1' | 'stage2' | 'single',
    geometryName: string,
    config: {
      durationValue: number;
      durationUnit: ChartDurationUnit;
      customExpiresAt?: string;
    }
  ) => void;
  onWithdrawChartEmission?: (
    stageTag: 'stage1' | 'stage2' | 'single',
    geometryName: string
  ) => void;
  energeticRemedies?: EnergeticRemedyEmission[];
  onAddEnergeticRemedy?: (remedy: EnergeticRemedyEmission) => void;
  onUpdateEnergeticRemedy?: (id: string, patch: Partial<EnergeticRemedyEmission>) => void;
  onRemoveEnergeticRemedy?: (id: string) => void;
  onRegenerateAI: () => void;
  onProcessProtocol: () => void;
  onUpdateProtocol?: (protocol: AntiCatharsisProtocol) => void;
  onSelectHz: (hz: number) => void;
  onAnchorAndCollapse: () => void;
  onGoToDocuments: () => void;
  onBackToSensitivity: () => void;
  selectedFrequencies?: number[];
  selectedGrabovoiCodes?: string[];
  onUpdateFrequencies?: (freqs: number[]) => void;
  onUpdateGrabovoiCodes?: (codes: string[]) => void;
  sessionStatus?: 'draft' | 'evaluating' | 'ready' | 'active' | 'completed';
  onActivateSession?: () => void;
  onMoveToDraft?: () => void;
  assessments?: AssessmentSnapshot[];
  onAddAssessment?: (payload: Omit<AssessmentSnapshot, 'id' | 'createdAt'>, isCompleted: boolean) => void;
  onBackToAnamnesis?: () => void;
  onConfirmChartAmplifier?: (
    stageTag: 'stage1' | 'stage2' | 'single',
    geometryName: string,
    amplificadorName: string
  ) => void;
  isStage2Transition?: boolean;
  onCompleteStage2Transition?: () => void;
}

const SOLFEGGIO_OPTIONS = [
  { hz: 432, label: '432 Hz', desc: 'Coerência Natural & Aterramento' },
  { hz: 528, label: '528 Hz', desc: 'Regeneração Celular & Reparação' },
  { hz: 741, label: '741 Hz', desc: 'Assepsia Sutil & Limpeza' },
];

const QUICK_FLORALS = [
  'Walnut (Proteção & Transições)',
  'Rescue Remedy (Estabilização Emergencial)',
  'White Chestnut (Mente Tranquila)',
  'Olive (Restauração de Exaustão)',
  'Mimulus (Coragem & Segurança)',
  'Larch (Autoconfiança)',
];

export const MesaQuantica: React.FC<MesaQuanticaProps> = ({
  anamnesis,
  sensitivity,
  protocol,
  aiResult,
  isGenerating,
  generationError,
  isAnchored,
  selectedHz,
  ansaeSheet,
  sessionType = 'Avaliação Inicial',
  previousSession,
  selectedTherapeutics,
  chartCrystals = {},
  onUpdateTherapeutics,
  onConfirmChartCrystal,
  onConfirmChartAmplifier,
  onAddPendulatedChart,
  onRemovePendulatedChart,
  onApplyTherapeuticKit,
  onActivateChartTimer,
  onWithdrawChartEmission,
  energeticRemedies = [],
  onAddEnergeticRemedy,
  onUpdateEnergeticRemedy,
  onRemoveEnergeticRemedy,
  onRegenerateAI,
  onProcessProtocol,
  onSelectHz,
  onAnchorAndCollapse,
  onGoToDocuments,
  onBackToSensitivity,
  selectedFrequencies = [],
  selectedGrabovoiCodes = [],
  onUpdateFrequencies,
  onUpdateGrabovoiCodes,
  sessionStatus,
  onActivateSession,
  onMoveToDraft,
  assessments = [],
  onAddAssessment,
  onUpdateProtocol,
  onBackToAnamnesis,
  isStage2Transition,
  onCompleteStage2Transition,
}) => {
  const { language, t } = useLanguage();
  const transitionPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isStage2Transition) {
      setActiveStageTab('stage2');
      setTimeout(() => {
        transitionPanelRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [isStage2Transition]);

  const hasActivePatient = Boolean(anamnesis && anamnesis.fullName && anamnesis.fullName.trim().length > 0);

  if (!hasActivePatient) {
    return (
      <div className="space-y-8 pb-96">
        <div className="p-8 text-center bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4 max-w-2xl mx-auto my-12">
          <div className="w-12 h-12 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-[#0F172A]">
              Mesa Radiônica &amp; Ressonância Harmônica
            </h3>
            <p className="text-xs sm:text-sm text-[#45464D]">
              Nenhum atendimento ativo selecionado. Selecione um paciente salvo ou inicie um novo atendimento na aba Anamnese para configurar a Mesa Radiônica.
            </p>
          </div>
          {onBackToAnamnesis && (
            <button
              type="button"
              onClick={onBackToAnamnesis}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer shadow-sm"
            >
              <span>Ir para Anamnese</span>
            </button>
          )}
        </div>
      </div>
    );
  }
  const architectRef = useRef<HTMLDivElement>(null);

  const allTherapistGeometries = useMemo(() => {
    const list: Array<{ geo: QuantumGeometry; stageTag: 'stage1' | 'stage2' | 'single' }> = [];
    if (protocol.stage1?.geometries) {
      protocol.stage1.geometries.forEach((g) => {
        if (g.source === 'therapist') list.push({ geo: g, stageTag: 'stage1' });
      });
    }
    if (protocol.stage2?.geometries) {
      protocol.stage2.geometries.forEach((g) => {
        if (g.source === 'therapist') list.push({ geo: g, stageTag: 'stage2' });
      });
    }
    if (protocol.singleStage?.geometries) {
      protocol.singleStage.geometries.forEach((g) => {
        if (g.source === 'therapist') list.push({ geo: g, stageTag: 'single' });
      });
    }
    return list;
  }, [protocol]);

  const activationCardRef = useRef<HTMLDivElement>(null);
  const [activeAssessmentType, setActiveAssessmentType] = useState<'progress' | 'post_treatment' | null>(null);
  const [modalBovis, setModalBovis] = useState<number>(sensitivity.bovis || 8000);
  const [modalHawkins, setModalHawkins] = useState<string>(String(sensitivity.hawkins || 350));
  const [modalAuricProtection, setModalAuricProtection] = useState<number>(sensitivity.auricProtection || 85);
  const [modalSubtleBodiesBalanced, setModalSubtleBodiesBalanced] = useState<boolean>(false);
  const [modalChakrasBalanced, setModalChakrasBalanced] = useState<boolean>(false);
  const [modalNotes, setModalNotes] = useState<string>('');
  const [selectedKitIdsForMulti, setSelectedKitIdsForMulti] = useState<string[]>([]);
  const [appliedKitIds, setAppliedKitIds] = useState<string[]>([]);
  const [kitAddedMessage, setKitAddedMessage] = useState<string | null>(null);

  const [activeStageTab, setActiveStageTab] = useState<'stage1' | 'rest' | 'stage2'>(
    protocol.mode === 'escalonado' ? 'stage1' : 'stage2'
  );
  const [suggestionsRequested, setSuggestionsRequested] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.25);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedTestimonyIdx, setCopiedTestimonyIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [isBenchPrintModalOpen, setIsBenchPrintModalOpen] = useState<boolean>(false);

  const handleTriggerBenchPrint = () => {
    document.body.classList.add('printing-bench-panel');
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 150);
    });
  };

  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.classList.remove('printing-bench-panel');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      document.body.classList.remove('printing-bench-panel');
    };
  }, []);

  const [localTherapeutics, setLocalTherapeutics] = useState<SelectedTherapeutics>(
    selectedTherapeutics || { florals: [], crystals: [], herbs: [], habits: [] }
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Live clock for chart countdowns on Mesa
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Therapeutic Kits state
  const [customKits, setCustomKits] = useState<TherapeuticKit[]>(() =>
    loadCustomTherapeuticKits()
  );
  const [isKitsOpen, setIsKitsOpen] = useState<boolean>(true);
  const [selectedKitId, setSelectedKitId] = useState<string>(BUILTIN_THERAPEUTIC_KITS[0].id);
  const [kitFeedback, setKitFeedback] = useState<string | null>(null);
  const [isSaveKitFormOpen, setIsSaveKitFormOpen] = useState<boolean>(false);
  const [newKitName, setNewKitName] = useState<string>('');
  const [newKitFocus, setNewKitFocus] = useState<string>('');

  // Chart timer inline editor state
  const [timerEditorKey, setTimerEditorKey] = useState<string | null>(null);
  const [timerMode, setTimerMode] = useState<'duration' | 'datetime'>('duration');
  const [timerValue, setTimerValue] = useState<number>(72);
  const [timerUnit, setTimerUnit] = useState<ChartDurationUnit>('horas');
  const [timerCustomEnd, setTimerCustomEnd] = useState<string>('');

  // Interactive Biometers Dock state
  const [customBiometers, setCustomBiometers] = useState<BiometerDefinition[]>(() =>
    loadCustomBiometers()
  );
  const [hiddenOfficialBiometers, setHiddenOfficialBiometers] = useState<string[]>(() =>
    loadHiddenOfficialBiometers()
  );
  const [biometerOverrides, setBiometerOverrides] = useState<Record<string, { items?: string[] }>>(() =>
    loadBiometerOverrides()
  );
  const [isDockMinimized, setIsDockMinimized] = useState<boolean>(false);
  const [activeDockContext, setActiveDockContext] = useState<SintoniaContextKey>('causes_triage');
  const [selectedDockBiometerId, setSelectedDockBiometerId] = useState<string>('bio-06');
  const [isDockSectorsDrawerOpen, setIsDockSectorsDrawerOpen] = useState<boolean>(false);
  const [dockSelectedSectorIndices, setDockSelectedSectorIndices] = useState<number[]>([]);
  const [dockSectorSearchQuery, setDockSectorSearchQuery] = useState<string>('');
  const [dockCustomComplement, setDockCustomComplement] = useState<string>('');
  const [dockViewMode, setDockViewMode] = useState<'full' | 'half-1' | 'half-2'>('full');
  const [dockSplitOrientation, setDockSplitOrientation] = useState<'lr' | 'tb'>('lr');
  const [isBiometersOpen, setIsBiometersOpen] = useState<boolean>(false);
  const [biometersInitialCategory, setBiometersInitialCategory] = useState<string>('Todos');
  const [dockRecordedNotice, setDockRecordedNotice] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [dockImgError, setDockImgError] = useState<boolean>(false);
  const [dockImgFallbackTried, setDockImgFallbackTried] = useState<boolean>(false);
  const [dockNaturalSize, setDockNaturalSize] = useState<{ width: number; height: number }>({
    width: 800,
    height: 800,
  });
  const [dockStageWidth, setDockStageWidth] = useState<number>(400);

  const [isEmissorModalOpen, setIsEmissorModalOpen] = useState<boolean>(false);

  // Copiloto IA & Deliberação Clínica (Pré-Ativação) state
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(true);
  const [copilotMessages, setCopilotMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; suggestedAction?: string }>>([]);
  const [copilotInput, setCopilotInput] = useState<string>('');
  const [isCopilotLoading, setIsCopilotLoading] = useState<boolean>(false);
  const [protocolNotes, setProtocolNotes] = useState<string>('');
  const [isListeningCopilot, setIsListeningCopilot] = useState<boolean>(false);
  const [copilotNoteFeedback, setCopilotNoteFeedback] = useState<string | null>(null);
  const recognitionCopilotRef = useRef<any>(null);

  const handleSendCopilotMessage = async () => {
    if (!copilotInput.trim() || isCopilotLoading) return;
    const userMsg = copilotInput.trim();
    setCopilotInput('');
    const newMessages = [...copilotMessages, { role: 'user' as const, content: userMsg }];
    setCopilotMessages(newMessages);
    setIsCopilotLoading(true);

    try {
      const res = await fetch('/api/mesa/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anamnesis,
          sensitivity,
          protocol,
          chatHistory: copilotMessages,
          userMessage: userMsg,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao consultar Copiloto IA.');
      setCopilotMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: data.response || 'Sem resposta da IA.',
          suggestedAction: data.suggestedAction || '',
        },
      ]);
    } catch (err: any) {
      setCopilotMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: `Erro: ${err.message || 'Falha na comunicação com o Copiloto IA.'}`,
        },
      ]);
    } finally {
      setIsCopilotLoading(false);
    }
  };

  const handleToggleCopilotMic = () => {
    const SpeechAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechAPI) {
      alert(language === 'pt' ? 'Reconhecimento de voz não suportado neste navegador.' : 'Speech recognition not supported.');
      return;
    }
    if (isListeningCopilot) {
      try {
        recognitionCopilotRef.current?.stop();
      } catch {}
      setIsListeningCopilot(false);
      return;
    }

    try {
      const rec = new SpeechAPI();
      rec.lang = language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : 'pt-BR';
      rec.continuous = true;
      rec.interimResults = true;
      recognitionCopilotRef.current = rec;

      rec.onresult = (e: any) => {
        let final = '';
        for (let i = e.resultIndex; i < e.results.length; ++i) {
          const part = e.results[i][0]?.transcript || '';
          if (e.results[i].isFinal) final += part + ' ';
        }
        if (final.trim()) {
          setCopilotInput((prev) => (prev ? `${prev.trim()} ` : '') + final.trim());
        }
      };

      rec.onerror = () => {
        setIsListeningCopilot(false);
      };

      rec.onend = () => {
        setIsListeningCopilot(false);
      };

      rec.start();
      setIsListeningCopilot(true);
    } catch {
      setIsListeningCopilot(false);
    }
  };

  const handleIncorporateNote = (textToIncorporate: string) => {
    if (!textToIncorporate.trim()) return;
    setProtocolNotes((prev) => (prev ? `${prev.trim()}\n\n• ${textToIncorporate.trim()}` : `• ${textToIncorporate.trim()}`));
    setCopilotNoteFeedback(language === 'pt' ? '✓ Incorporado às notas do protocolo!' : language === 'en' ? '✓ Incorporated into protocol notes!' : '✓ ¡Incorporado a las notas del protocolo!');
    setTimeout(() => setCopilotNoteFeedback(null), 3500);
  };


  const allActiveGeometries = useMemo(() => {
    if (protocol.mode === 'escalonado') {
      return [
        ...(protocol.stage1?.geometries || []),
        ...(protocol.stage2?.geometries || []),
      ];
    }
    return protocol.singleStage?.geometries || [];
  }, [protocol]);

  const dockStageRef = useRef<HTMLDivElement | null>(null);

  const allCatalogBiometers = useMemo(() => {
    const hiddenSet = new Set(hiddenOfficialBiometers);
    const officialFiltered = BUILTIN_32_BIOMETERS.filter((b) => !hiddenSet.has(b.id));
    return [...officialFiltered, ...customBiometers];
  }, [hiddenOfficialBiometers, customBiometers]);

  const totalBiometers = allCatalogBiometers.length;

  const petsBiometers = useMemo(
    () =>
      allCatalogBiometers.filter(
        (b) =>
          b.category === 'Saúde Animal / PETS' ||
          /\b(pet|pets|animal|animais|cao|cachorro|gato|felino|vet)\b/i.test(b.name)
      ),
    [allCatalogBiometers]
  );

  const nonPetsBiometers = useMemo(
    () => allCatalogBiometers.filter((b) => !petsBiometers.includes(b)),
    [allCatalogBiometers, petsBiometers]
  );

  const activeContextConfig = CONTEXTUAL_BIOMETER_MAP[activeDockContext] || CONTEXTUAL_BIOMETER_MAP.causes_triage;

  const activeDockBiometer = useMemo(() => {
    const found = allCatalogBiometers.find((b) => b.id === selectedDockBiometerId);
    if (found) return found;
    return (
      findBiometerInCatalog(allCatalogBiometers, activeContextConfig.primaryHints, activeContextConfig.fallbackIds) ||
      allCatalogBiometers[0] ||
      BUILTIN_32_BIOMETERS[0]
    );
  }, [allCatalogBiometers, selectedDockBiometerId, activeContextConfig]);

  useEffect(() => {
    if (activeDockBiometer && activeDockBiometer.id !== selectedDockBiometerId) {
      setSelectedDockBiometerId(activeDockBiometer.id);
    }
  }, [activeDockBiometer, selectedDockBiometerId]);

  const activateDockContext = (ctxKey: SintoniaContextKey) => {
    setActiveDockContext(ctxKey);
    const cfg = CONTEXTUAL_BIOMETER_MAP[ctxKey];
    if (cfg) {
      const bio = findBiometerInCatalog(allCatalogBiometers, cfg.primaryHints, cfg.fallbackIds);
      if (bio) {
        setSelectedDockBiometerId(bio.id);
      }
    }
  };

  const shortcutBiometers = useMemo(() => {
    return activeContextConfig.shortcutHints.map((sc) => {
      const bio = findBiometerInCatalog(allCatalogBiometers, sc.hints, sc.fallbackIds) || activeDockBiometer;
      return { label: sc.label, bio };
    });
  }, [activeContextConfig, allCatalogBiometers, activeDockBiometer]);

  const activeDockResolvedImgUrl = useMemo(() => {
    if (!activeDockBiometer) return '';
    const ov = biometerOverrides[activeDockBiometer.id] as any;
    if (ov?.imageUrl) return ov.imageUrl;
    return resolveBiometerImageUrl(activeDockBiometer.imageUrl);
  }, [activeDockBiometer, biometerOverrides]);

  const dockIsCircularImage = useMemo(() => {
    if (!activeDockResolvedImgUrl) return false;
    const lower = activeDockResolvedImgUrl.toLowerCase();
    return (
      lower.includes('bovis') ||
      lower.includes('circ') ||
      lower.includes('dial') ||
      lower.includes('bio-02') ||
      lower.includes('bio-10') ||
      lower.includes('bio-17') ||
      lower.includes('bio-23') ||
      lower.includes('bio-48')
    );
  }, [activeDockResolvedImgUrl]);

  const toggleExpandedSafe = (expand: boolean) => {
    setIsExpanded(expand);
    if (!expand) {
      setDockImgError(false);
      setDockImgFallbackTried(false);
    }
  };

  const witnessNameDisplay = anamnesis.fullName || 'Consultunde';
  const witnessBirthDisplay = anamnesis.birthDate || '';

  const handleCycleDockViewMode = () => {
    setDockViewMode((prev) => {
      if (prev === 'full') return 'half-1';
      if (prev === 'half-1') return 'half-2';
      return 'full';
    });
  };

  useEffect(() => {
    const el = dockStageRef.current;
    if (!el) return;
    const updateW = () => {
      const w = el.clientWidth;
      if (w > 0) setDockStageWidth(w);
    };
    updateW();
    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(updateW);
    obs.observe(el);
    return () => obs.disconnect();
  }, [isDockMinimized, isExpanded, activeDockBiometer?.id]);

  const dockHalfScanMetrics = useMemo(() => {
    const aspect =
      dockNaturalSize && dockNaturalSize.width > 0 && dockNaturalSize.height > 0
        ? dockNaturalSize.width / dockNaturalSize.height
        : 1;
    const availableW = Math.max(220, dockStageWidth - 16);
    const scale = 1.85;

    if (dockSplitOrientation === 'lr') {
      const maxFrameH = dockStageWidth >= 520 ? 340 : 260;
      const baseW = Math.min(availableW, (maxFrameH / scale) * aspect);
      const baseH = baseW / aspect;
      return {
        scale,
        baseW,
        baseH,
        frameW: baseW,
        frameH: baseH * scale,
        tx: dockViewMode === 'half-1' ? '41%' : dockViewMode === 'half-2' ? '-41%' : '0%',
        ty: '0%',
      };
    }

    const maxBaseH = dockStageWidth >= 520 ? 240 : 180;
    const idealBaseW = availableW / scale;
    const minReadableBaseW = Math.min(220, availableW);
    const baseW = Math.max(minReadableBaseW, Math.min(idealBaseW, maxBaseH * aspect));
    const baseH = baseW / aspect;
    return {
      scale,
      baseW,
      baseH,
      frameW: baseW * scale,
      frameH: baseH,
      tx: '0%',
      ty: dockViewMode === 'half-1' ? '41%' : dockViewMode === 'half-2' ? '-41%' : '0%',
    };
  }, [dockNaturalSize, dockStageWidth, dockSplitOrientation, dockViewMode]);

  const handlePranchaTouchEnd = (e: React.TouchEvent, expandTarget: boolean) => {
    if (e.changedTouches.length === 1) {
      const now = Date.now();
      const last = (window as any).__lastPranchaTouch || 0;
      if (now - last < 350) {
        toggleExpandedSafe(expandTarget);
      }
      (window as any).__lastPranchaTouch = now;
    }
  };

  const handleRecordBiometerReading = (bio: BiometerDefinition, selectedItem: string) => {
    if (!ansaeSheet) return;
    const nextReadings = [
      {
        biometerId: bio.id,
        biometerName: bio.name,
        selectedItem,
        recordedAt: new Date().toISOString(),
      },
      ...ansaeSheet.biometerReadings.filter((r) => r.biometerId !== bio.id),
    ];
    ansaeSheet.biometerReadings = nextReadings;
    const db = loadClinicalDatabase() as Record<string, any>;
    if (db[anamnesis.fullName]) {
      db[anamnesis.fullName].ansaeRhen = ansaeSheet;
      saveClinicalDatabase(db as any);
    }
  };

  const handleSendSelectedAsPendulatedChart = () => {
    const ov = biometerOverrides[activeDockBiometer.id];
    const items = ov?.items && ov.items.length > 0 ? ov.items : activeDockBiometer.items;
    const names = dockSelectedSectorIndices.map((i) => items[i]).filter(Boolean);
    let combined = names.join(', ');
    if (dockCustomComplement.trim()) {
      combined = combined ? `${combined} | Obs: ${dockCustomComplement.trim()}` : dockCustomComplement.trim();
    }
    const geometryName = `Prancha / Biômetro: ${activeDockBiometer.name}`;
    const role = combined ? `Achados pendulados: ${combined}` : `Leitura aferida no biômetro ${activeDockBiometer.name}`;
    const customFocus = combined || activeDockBiometer.name;

    const payload: AddPendulatedChartPayload = {
      geometry: {
        name: geometryName,
        category: 'regeneracao',
        role: role,
        durationHint: protocol.mode === 'escalonado' ? '48h - 72h' : '72h',
        source: 'therapist',
        customFocus: customFocus,
        durationValue: 72,
        durationUnit: 'horas',
      },
      stageTag: protocol.mode === 'escalonado' ? (activeStageTab === 'stage2' ? 'stage2' : 'stage1') : 'single',
      crystalName: 'Nenhum',
    };

    const target = onAddPendulatedChart?.(payload);
    if (target === 'stage1' || target === 'stage2') {
      setActiveStageTab(target);
    }
    setDockRecordedNotice(`✓ Gráfico pendulado "${activeDockBiometer.name}" enviado com sucesso!`);
    setDockSelectedSectorIndices([]);
    setDockCustomComplement('');
    setIsDockSectorsDrawerOpen(false);
    setTimeout(() => setDockRecordedNotice(null), 4000);
  };

  const allKits = useMemo(
    () => [...BUILTIN_THERAPEUTIC_KITS, ...customKits],
    [customKits]
  );

  useEffect(() => {
    const refreshKits = () => setCustomKits(loadCustomTherapeuticKits());
    window.addEventListener(BACKUP_RESTORED_EVENT, refreshKits);
    return () => window.removeEventListener(BACKUP_RESTORED_EVENT, refreshKits);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedTherapeutics) {
      setLocalTherapeutics(selectedTherapeutics);
    }
  }, [selectedTherapeutics]);

  useEffect(() => {
    setActiveStageTab(protocol.mode === 'escalonado' ? 'stage1' : 'stage2');
  }, [protocol.mode]);

  useEffect(() => {
    return () => {
      solfeggioSynth.stop();
    };
  }, []);

  useEffect(() => {
    if (!isAudioPlaying) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, canvas.height / 2);
          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();
        }
      }
      return;
    }

    let rafId = 0;
    const buffer = new Uint8Array(new ArrayBuffer(128));

    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx && solfeggioSynth.getWaveformData(buffer)) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#D97706';
          ctx.beginPath();

          const sliceWidth = canvas.width / buffer.length;
          let x = 0;
          for (let i = 0; i < buffer.length; i++) {
            const v = buffer[i] / 128.0;
            const y = (v * canvas.height) / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            x += sliceWidth;
          }
          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isAudioPlaying]);

  const handleToggleAudio = () => {
    if (isAudioPlaying) {
      solfeggioSynth.stop();
      setIsAudioPlaying(false);
    } else {
      solfeggioSynth.start(selectedHz, volume);
      setIsAudioPlaying(true);
    }
  };

  const handleHzChange = (hz: number) => {
    onSelectHz(hz);
    if (isAudioPlaying) {
      solfeggioSynth.setFrequency(hz);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    solfeggioSynth.setVolume(vol);
  };

  const handleCopyCommand = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const toggleTherapeutic = (key: keyof SelectedTherapeutics, value: string) => {
    const current = localTherapeutics[key];
    const nextList = current.includes(value)
      ? current.filter((x) => x !== value)
      : [...current, value];
    const nextState: SelectedTherapeutics = {
      ...localTherapeutics,
      [key]: nextList,
    };
    setLocalTherapeutics(nextState);
    onUpdateTherapeutics?.(nextState);
  };

  const imbalancedOrgans = useMemo(
    () =>
      (ansaeSheet?.organs || []).filter(
        (o) =>
          o.isImbalanced ||
          (typeof o.healthEnergyAngstroms === 'number' && o.healthEnergyAngstroms < 6500)
      ),
    [ansaeSheet]
  );

  const alertSystems = useMemo(
    () =>
      (ansaeSheet?.systems || []).filter(
        (s) =>
          s.isImbalanced ||
          (typeof s.healthEnergyAngstroms === 'number' && s.healthEnergyAngstroms < 6500)
      ),
    [ansaeSheet]
  );

  const imbalancedChakras = useMemo(
    () => (ansaeSheet?.chakras || []).filter((c) => c.status !== 'Normal'),
    [ansaeSheet]
  );

  const hawkinsInfo = getHawkinsLevelInfo(sensitivity.hawkins);
  const fallbackTestemunho = formatTestemunho(anamnesis);

  const selectedKit = useMemo(
    () => allKits.find((k) => k.id === selectedKitId) || allKits[0],
    [allKits, selectedKitId]
  );

  const getKitSuccessMessage = (names: string, lang: string) => {
    if (lang === 'en') {
      return `✓ ${names} applied to the board with Anti-Catharsis routing and kinetic commands generated!`;
    }
    if (lang === 'es') {
      return `✓ ${names} aplicado(s) a la mesa con enrutamiento Anti-Catarsis y comandos cuánticos generados!`;
    }
    return `✓ ${names} aplicado(s) à mesa com roteamento Anti-Catarse e comandos cinéticos gerados!`;
  };

  const handleApplySingleKit = (kit: TherapeuticKit) => {
    if (!onApplyTherapeuticKit) return;
    const summary = onApplyTherapeuticKit(kit);
    setAppliedKitIds((prev) => (prev.includes(kit.id) ? prev : [...prev, kit.id]));

    if (protocol.mode === 'escalonado' && summary.stage1Added.length > 0) {
      setActiveStageTab('stage1');
    }

    const msg = getKitSuccessMessage(kit.name, language);
    setKitAddedMessage(msg);
    setTimeout(() => setKitAddedMessage(null), 7000);
  };

  const handleApplySelectedKits = () => {
    if (!onApplyTherapeuticKit || selectedKitIdsForMulti.length === 0) return;
    const kitsToApply = allKits.filter((k) => selectedKitIdsForMulti.includes(k.id));
    if (kitsToApply.length === 0) return;

    const appliedNames: string[] = [];
    let hasStage1 = false;
    for (const kit of kitsToApply) {
      const summary = onApplyTherapeuticKit(kit);
      appliedNames.push(kit.name);
      setAppliedKitIds((prev) => (prev.includes(kit.id) ? prev : [...prev, kit.id]));
      if (summary.stage1Added.length > 0) hasStage1 = true;
    }

    if (protocol.mode === 'escalonado' && hasStage1) {
      setActiveStageTab('stage1');
    }

    const joinedNames = appliedNames.join(' + ');
    const msg = getKitSuccessMessage(joinedNames, language);
    setKitAddedMessage(msg);
    setSelectedKitIdsForMulti([]);
    setTimeout(() => setKitAddedMessage(null), 7000);
  };

  const handleApplyKitClick = (kit: TherapeuticKit) => {
    handleApplySingleKit(kit);
  };

  const handleSaveCurrentProtocolAsKit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKitName.trim()) return;
    const built = buildKitFromCurrentProtocol(
      newKitName,
      newKitFocus || anamnesis.therapeuticFocus || 'Protocolo clínico personalizado',
      protocol
    );
    const updated = [...customKits, built];
    saveCustomTherapeuticKits(updated);
    setCustomKits(updated);
    setSelectedKitId(built.id);
    setNewKitName('');
    setNewKitFocus('');
    setIsSaveKitFormOpen(false);
    setKitFeedback(`Kit personalizado "${built.name}" salvo com ${built.charts.length} gráfico(s).`);
    setTimeout(() => setKitFeedback(null), 5000);
  };

  const handleDeleteCustomKit = (kitId: string) => {
    const updated = customKits.filter((k) => k.id !== kitId);
    saveCustomTherapeuticKits(updated);
    setCustomKits(updated);
    if (selectedKitId === kitId) {
      setSelectedKitId(BUILTIN_THERAPEUTIC_KITS[0].id);
    }
  };

  const openTimerEditor = (
    stageTag: 'stage1' | 'stage2' | 'single',
    geo: QuantumGeometry
  ) => {
    const key = `${stageTag}::${geo.name}`;
    if (timerEditorKey === key) {
      setTimerEditorKey(null);
      return;
    }
    setTimerEditorKey(key);
    setTimerMode('duration');
    if (geo.durationValue && geo.durationUnit) {
      setTimerValue(geo.durationValue);
      setTimerUnit(geo.durationUnit);
    } else if (geo.category === 'assepsia' || geo.category === 'protecao') {
      setTimerValue(72);
      setTimerUnit('horas');
    } else {
      setTimerValue(7);
      setTimerUnit('dias');
    }
    const defaultEnd = new Date(Date.now() + 72 * 3600 * 1000);
    const localIso = new Date(defaultEnd.getTime() - defaultEnd.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setTimerCustomEnd(localIso);
  };

  const renderGeometryCard = (
    geo: QuantumGeometry,
    stageTag: 'stage1' | 'stage2' | 'single'
  ) => {
    const isTherapist = geo.source === 'therapist';
    const editorKey = `${stageTag}::${geo.name}`;
    const isEditorOpen = timerEditorKey === editorKey;
    const metrics = computeChartEmissionMetrics(geo, nowMs);

    const statusBadgeClass =
      metrics.status === 'expired'
        ? 'bg-[#DC2626]/10 border-[#DC2626]/40 text-[#991B1B]'
        : metrics.status === 'warning'
        ? 'bg-[#FEF3C7] border-[#D97706]/50 text-[#92400E]'
        : metrics.status === 'active'
        ? 'bg-[#DCFCE7] border-[#16A34A]/40 text-[#166534]'
        : 'bg-white border-[#E2E8F0] text-[#64748B]';

    const dotClass =
      metrics.status === 'expired'
        ? 'bg-[#DC2626] animate-pulse'
        : metrics.status === 'warning'
        ? 'bg-[#D97706]'
        : metrics.status === 'active'
        ? 'bg-[#16A34A]'
        : 'bg-[#94A3B8]';

    const barClass =
      metrics.status === 'expired'
        ? 'bg-[#DC2626]'
        : metrics.status === 'warning'
        ? 'bg-[#D97706]'
        : 'bg-[#16A34A]';

    return (
      <div
        key={geo.id || geo.name}
        className={`p-4 rounded-lg bg-[#FAF8F5] border space-y-2 ${
          isTherapist ? 'border-[#0F172A]/40 shadow-sm' : 'border-[#E2E8F0]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-serif text-sm font-bold text-[#0F172A]">{geo.name}</span>
              {isTherapist ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0F172A] text-white text-[10px] font-semibold">
                  <PendulumIcon className="w-3 h-3 text-[#F59E0B]" />
                  Pendulado pelo Terapeuta
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#64748B] text-[10px] font-medium">
                  Sugestão do Motor
                </span>
              )}
            </div>
            {geo.customFocus && (
              <p className="text-[11px] font-semibold text-[#B45309]">
                Foco específico: {geo.customFocus}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-mono text-[#B45309] font-semibold bg-[#FEF3C7] px-2 py-0.5 rounded border border-[#D97706]/30">
              ⏱️ {geo.durationValue ? `${geo.durationValue} ${geo.durationUnit || 'horas'}` : (geo.durationHint || 'Padrão')}
            </span>
            {isTherapist && onRemovePendulatedChart && (
              <button
                type="button"
                onClick={() => onRemovePendulatedChart(stageTag, geo.name)}
                aria-label={`Remover gráfico ${geo.name}`}
                title="Remover gráfico adicionado manualmente"
                className="p-1 text-[#64748B] hover:text-[#BA1A1A] hover:bg-white rounded cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-[#45464D] leading-relaxed">{geo.role}</p>

        <CrystalChartSelector
          geometryName={geo.name}
          anchoredCrystal={resolveCrystalForChart(chartCrystals, stageTag, geo.name)}
          anchoredAmplificador={geo.anchoredAmplificador || ''}
          onConfirmCrystal={(crystal) =>
            onConfirmChartCrystal?.(stageTag, geo.name, crystal)
          }
          onConfirmAmplificador={(amp) =>
            onConfirmChartAmplifier?.(stageTag, geo.name, amp)
          }
        />

        {/* Controle Temporal na Mesa */}
        <div className="pt-2 border-t border-[#E2E8F0]/80 space-y-2">
          {(metrics.hasTimer || metrics.status === 'withdrawn') && (
            <div className={`p-2.5 rounded-md border text-[11px] space-y-1.5 ${statusBadgeClass}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
                  {metrics.statusLabel}
                </span>
                {metrics.hasTimer && metrics.status !== 'withdrawn' && (
                  <span className="font-mono tabular-nums font-bold">
                    {metrics.countdownText}
                  </span>
                )}
              </div>

              {metrics.hasTimer && metrics.status !== 'withdrawn' && (
                <>
                  <div className="h-1.5 w-full bg-white/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                      style={{ width: `${metrics.progressPercent}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] opacity-90 font-mono tabular-nums">
                    <span>
                      Prazo: {formatChartDurationLabel(geo.durationValue, geo.durationUnit)}
                    </span>
                    {geo.expiresAt && (
                      <span>
                        Retirada: {new Date(geo.expiresAt).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                </>
              )}

              {metrics.status === 'withdrawn' && geo.withdrawnAt && (
                <p className="text-[10px] font-mono">
                  Retirada em{' '}
                  {new Date(geo.withdrawnAt).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            {onActivateChartTimer && (
              <button
                type="button"
                onClick={() => openTimerEditor(stageTag, geo)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:border-[#D97706] hover:text-[#B45309] transition-colors cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5 text-[#B45309]" />
                {metrics.hasTimer && metrics.status !== 'withdrawn'
                  ? 'Reconfigurar Cronômetro'
                  : 'Ativar Cronômetro na Mesa'}
              </button>
            )}

            {metrics.hasTimer &&
              metrics.status !== 'withdrawn' &&
              onWithdrawChartEmission && (
                <button
                  type="button"
                  onClick={() => onWithdrawChartEmission(stageTag, geo.name)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#166534] bg-white border border-[#16A34A]/40 rounded-md hover:bg-[#DCFCE7] transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Registrar Retirada
                </button>
              )}
          </div>

          {isEditorOpen && onActivateChartTimer && (
            <div className="p-3 rounded-lg bg-white border border-[#D97706]/40 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-[#B45309]" />
                  Tempo de Emissão na Mesa
                </span>
                <div className="inline-flex rounded border border-[#E2E8F0] p-0.5 bg-[#FAF8F5]">
                  <button
                    type="button"
                    onClick={() => setTimerMode('duration')}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded cursor-pointer ${
                      timerMode === 'duration'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#64748B]'
                    }`}
                  >
                    Duração
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimerMode('datetime')}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded cursor-pointer ${
                      timerMode === 'datetime'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#64748B]'
                    }`}
                  >
                    Data/Hora Final
                  </button>
                </div>
              </div>

              {timerMode === 'duration' ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={timerValue}
                      onChange={(e) => setTimerValue(Math.max(1, Number(e.target.value) || 1))}
                      aria-label="Quantidade de tempo"
                      className="w-20 px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F5] border border-[#CBD5E1] rounded text-[#0F172A]"
                    />
                    <select
                      value={timerUnit}
                      onChange={(e) => setTimerUnit(e.target.value as ChartDurationUnit)}
                      aria-label="Unidade de tempo"
                      className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded text-[#0F172A]"
                    >
                      <option value="minutos">Minutos</option>
                      <option value="horas">Horas</option>
                      <option value="dias">Dias</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '30 min', v: 30, u: 'minutos' as const },
                      { label: '24h', v: 24, u: 'horas' as const },
                      { label: '48h', v: 48, u: 'horas' as const },
                      { label: '72h', v: 72, u: 'horas' as const },
                      { label: '7 dias', v: 7, u: 'dias' as const },
                      { label: '10 dias', v: 10, u: 'dias' as const },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setTimerValue(preset.v);
                          setTimerUnit(preset.u);
                        }}
                        className="px-2 py-0.5 text-[10px] font-mono bg-[#FAF8F5] border border-[#E2E8F0] rounded hover:border-[#D97706] cursor-pointer text-[#45464D]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-medium text-[#64748B] mb-1">
                    Definir data/hora final para retirada
                  </label>
                  <input
                    type="datetime-local"
                    value={timerCustomEnd}
                    onChange={(e) => setTimerCustomEnd(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F5] border border-[#CBD5E1] rounded text-[#0F172A]"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTimerEditorKey(null)}
                  className="px-2.5 py-1 text-[11px] font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (timerMode === 'datetime' && timerCustomEnd) {
                      onActivateChartTimer(stageTag, geo.name, {
                        durationValue: timerValue,
                        durationUnit: timerUnit,
                        customExpiresAt: timerCustomEnd,
                      });
                    } else {
                      onActivateChartTimer(stageTag, geo.name, {
                        durationValue: timerValue,
                        durationUnit: timerUnit,
                      });
                    }
                    setTimerEditorKey(null);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-white bg-[#0F172A] rounded hover:bg-[#1E293B] cursor-pointer"
                >
                  <Clock className="w-3 h-3 text-[#F59E0B]" />
                  Iniciar Contagem na Mesa
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-8 ${isDockMinimized ? 'pb-24' : 'pb-96'}`}>
      {sessionStatus !== 'active' ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-900 shadow-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="text-xs sm:text-sm font-medium">
              {t.dashboard.evaluationDraftBanner}
            </div>
          </div>
          <button
            type="button"
            onClick={() => activationCardRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="text-xs font-semibold text-[#B45309] hover:text-[#92400E] underline underline-offset-2 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
          >
            {t.dashboard.goToActivation}
          </button>
        </div>
      ) : (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-900 text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Atendimento ativo na Sala Quântica com ressonância em andamento.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveAssessmentType('progress')}
              className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-white border border-indigo-300 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 shadow-xs"
            >
              {t.dashboard.registerReassessment}
            </button>
            <button
              type="button"
              onClick={() => setActiveAssessmentType('post_treatment')}
              className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 shadow-xs"
            >
              {t.dashboard.postTreatmentEvaluation}
            </button>
            <button
              type="button"
              onClick={onMoveToDraft}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
            >
              ⏸ {t.dashboard.moveToDraft}
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-[#B45309]">
            Etapa Clínica 03 · Mesa Radiônica & Ressonância Harmônica · {sessionType}
            {isPetInteragent(anamnesis) ? ' · PET' : ''}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-light text-[#0F172A]">
            {formatInteragentDisplayLabel(anamnesis)}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="font-mono tabular-nums text-[#0F172A] font-semibold">
              {sensitivity.bovis.toLocaleString('pt-BR')} Å
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Hawkins:{' '}
              {sensitivity.hawkins !== hawkinsInfo.hz
                ? `${sensitivity.hawkins} Hz → `
                : ''}
              {hawkinsInfo.fullLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>Aura {sensitivity.auricProtection}%</span>
            <span aria-hidden="true">·</span>
            <span>Foco: {anamnesis.therapeuticFocus}</span>
          </div>
        </div>

        {isPetInteragent(anamnesis) && (
          <div className="w-full p-3 rounded-xl bg-[#FFFBEB] border border-[#D97706]/40 text-xs text-[#92400E] flex items-center gap-2 mt-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#B45309]" />
            <span>
              {language === 'pt'
                ? '⚠️ Aviso de Segurança Pet: Não deixe cristais ou pêndulos soltos ao alcance do animal. Cuidado com óleos essenciais e aromaterapia (especialmente tóxicos para gatos).'
                : language === 'en'
                ? '⚠️ Pet Safety Notice: Do not leave loose crystals or pendulums within the animal\'s reach. Exercise caution with essential oils and aromatherapy (especially toxic to cats).'
                : '⚠️ Aviso de Seguridad Pet: No deje cristales o péndulos sueltos al alcance del animal. Cuidado con aceites esenciales y aromaterapia (especialmente tóxicos para gatos).'}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBackToSensitivity}
            className="px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap"
          >
            Recalibrar Ficha ANSAE
          </button>
          <button
            type="button"
            onClick={onRegenerateAI}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#B45309] bg-white border border-[#D97706] rounded-lg hover:bg-[#D97706]/5 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Sintetizando IA...' : 'Regerar Diagnóstico Cruzado IA'}
          </button>
        </div>
      </section>

      {/* Dock Fixo no Rodapé da Mesa Radiônica (fixed bottom-0) */}
      <section className={`fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#D97706] shadow-[0_-12px_36px_rgba(15,23,42,0.3)] transition-all duration-300 ${!isDockMinimized ? 'max-h-[72vh] overflow-y-auto bg-white text-[#0F172A]' : 'bg-[#0F172A] text-white'}`}>
        {isDockMinimized ? (
          <div className="px-4 py-2.5 max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Compass className="w-5 h-5 text-[#F59E0B] shrink-0 animate-pulse" />
              <div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-[#F59E0B]">
                  Dock de Biômetros Interativo · Mesa Radiônica
                </p>
                <p className="text-xs sm:text-sm font-serif font-bold truncate text-white">
                  Ativo: {String(activeDockBiometer.number).padStart(2, '0')}. {activeDockBiometer.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsDockMinimized(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D97706] hover:bg-[#B45309] text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shadow"
              >
                <ChevronUp className="w-4 h-4 text-white" />
                Maximizar Biômetro
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col bg-white max-w-7xl mx-auto">
            {/* Top Bar: Context Selector, Shortcuts, Selectors & Pin/Collapse Button */}
            <div className="px-3 sm:px-5 py-2 bg-[#0F172A] text-white flex items-center justify-between gap-2 flex-nowrap overflow-x-auto">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Compass className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <select
                  aria-label="Seção contextual de biômetros"
                  value={activeDockContext}
                  onChange={(e) => activateDockContext(e.target.value as SintoniaContextKey)}
                  className="px-2 py-1 text-[11px] font-semibold bg-[#D97706]/25 text-[#F59E0B] border border-[#D97706]/50 rounded focus:outline-none cursor-pointer"
                >
                  {CONTEXT_ORDER.map((key) => (
                    <option key={key} value={key} className="bg-[#0F172A] text-white">
                      {CONTEXTUAL_BIOMETER_MAP[key].shortLabel}
                    </option>
                  ))}
                </select>

                <span className="font-serif text-xs sm:text-sm font-bold text-white truncate">
                  {String(activeDockBiometer.number).padStart(2, '0')}. {activeDockBiometer.name}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <div className="hidden lg:flex items-center gap-1">
                  {shortcutBiometers.map(({ label, bio }) => {
                    const active = bio.id === activeDockBiometer.id;
                    return (
                      <button
                        key={`mesa-dock-sc-${bio.id}`}
                        type="button"
                        onClick={() => setSelectedDockBiometerId(bio.id)}
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#D97706] text-white border-[#F59E0B]'
                            : 'bg-white/10 text-[#CBD5E1] border-white/15 hover:bg-white/20'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    activateDockContext(
                      activeDockContext === 'pets_animal' ? 'causes_triage' : 'pets_animal'
                    )
                  }
                  title="Atalho rápido para biômetros de Saúde Animal / PETS"
                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    activeDockContext === 'pets_animal'
                      ? 'bg-[#D97706] text-white border-[#F59E0B]'
                      : 'bg-white/10 text-[#F59E0B] border-[#D97706]/45 hover:bg-white/20'
                  }`}
                >
                  <PawPrint className="w-3 h-3" />
                  <span>PETS ({petsBiometers.length})</span>
                </button>

                <select
                  aria-label="Trocar biômetro no dock"
                  value={activeDockBiometer.id}
                  onChange={(e) => setSelectedDockBiometerId(e.target.value)}
                  className="max-w-[140px] sm:max-w-[195px] px-2 py-1 text-[11px] bg-[#1E293B] text-white border border-white/20 rounded focus:outline-none focus:border-[#F59E0B] cursor-pointer"
                >
                  {petsBiometers.length > 0 && (
                    <optgroup label="Saúde Animal / PETS">
                      {petsBiometers.map((b) => (
                        <option key={`mesa-pet-${b.id}`} value={b.id}>
                          {String(b.number).padStart(2, '0')}. {b.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label={petsBiometers.length > 0 ? 'Demais Biômetros' : 'Catálogo Geral'}>
                    {nonPetsBiometers.map((b) => (
                      <option key={`mesa-opt-${b.id}`} value={b.id}>
                        {String(b.number).padStart(2, '0')}. {b.name}
                      </option>
                    ))}
                  </optgroup>
                </select>

                <button
                  type="button"
                  onClick={() => setIsDockSectorsDrawerOpen((v) => !v)}
                  title="Seleção rápida de setores (múltipla escolha)"
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    dockSelectedSectorIndices.length > 0 || isDockSectorsDrawerOpen
                      ? 'bg-[#D97706] text-white border-[#F59E0B]'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Setores ({dockSelectedSectorIndices.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleExpandedSafe(true)}
                  title="Expandir biômetro na tela"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#D97706] hover:bg-[#B45309] text-white rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Expandir</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDockMinimized(true)}
                  title="Minimizar dock de biômetros"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-[#CBD5E1] hover:text-white rounded border border-white/15 cursor-pointer whitespace-nowrap"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Minimizar</span>
                </button>
              </div>
            </div>

            {/* Collapsible Sectors Selection Drawer */}
            {isDockSectorsDrawerOpen && (
              <div className="bg-[#FAF8F5] border-b border-[#E2E8F0] p-3 sm:p-4 space-y-3 shadow-inner">
                <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Compass className="w-4 h-4 text-[#B45309]" />
                    <h3 className="font-serif text-xs font-bold text-[#0F172A] truncate">
                      Seleção Rápida de Setores — {activeDockBiometer.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {dockSelectedSectorIndices.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDockSelectedSectorIndices([])}
                        className="text-[10px] font-semibold text-[#BA1A1A] hover:underline cursor-pointer"
                      >
                        Desmarcar Todos
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsDockSectorsDrawerOpen(false)}
                      className="text-[11px] text-[#64748B] hover:text-[#0F172A] cursor-pointer font-bold px-1.5"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    value={dockSectorSearchQuery}
                    onChange={(e) => setDockSectorSearchQuery(e.target.value)}
                    placeholder="Filtrar setores..."
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>

                <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1.5 p-1">
                  {(() => {
                    const ov = biometerOverrides[activeDockBiometer.id];
                    const items = ov?.items && ov.items.length > 0 ? ov.items : activeDockBiometer.items;
                    const query = dockSectorSearchQuery.toLowerCase().trim();
                    return items.map((item, idx) => {
                      if (query && !item.toLowerCase().includes(query)) return null;
                      const selected = dockSelectedSectorIndices.includes(idx);
                      return (
                        <button
                          key={`mesa-sec-${idx}-${item}`}
                          type="button"
                          onClick={() => {
                            setDockSelectedSectorIndices((prev) =>
                              prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                            );
                          }}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-white text-[#45464D] border-[#CBD5E1] hover:border-[#D97706]'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    });
                  })()}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={dockCustomComplement}
                    onChange={(e) => setDockCustomComplement(e.target.value)}
                    placeholder="Outro achado nesta prancha..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                  <button
                    type="button"
                    onClick={handleSendSelectedAsPendulatedChart}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#B45309] text-white rounded-lg hover:bg-[#92400E] cursor-pointer"
                  >
                    + Enviar Pendulado
                  </button>
                </div>

                {/* Action Buttons: Registrar Leitura + ✨ Enviar Selecionados como Gráfico Pendulado */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                  <div>
                    <p className="text-[10px] text-[#64748B]">Itens selecionados:</p>
                    <p className="text-xs font-bold text-[#0F172A] max-w-[280px] sm:max-w-md truncate">
                      {(() => {
                        const ov = biometerOverrides[activeDockBiometer.id];
                        const items = ov?.items && ov.items.length > 0 ? ov.items : activeDockBiometer.items;
                        const names = dockSelectedSectorIndices.map((i) => items[i]).filter(Boolean);
                        let combined = names.join(', ');
                        if (dockCustomComplement.trim()) {
                          combined = combined ? `${combined} | Obs: ${dockCustomComplement.trim()}` : dockCustomComplement.trim();
                        }
                        return combined || 'Nenhum item selecionado';
                      })()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const ov = biometerOverrides[activeDockBiometer.id];
                        const items = ov?.items && ov.items.length > 0 ? ov.items : activeDockBiometer.items;
                        const names = dockSelectedSectorIndices.map((i) => items[i]).filter(Boolean);
                        let combined = names.join(', ');
                        if (dockCustomComplement.trim()) {
                          combined = combined ? `${combined} | Obs: ${dockCustomComplement.trim()}` : dockCustomComplement.trim();
                        }
                        if (!combined) return;
                        handleRecordBiometerReading(activeDockBiometer, combined);
                        setDockRecordedNotice(`✓ Registrado na ficha: "${combined}"`);
                        setDockSelectedSectorIndices([]);
                        setDockCustomComplement('');
                        setTimeout(() => setDockRecordedNotice(null), 4000);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:border-[#D97706] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      ✓ Registrar na Ficha
                    </button>

                    <button
                      type="button"
                      onClick={handleSendSelectedAsPendulatedChart}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-lg cursor-pointer whitespace-nowrap shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#FEF3C7]" />
                      ✨ Enviar Selecionados como Gráfico Pendulado
                    </button>
                  </div>
                </div>
              </div>
            )}

            {dockRecordedNotice && (
              <div className="px-3 py-1.5 bg-[#FEF3C7] border-b border-[#F59E0B]/40 text-[#B45309] text-xs font-semibold text-center">
                {dockRecordedNotice}
              </div>
            )}

            {/* View Mode & Half Scan Controls */}
            {activeDockResolvedImgUrl && !dockImgError && (
              <div className="px-3 py-2 bg-[#FAF8F5] border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="inline-flex items-center bg-white border border-[#CBD5E1] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setDockViewMode('full')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      dockViewMode === 'full' ? 'bg-[#0F172A] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    Inteiro
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockViewMode('half-1')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      dockViewMode === 'half-1' ? 'bg-[#B45309] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    Metade 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockViewMode('half-2')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      dockViewMode === 'half-2' ? 'bg-[#B45309] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    Metade 2
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setDockSplitOrientation('lr')}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md transition-colors cursor-pointer ${
                      dockSplitOrientation === 'lr' ? 'bg-[#FEF3C7] text-[#92400E]' : 'text-[#64748B]'
                    }`}
                  >
                    <Columns2 className="w-3 h-3" /> Esquerda / Direita
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockSplitOrientation('tb')}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md transition-colors cursor-pointer ${
                      dockSplitOrientation === 'tb' ? 'bg-[#FEF3C7] text-[#92400E]' : 'text-[#64748B]'
                    }`}
                  >
                    <Rows2 className="w-3 h-3" /> Superior / Inferior
                  </button>
                </div>
              </div>
            )}

            {/* Prancha Image Display */}
            <div
              ref={dockStageRef}
              onDoubleClick={() => toggleExpandedSafe(true)}
              className="w-full flex items-center justify-center overflow-hidden px-2 py-2 bg-[#FAF8F5] cursor-zoom-in select-none max-h-[300px]"
              title="Duplo clique para ampliar em tela cheia"
            >
              {activeDockResolvedImgUrl && !dockImgError ? (
                dockViewMode === 'full' ? (
                  <img
                    src={activeDockResolvedImgUrl}
                    alt={activeDockBiometer.name}
                    onError={() => setDockImgError(true)}
                    className="w-full max-w-[92vw] h-auto max-h-[280px] object-contain mx-auto block select-none pointer-events-none rounded"
                  />
                ) : (
                  <div
                    style={{
                      width: `${dockHalfScanMetrics.frameW}px`,
                      height: `${dockHalfScanMetrics.frameH}px`,
                    }}
                    className="relative overflow-hidden rounded-lg bg-white border border-[#E2E8F0] shadow-inner flex items-center justify-center shrink-0 mx-auto"
                  >
                    <div
                      style={{
                        width: `${dockHalfScanMetrics.baseW}px`,
                        height: `${dockHalfScanMetrics.baseH}px`,
                        transform: `translate(${dockHalfScanMetrics.tx}, ${dockHalfScanMetrics.ty}) scale(${dockHalfScanMetrics.scale})`,
                        transformOrigin: 'center center',
                      }}
                      className="transition-transform duration-300 ease-out flex items-center justify-center shrink-0"
                    >
                      <img
                        src={activeDockResolvedImgUrl}
                        alt={activeDockBiometer.name}
                        onError={() => setDockImgError(true)}
                        className="w-full h-full object-contain select-none"
                      />
                    </div>
                  </div>
                )
              ) : (
                <div className="text-center py-6 px-4">
                  <p className="text-xs font-semibold text-[#0F172A]">{activeDockBiometer.name}</p>
                </div>
              )}
            </div>

            {/* Cycle Half-Scan Button */}
            {activeDockResolvedImgUrl && !dockImgError && (
              <div className="px-3 py-2 bg-[#FAF8F5] border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={handleCycleDockViewMode}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#0F172A] text-white hover:bg-[#1E293B] cursor-pointer"
                >
                  {dockViewMode === 'full' && (
                    <>
                      <Maximize2 className="w-4 h-4 text-[#F59E0B]" />
                      <span>Ampliar Metade 1/2 para Pendular</span>
                    </>
                  )}
                  {dockViewMode === 'half-1' && (
                    <>
                      <span>Próxima Metade (2/2) →</span>
                    </>
                  )}
                  {dockViewMode === 'half-2' && (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#F59E0B]" />
                      <span>Concluir Varredura (Visão Completa)</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Síntese ANSAE / RHEN & Biômetros Consultados + Seleção Terapêutica */}
      {ansaeSheet && (
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#B45309]" />
              <h2 className="font-serif text-lg font-bold text-[#0F172A]">
                Síntese Clínica ANSAE / RHEN & Apoios Aferidos na Mesa
              </h2>
            </div>
            <span className="text-xs font-mono text-[#64748B]">
              {formatRadionicBoardDisplay(ansaeSheet.spiritualPsycho.recommendedRadionicBoard, language)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
              <p className="font-semibold text-[#0F172A]">Chakras & Campo Áurico</p>
              <p className="text-[#45464D]">
                {imbalancedChakras.length > 0
                  ? imbalancedChakras
                      .map((c) => `${c.name} (${c.status} ${c.imbalancePercent}%)`)
                      .join(', ')
                  : '7 chakras em homeostase'}
              </p>
              <p className="text-[#64748B] pt-1">
                <strong className="text-[#B45309]">Falta:</strong>{' '}
                {ansaeSheet.auricField.missingColors.join(', ') || '—'} ·{' '}
                <strong className="text-[#0F172A]">Excesso:</strong>{' '}
                {ansaeSheet.auricField.excessColors.join(', ') || '—'}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
              <p className="font-semibold text-[#0F172A]">
                Sistemas & Órgãos ANSAE em Alerta ({alertSystems.length + imbalancedOrgans.length})
              </p>
              <p className="text-[#45464D]">
                {alertSystems.length > 0 || imbalancedOrgans.length > 0
                  ? [
                      ...alertSystems.map(
                        (s) =>
                          `[${s.systemCode}] ${s.systemName} (${s.imbalancePercent}%${
                            typeof s.healthEnergyAngstroms === 'number'
                              ? ` · ${formatAngstromsBR(s.healthEnergyAngstroms)}`
                              : ''
                          })`
                      ),
                      ...imbalancedOrgans.map(
                        (o) =>
                          `[${o.systemCode}] ${o.organName} (${o.imbalancePercent}%${
                            typeof o.healthEnergyAngstroms === 'number'
                              ? ` · ${formatAngstromsBR(o.healthEnergyAngstroms)}`
                              : ''
                          } · ${o.durationValue}${o.durationUnit})`
                      ),
                    ].join('; ')
                  : 'Nenhum sistema ou órgão marcado em desequilíbrio na ficha ANSAE.'}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] space-y-1.5">
              <p className="font-semibold text-[#0F172A]">
                Biômetros Virtuais Consultados ({ansaeSheet.biometerReadings.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ansaeSheet.biometerReadings.length > 0 ? (
                  ansaeSheet.biometerReadings.map((b, i) => (
                    <span
                      key={`mesa-bio-${i}`}
                      className="inline-flex items-center gap-1 text-xs bg-white border border-[#CBD5E1] rounded-md px-2.5 py-1 text-[#0F172A]"
                    >
                      <strong className="text-[#B45309]">{b.biometerName}:</strong> {b.selectedItem}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-[#64748B]">Nenhuma leitura registrada nos biômetros virtuais.</p>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Therapeutic Selectors fed directly to Gemini */}
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <p className="text-[11px] font-semibold text-[#B45309] flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5" />
              Florais de Bach Aferidos (Opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_FLORALS.map((f) => {
                const active = localTherapeutics.florals.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleTherapeutic('florals', f)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#FAF8F5] text-[#45464D] border-[#E2E8F0] hover:border-[#D97706]'
                    }`}
                  >
                    {f.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Previous Session Comparison Banner if Pós-Tratamento */}
      {previousSession && (
        <section className="bg-white border border-[#D97706]/40 rounded-xl p-5 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Reavaliação Evolutiva Conectada ({previousSession.sessionType} → {sessionType})
              </p>
              <p className="text-xs text-[#45464D] mt-1 font-mono">
                Bovis: {previousSession.ansaeRhen.spiritualPsycho.bovis.toLocaleString('pt-BR')} Å →{' '}
                <strong>{sensitivity.bovis.toLocaleString('pt-BR')} Å</strong> · Hawkins:{' '}
                {getHawkinsLevelInfo(previousSession.ansaeRhen.spiritualPsycho.hawkinsAgathaHz).fullLabel}{' '}
                → <strong>{hawkinsInfo.fullLabel}</strong> · Aura:{' '}
                {previousSession.ansaeRhen.auricField.protectionPercent}% →{' '}
                <strong>{sensitivity.auricProtection}%</strong>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 1. Primeiro bloco no topo: Incluir Gráfico Pendulado pelo Terapeuta */}
      <AddPendulatedChartPanel
        protocolMode={protocol.mode}
        onAddChart={(payload) => {
          const target = onAddPendulatedChart?.(payload);
          if (target === 'stage1' || target === 'stage2') {
            setActiveStageTab(target);
          }
        }}
      />

      {/* 2. Lista de Gráficos Pendulados pelo Terapeuta */}
      {allTherapistGeometries.length > 0 && (
        <section className="bg-white border border-[#B45309]/40 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0F172A] text-[#F59E0B]">
                <PendulumIcon className="w-4 h-4" />
              </span>
              <h3 className="font-serif text-base font-bold text-[#0F172A]">
                {t.dashboard.therapistPendulatedListTitle} ({allTherapistGeometries.length})
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allTherapistGeometries.map(({ geo, stageTag }) => (
              <div key={geo.id || geo.name} className="relative">
                <div className="absolute top-2 right-2 z-10">
                  <span className="px-2 py-0.5 rounded bg-[#0F172A] text-white text-[10px] font-bold">
                    {stageTag === 'stage1' ? 'Etapa 1' : stageTag === 'stage2' ? 'Etapa 2' : 'Etapa Única'}
                  </span>
                </div>
                {renderGeometryCard(geo, stageTag)}
              </div>
            ))}
          </div>
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setSuggestionsRequested(true);
                architectRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white rounded-xl shadow transition-all cursor-pointer ${
                suggestionsRequested
                  ? 'bg-[#15803D] hover:bg-[#166534]'
                  : 'bg-[#B45309] hover:bg-[#92400E]'
              }`}
            >
              <span>
                {suggestionsRequested
                  ? t.dashboard.concludePendulumSelectionDone
                  : t.dashboard.concludePendulumSelectionBtn}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* 3. Arquitetura de Geometrias Sagradas (com Kits e Abas de Etapas) */}
      <section ref={architectRef} className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <h2 className="font-serif text-xl font-bold text-[#0F172A]">
            Arquitetura de Geometrias Sagradas
          </h2>

          {protocol.mode === 'escalonado' && (
            <div
              role="tablist"
              aria-label="Etapas do Protocolo Anti-Catarse"
              className="grid grid-cols-3 gap-1 w-full sm:flex sm:w-auto p-1 bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg"
            >
              <button
                type="button"
                onClick={() => setActiveStageTab('stage1')}
                className={`text-[11px] sm:text-xs text-center leading-tight py-2 px-1.5 whitespace-normal font-semibold rounded-md transition-colors cursor-pointer ${
                  activeStageTab === 'stage1'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Etapa 1 (48h–72h)
              </button>
              <button
                type="button"
                onClick={() => setActiveStageTab('rest')}
                className={`text-[11px] sm:text-xs text-center leading-tight py-2 px-1.5 whitespace-normal font-semibold rounded-md transition-colors cursor-pointer ${
                  activeStageTab === 'rest'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Intervalo 12h
              </button>
              <button
                type="button"
                onClick={() => setActiveStageTab('stage2')}
                className={`text-[11px] sm:text-xs text-center leading-tight py-2 px-1.5 whitespace-normal font-semibold rounded-md transition-colors cursor-pointer ${
                  activeStageTab === 'stage2'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Etapa 2 (7–10 dias)
              </button>
            </div>
          )}
        </div>

        {/* Kits Terapêuticos Prontos em 1 Clique */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-sm sm:text-base font-bold text-[#0F172A] flex items-center">
                  Kits Terapêuticos Prontos (1 Clique)
                  <HelpButton filter="quantum-table" search="Kits Terapêuticos" />
                </h3>
                <p className="text-xs text-[#64748B]">
                  Carregue combinações clínicas validadas diretamente na mesa, com roteamento
                  automático pelo Protocolo Anti-Catarse.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 w-full">
              <button
                type="button"
                onClick={() => setIsSaveKitFormOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-[#B45309]" />
                + Salvar Protocolo Atual como Kit
              </button>
              <button
                type="button"
                onClick={() => setIsKitsOpen((prev) => !prev)}
                className="px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                {isKitsOpen ? 'Recolher' : 'Expandir'}
              </button>
            </div>
          </div>

          {isSaveKitFormOpen && (
            <form
              onSubmit={handleSaveCurrentProtocolAsKit}
              className="p-4 rounded-lg bg-white border border-[#D97706]/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-4 space-y-1">
                <label className="block text-[11px] font-semibold text-[#0F172A]">
                  Nome do Novo Kit Personalizado
                </label>
                <input
                  type="text"
                  required
                  value={newKitName}
                  onChange={(e) => setNewKitName(e.target.value)}
                  placeholder="Ex: Kit Imunidade & Sono Profundo"
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div className="md:col-span-5 space-y-1">
                <label className="block text-[11px] font-semibold text-[#0F172A]">
                  Foco Clínico / Indicação
                </label>
                <input
                  type="text"
                  value={newKitFocus}
                  onChange={(e) => setNewKitFocus(e.target.value)}
                  placeholder="Ex: Recuperação pós-viral e descanso neural"
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                />
              </div>
              <div className="md:col-span-3 flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsSaveKitFormOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer whitespace-nowrap"
                >
                  Salvar Kit
                </button>
              </div>
            </form>
          )}

          {isKitsOpen && (
            <div className="space-y-3">
              {selectedKitIdsForMulti.length > 0 && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#FEFCE8] border border-[#D97706]/50">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {selectedKitIdsForMulti.length} kit(s) selecionado(s) para combinação
                  </span>
                  <button
                    type="button"
                    onClick={handleApplySelectedKits}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#B45309] hover:bg-[#92400E] rounded-lg shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FEF3C7]" />
                    <span>{t.mesa.sumSelectedKits || '✨ Somar Kits Selecionados na Mesa'} ({selectedKitIdsForMulti.length})</span>
                  </button>
                </div>
              )}

              {/* Quick 1-click dropdown selector */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white p-3 rounded-lg border border-[#E2E8F0] w-full overflow-hidden">
                <label
                  htmlFor="quick-kit-selector"
                  className="text-xs font-semibold text-[#0F172A] whitespace-nowrap shrink-0"
                >
                  Aplicar Kit Terapêutico Pronto:
                </label>
                <select
                  id="quick-kit-selector"
                  value={selectedKit.id}
                  onChange={(e) => setSelectedKitId(e.target.value)}
                  className="w-full max-w-full min-w-0 truncate pr-8 text-xs sm:text-sm px-3 py-2 bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                >
                  {allKits.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} ({k.charts.map((c) => c.name).join(' + ')})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleApplySingleKit(selectedKit)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Aplicar Kit na Mesa
                </button>
              </div>

              {kitAddedMessage && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-400 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-[pulse_2.2s_ease-in-out_infinite] shadow-sm">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{kitAddedMessage}</span>
                </div>
              )}

              {/* Compact Kit Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {allKits.map((kit) => {
                  const isSelected = kit.id === selectedKit.id;
                  const isApplied = appliedKitIds.includes(kit.id);
                  const isCheckedForMulti = selectedKitIdsForMulti.includes(kit.id);
                  return (
                    <div
                      key={kit.id}
                      className={`p-3.5 rounded-lg bg-white border flex flex-col justify-between gap-2.5 transition-colors ${
                        isApplied || isSelected ? 'border-[#D97706] shadow-sm' : 'border-[#E2E8F0]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#0F172A] min-w-0">
                            <input
                              type="checkbox"
                              checked={isCheckedForMulti}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedKitIdsForMulti((prev) => [...prev, kit.id]);
                                } else {
                                  setSelectedKitIdsForMulti((prev) => prev.filter((id) => id !== kit.id));
                                }
                              }}
                              className="w-3.5 h-3.5 rounded border-[#CBD5E1] text-[#B45309] focus:ring-[#D97706]"
                            />
                            <span className="text-[11px] text-[#64748B]">Combinar</span>
                          </label>
                          {isApplied && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-300 text-[10px] font-bold text-emerald-800">
                              <Check className="w-3 h-3 text-emerald-600" />
                              ✓ Ativo na Mesa
                            </span>
                          )}
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif text-xs font-bold text-[#0F172A] leading-snug">
                            {kit.name}
                          </h4>
                          {kit.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomKit(kit.id)}
                              title="Excluir kit personalizado"
                              aria-label={`Excluir ${kit.name}`}
                              className="p-1 text-[#94A3B8] hover:text-[#BA1A1A] cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-[#B45309] font-medium">
                          Foco: {kit.focus}
                        </p>
                        <p className="text-[11px] text-[#45464D]">
                          {kit.charts.map((c) => c.name).join(' · ')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedKitId(kit.id);
                          handleApplySingleKit(kit);
                        }}
                        className="w-full py-1.5 px-3 text-[11px] font-semibold text-[#0F172A] bg-[#FAF8F5] border border-[#CBD5E1] rounded hover:border-[#D97706] hover:bg-[#FEFCE8] transition-colors cursor-pointer"
                      >
                        {t.mesa.sumKitToBoard || '+ Somar Kit à Mesa'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {kitFeedback && (
            <div className="p-3 rounded-lg bg-white border border-[#D97706]/50 text-xs font-medium text-[#0F172A] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#B45309] shrink-0" />
              <span>{kitFeedback}</span>
            </div>
          )}
        </div>

        {/* Conteúdo da Aba Selecionada */}
        {protocol.mode === 'escalonado' && activeStageTab === 'stage1' && protocol.stage1 && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-base font-bold text-[#0F172A]">
                  {protocol.stage1.title}
                </h3>
                <p className="mt-1 text-xs text-[#45464D] leading-relaxed">
                  {protocol.stage1.objective}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#B45309] shrink-0">
                Janela: {protocol.stage1.durationLabel}
              </span>
            </div>

            {!suggestionsRequested ? (
              <div className="p-8 rounded-xl bg-[#FEFCE8] border border-[#D97706]/40 text-center space-y-4 my-6">
                <div className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mx-auto">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-base font-bold text-[#0F172A]">
                    {t.dashboard.strategicSuggestionsTitle}
                  </h4>
                  <p className="text-xs text-[#64748B] max-w-lg mx-auto">
                    {t.dashboard.strategicSuggestionsSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSuggestionsRequested(true)}
                  className={`inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white rounded-xl shadow transition-all cursor-pointer ${
                    suggestionsRequested
                      ? 'bg-[#15803D] hover:bg-[#166534]'
                      : 'bg-[#B45309] hover:bg-[#92400E]'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>
                    {suggestionsRequested
                      ? t.dashboard.concludeAndRequestAICompleted
                      : t.dashboard.concludeAndRequestAI}
                  </span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {protocol.stage1.geometries
                    .filter((geo) => geo.source !== 'therapist')
                    .map((geo) => renderGeometryCard(geo, 'stage1'))}
                </div>

                {protocol.mode === 'escalonado' && protocol.processed && protocol.stage1.geometries.filter(geo => geo.source !== 'therapist').length > 0 && (
                  <div className="p-4 rounded-lg bg-[#BA1A1A]/5 border border-[#BA1A1A]/25 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#BA1A1A]">
                      <Ban className="w-4 h-4 shrink-0" />
                      <span>Arquétipos Bloqueados Nesta Fase (Proteção Anti-Catarse)</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#45464D]">
                      {protocol.stage1.blockedGeometries.map((item) => (
                        <li key={item} className="flex items-center gap-1.5">
                          <Lock className="w-3 h-3 text-[#BA1A1A] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {protocol.mode === 'escalonado' && activeStageTab === 'rest' && (
          <div className="p-6 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] flex items-start gap-4">
            <PauseCircle className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-serif text-base font-bold text-[#0F172A]">
                Intervalo Obrigatório de Repouso — 12 Horas
              </h3>
              <p className="text-sm text-[#45464D] leading-relaxed">
                Após completar 48h a 72h na Etapa 1, todas as emissões radiônicas são suspensas por
                exatamente 12 horas. Esse repouso permite que o sistema nervoso autônomo e o eixo
                endócrino integrem a limpeza sutil antes de receber o estímulo de Alta Vitalidade.
              </p>
            </div>
          </div>
        )}

        {((protocol.mode === 'escalonado' && activeStageTab === 'stage2' && protocol.stage2) ||
          (protocol.mode === 'direto' && protocol.singleStage)) && (
          <div className="space-y-5">
            {(() => {
              const stageObj =
                protocol.mode === 'escalonado' ? protocol.stage2! : protocol.singleStage!;
              return (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#0F172A]">
                        {stageObj.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#45464D] leading-relaxed">
                        {stageObj.objective}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#B45309] shrink-0">
                      Janela: {stageObj.durationLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {stageObj.geometries
                      .filter((geo) => geo.source !== 'therapist')
                      .map((geo) => {
                        const stageTag = protocol.mode === 'escalonado' ? 'stage2' : 'single';
                        return renderGeometryCard(geo, stageTag);
                      })}
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </section>

      {/* Card: Ressonadores Frequenciais (Hz) & Códigos Grabovoi Pendulados */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0F172A]">
              Ressonadores Frequenciais (Hz) &amp; Códigos Grabovoi Pendulados
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Suporte complementar indicado pelo pêndulo para emissão concomitante na mesa e nos documentos do consulente.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Frequências Vibracionais (Solfeggio / Chakras) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" />
              Frequências Vibracionais (Solfeggio / Chakras / Específicas)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { hz: 396, label: '396 Hz', title: 'Dó · Vermelho · Chakra Raiz', desc: 'Liberação de medo, culpa e novo começo' },
                { hz: 417, label: '417 Hz', title: 'Ré · Laranja · Chakra Sacral', desc: 'Criatividade, sexualidade e transmutação' },
                { hz: 432, label: '432 Hz', title: '432 Hz · Aterramento', desc: 'Relaxamento profundo, meditação e sono reparador' },
                { hz: 528, label: '528 Hz', title: 'Mí · Amarelo · Plexo Solar', desc: 'Restauração celular/DNA e autoestima' },
                { hz: 639, label: '639 Hz', title: 'Fá · Verde · Chakra Coração', desc: 'Amor incondicional, harmonia e relacionamentos' },
                { hz: 741, label: '741 Hz', title: 'Sol · Azul · Chakra Laríngeo', desc: 'Expressão autêntica, limpeza e intuição' },
                { hz: 852, label: '852 Hz', title: 'Lá · Anil · Chakra Frontal', desc: 'Despertar espiritual e ordem cósmica' },
                { hz: 963, label: '963 Hz', title: 'Si · Violeta / Dourado · Coronário', desc: 'Conexão com a Fonte e glândula pineal' },
              ].map((item) => {
                const active = selectedFrequencies.includes(item.hz);
                return (
                  <button
                    key={item.hz}
                    type="button"
                    onClick={() => {
                      const next = active ? selectedFrequencies.filter((h) => h !== item.hz) : [...selectedFrequencies, item.hz];
                      onUpdateFrequencies?.(next);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-md'
                        : 'bg-[#FAF8F5] border-[#CBD5E1] text-[#0F172A] hover:border-[#D97706]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono tabular-nums text-xs font-bold">{item.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#F59E0B]" />}
                    </div>
                    <p className={`text-xs font-serif font-bold mt-1 ${active ? 'text-[#F59E0B]' : 'text-[#0F172A]'}`}>
                      {item.title}
                    </p>
                    <p className={`text-[10px] mt-0.5 line-clamp-2 ${active ? 'text-slate-300' : 'text-[#64748B]'}`}>
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sequências Numéricas de Grabovoi */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Sequências Numéricas de Grabovoi (Mapeamento Oficial)
            </h3>
            <div className="space-y-2">
              {[
                { code: '519 7148', title: 'Saúde Perfeita &amp; Regeneração Celular' },
                { code: '888 412 1289018', title: 'Harmonização Universal &amp; Paz Profunda' },
                { code: '741', title: 'Resolução Rápida de Problemas &amp; Limpeza Energética' },
                { code: '591', title: 'Harmonização Financeira &amp; Fluxo de Abundância' },
                { code: '91879481', title: 'Proteção Psíquica &amp; Blindagem Áurica Absoluta' },
                { code: '488 748', title: 'Amor Incondicional &amp; Harmonização de Relacionamentos' },
                { code: '2125852', title: 'Clareza Mental, Foco &amp; Expansão da Consciência' },
              ].map((item) => {
                const active = selectedGrabovoiCodes.includes(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      const next = active ? selectedGrabovoiCodes.filter((c) => c !== item.code) : [...selectedGrabovoiCodes, item.code];
                      onUpdateGrabovoiCodes?.(next);
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-md'
                        : 'bg-[#FAF8F5] border-[#CBD5E1] text-[#0F172A] hover:border-[#D97706]'
                    }`}
                  >
                    <div>
                      <span className="font-mono tabular-nums text-xs font-bold text-[#F59E0B]">
                        {item.code}
                      </span>
                      <p className={`text-xs font-serif font-medium mt-0.5 ${active ? 'text-white' : 'text-[#0F172A]'}`}>
                        {item.title}
                      </p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${active ? 'bg-[#D97706] border-[#F59E0B] text-white' : 'border-[#CBD5E1] bg-white'}`}>
                      {active && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Terceiro bloco: Diagnóstico & Protocolo Anti-Catarse */}
      {protocol.riskTriggered ? (
        <section
          role="alert"
          className="bg-white border border-[#D97706]/50 rounded-xl p-6 shadow-[0_0_24px_0_rgba(217,119,6,0.08)] space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-serif text-lg font-bold text-[#0F172A] flex items-center gap-2">
                  {t.dashboard.antiCatharsisRecommended}
                  <HelpButton filter="quantum-table" search="Anti-Catarse" />
                </h2>
                {protocol.processed && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    {t.dashboard.activeBadge}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#45464D] leading-relaxed">
                Para proteger o paciente contra crises de eliminação (catarse fisiológica/emocional),
                gráficos de aceleração intensa foram bloqueados na Etapa 1. A irradiação inicia
                exclusivamente com assepsia e blindagem por 48h a 72h, seguida de pausa obrigatória de
                12 horas antes da regeneração.
              </p>
              <div className="pt-1 flex flex-col gap-1 text-xs text-[#663500]">
                {protocol.riskReasons.map((reason) => (
                  <p key={reason} className="font-medium">
                    • {reason}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onProcessProtocol}
              className={`inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                protocol.processed
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm border border-emerald-500'
                  : 'bg-[#0F172A] hover:bg-[#1E293B] text-white shadow-[0_0_20px_rgba(217,119,6,0.3)]'
              }`}
            >
              {protocol.processed ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>{t.dashboard.antiCatharsisActivatedBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                  <span>{t.dashboard.processAntiCatharsis}</span>
                </>
              )}
            </button>
          </div>
        </section>
      ) : (
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-start gap-3 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <ShieldCheck className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-serif text-base font-bold text-[#0F172A]">
              Campo Bioenergético Estável — Protocolo Direto em Etapa Única Liberado
            </h2>
            <p className="mt-1 text-xs text-[#45464D]">
              Biômetro de Bovis ≥ 6.500 Å, proteção áurica satisfatória e ausência de interferências
              densas. A mesa pode irradiar vitalização e harmonização imediatamente.
            </p>
          </div>
        </section>
      )}

      {/* Botão Principal de Destaque: Ativar Emissão Quântica & Ressonador Digital */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] border-2 border-[#D97706] shadow-[0_8px_30px_rgba(217,119,6,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#F59E0B] text-xs font-bold uppercase tracking-wider">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Ressonador Digital & Ondulatória das Formas</span>
          </div>
          <h3 className="font-serif text-lg font-bold text-white">
            Câmara de Emissão Quântica Ativa (Tela Cheia / Lâmina de Dinamização)
          </h3>
          <p className="text-xs text-slate-300">
            Abra a câmara interativa com duplo decágono SVG, índice radiônico, comandos quânticos e gerador de frequências Solfeggio em tempo real.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsEmissorModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-bold text-white bg-[#D97706] hover:bg-[#B45309] rounded-xl shadow-[0_0_24px_rgba(217,119,6,0.5)] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4 text-white" />
          ⚡ Ativar Emissão Quântica & Ressonador Digital
        </button>
      </div>

      {/* Emissor de Medicamentos Energéticos & Remédios Sutis (Radionics) */}
      {onAddEnergeticRemedy && onUpdateEnergeticRemedy && onRemoveEnergeticRemedy && (
        <EnergeticRemedyEmitterPanel
          anamnesis={anamnesis}
          ansaeSheet={ansaeSheet}
          aiResult={aiResult}
          selectedFlorals={localTherapeutics.florals}
          selectedHerbs={localTherapeutics.herbs}
          remedies={energeticRemedies}
          onAddRemedy={onAddEnergeticRemedy}
          onUpdateRemedy={onUpdateEnergeticRemedy}
          onRemoveRemedy={onRemoveEnergeticRemedy}
        />
      )}

      {/* Motor de Ressonância Harmônica */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0F172A]">
              Motor de Ressonância Harmônica & Diagnóstico Cruzado
            </h2>
            <p className="text-xs text-[#64748B]">
              Análise da causa raiz, testemunhos informacionais, comandos quânticos e prescrições integrativas
            </p>
          </div>
        </div>

        {generationError && (
          <div
            role="alert"
            className="p-5 rounded-xl bg-[#BA1A1A]/5 border border-[#BA1A1A]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="text-xs text-[#93000A] space-y-1">
              <p className="font-semibold">Não foi possível gerar via Gemini API:</p>
              <p>{generationError}</p>
            </div>
            <button
              type="button"
              onClick={onRegenerateAI}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer whitespace-nowrap shrink-0"
            >
              Tentar Novamente
            </button>
          </div>
        )}

        {isGenerating ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 space-y-4">
            <div className="flex items-center gap-3 text-sm font-medium text-[#0F172A]">
              <Sparkles className="w-5 h-5 text-[#D97706] animate-spin" />
              <span>
                Cruzando órgãos ANSAE, chakras, aura e biômetros para sintetizar diagnóstico e comandos...
              </span>
            </div>
            <div className="space-y-2.5 animate-pulse">
              <div className="h-4 bg-[#E2E8F0] rounded w-3/4" />
              <div className="h-4 bg-[#E2E8F0] rounded w-full" />
              <div className="h-4 bg-[#E2E8F0] rounded w-5/6" />
            </div>
          </div>
        ) : aiResult ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Unified Testemunhos & Comandos Quânticos Panel */}
            <div ref={transitionPanelRef} className="lg:col-span-7 space-y-6">
              {isStage2Transition && (
                <div className="p-4 rounded-xl bg-[#FEFCE8] border-2 border-[#D97706] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm animate-pulse">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <p className="text-xs font-bold text-[#0F172A]">Modo de Transição para a Etapa 2 Ativo</p>
                    <p className="text-[11px] text-[#64748B]">Revise os testemunhos e comandos da Etapa 2 e confirme a ativação.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onCompleteStage2Transition}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl shadow transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.mesa.stage2ActivatedBackToRooms}</span>
                  </button>
                </div>
              )}
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#0F172A]">
                      Painel de Testemunhos Calibrados & Comandos Quânticos de Ativação
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Associação integrada entre testemunho informacional, cristal ancorado e comando quântico por gráfico.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsBenchPrintModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] cursor-pointer"
                    >
                      🖨️ Imprimir Testemunhos & Comandos (Mesa Física)
                    </button>
                    {aiResult.comandosQuanticos && aiResult.comandosQuanticos.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const allText = aiResult.comandosQuanticos.map(c => `[${c.geometria} - ${c.etapa}]\n${c.tituloComando}\n"${c.comandoTexto}"`).join('\n\n');
                          navigator.clipboard.writeText(allText);
                          setCopiedAll(true);
                          setTimeout(() => setCopiedAll(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer"
                      >
                        {copiedAll ? <Check className="w-3.5 h-3.5 text-[#F59E0B]" /> : <Copy className="w-3.5 h-3.5" />}
                        Copiar Todos os Comandos
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {aiResult.testemunhos.map((t, idx) => {
                    const c = (aiResult.comandosQuanticos || []).find(
                      (cmd) => cmd.geometria === t.geometria && cmd.etapa === t.etapa
                    ) || (aiResult.comandosQuanticos || [])[idx];

                    const crystalName = t.cristalAncorado || c?.cristalAncorado;
                    const isTherapist = t.origem === 'therapist' || c?.origem === 'therapist';
                    const testimonyText = t.testemunhoFormatado || fallbackTestemunho;
                    const commandText = c?.comandoTexto || '';
                    const commandTitle = c?.tituloComando || 'Comando Quântico de Ativação';

                    return (
                      <div
                        key={`${t.geometria}-${idx}`}
                        className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4 shadow-sm"
                        style={{ borderLeftWidth: '4px', borderLeftColor: '#D97706' }}
                      >
                        {/* Header: Graphic Name + Stage + Origin + Crystal */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-serif text-sm font-bold text-[#0F172A]">{t.geometria}</span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white text-[#64748B] border border-[#E2E8F0]">
                              {t.etapa}
                            </span>
                            {isTherapist && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0F172A] text-white text-[10px] font-semibold">
                                <PendulumIcon className="w-2.5 h-2.5 text-[#F59E0B]" />
                                Pendulado pelo Terapeuta
                              </span>
                            )}
                          </div>
                          {crystalName && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#FEFCE8] border border-[#D97706]/40 text-[11px] font-semibold text-[#92400E]">
                              <Gem className="w-3 h-3 text-[#B45309]" />
                              {crystalName}
                            </span>
                          )}
                        </div>

                        {/* Testemunho Informacional Calibrado */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                              Testemunho Informacional Calibrado
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(testimonyText);
                                setCopiedTestimonyIdx(idx);
                                setTimeout(() => setCopiedTestimonyIdx(null), 1800);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded hover:border-[#D97706] cursor-pointer"
                            >
                              {copiedTestimonyIdx === idx ? (
                                <>
                                  <Check className="w-3 h-3 text-[#B45309]" /> Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> Copiar Testemunho
                                </>
                              )}
                            </button>
                          </div>
                          <div className="text-xs font-mono bg-white p-3 rounded-lg border border-[#E2E8F0] text-[#0F172A] break-words whitespace-pre-line leading-relaxed">
                            {testimonyText}
                          </div>
                        </div>

                        {/* Comando Quântico de Ativação */}
                        {commandText && (
                          <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                                  Comando Quântico de Ativação
                                </span>
                                <h4 className="font-serif text-xs font-bold text-[#0F172A] mt-0.5">
                                  {commandTitle}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopyCommand(commandText, idx)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded hover:border-[#D97706] cursor-pointer"
                              >
                                {copiedIdx === idx ? (
                                  <>
                                    <Check className="w-3 h-3 text-[#B45309]" /> Copiado
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" /> Copiar Comando
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="font-serif italic text-xs text-[#0F172A] leading-relaxed bg-white p-3 rounded-lg border border-[#E2E8F0]">
                              &ldquo;{commandText}&rdquo;
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Causa Raiz, Análise Psicossomática, Comparativo Evolutivo & Prescrições */}
            <div className="lg:col-span-5 space-y-6">
              {aiResult.analiseCausaRaiz && (
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-3">
                  <h3 className="font-serif text-base font-bold text-[#0F172A] border-b border-[#E2E8F0] pb-2.5">
                    Análise da Causa Raiz (Órgãos × Chakras × Emoções)
                  </h3>
                  <p className="text-sm text-[#45464D] leading-relaxed whitespace-pre-line">
                    {aiResult.analiseCausaRaiz}
                  </p>
                </div>
              )}

              {aiResult.comparativoEvolutivo && aiResult.comparativoEvolutivo.trim() !== '' && (
                <div className="bg-[#FAF8F5] border border-[#D97706]/40 rounded-xl p-6 space-y-2.5">
                  <h3 className="font-serif text-base font-bold text-[#0F172A] flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#B45309]" />
                    Comparativo Evolutivo (Antes × Depois)
                  </h3>
                  <p className="text-sm text-[#45464D] leading-relaxed whitespace-pre-line">
                    {aiResult.comparativoEvolutivo}
                  </p>
                </div>
              )}

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-3">
                <h3 className="font-serif text-base font-bold text-[#0F172A] border-b border-[#E2E8F0] pb-2.5">
                  Análise Psicossomática Integrativa
                </h3>
                <p className="text-sm text-[#45464D] leading-relaxed whitespace-pre-line">
                  {aiResult.analisePsicossomatica}
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
                <h3 className="font-serif text-base font-bold text-[#0F172A] border-b border-[#E2E8F0] pb-2.5">
                  Prescrições Terapêuticas & Bons Hábitos
                </h3>

                <div>
                  <p className="text-xs font-semibold text-[#B45309] mb-1">Florais de Bach</p>
                  <ul className="text-xs text-[#45464D] space-y-1 list-disc list-inside">
                    {aiResult.prescricoes.floraisBach.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                {aiResult.prescricoes.cristais && aiResult.prescricoes.cristais.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-[#B45309] mb-1">
                      Cristais Terapêuticos
                    </p>
                    <ul className="text-xs text-[#45464D] space-y-1 list-disc list-inside">
                      {aiResult.prescricoes.cristais.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold text-[#B45309] mb-1">
                    Fitoterapia & Infusões
                  </p>
                  <ul className="text-xs text-[#45464D] space-y-1 list-disc list-inside">
                    {aiResult.prescricoes.fitoterapiaChas.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                {aiResult.prescricoes.bonsHabitos && aiResult.prescricoes.bonsHabitos.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-[#B45309] mb-1">
                      Bons Hábitos Aferidos
                    </p>
                    <ul className="text-xs text-[#45464D] space-y-1 list-disc list-inside">
                      {aiResult.prescricoes.bonsHabitos.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold text-[#B45309] mb-1">
                    Frequências Solfeggio Indicadas
                  </p>
                  <ul className="text-xs text-[#45464D] space-y-1.5">
                    {aiResult.prescricoes.frequenciasSolfeggio.map((f) => (
                      <li key={`${f.hz}-${f.nome}`}>
                        <span className="font-semibold text-[#0F172A]">{f.nome}:</span>{' '}
                        {f.indicacao}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center space-y-3">
            <p className="font-serif text-base text-[#0F172A]">
              Motor de Ressonância pronto para síntese com a Ficha ANSAE/RHEN.
            </p>
            <button
              type="button"
              onClick={onRegenerateAI}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              Gerar Diagnóstico Cruzado e Comandos via Gemini
            </button>
          </div>
        )}
      </section>

      {/* Protocol Mode & Schedule Selector */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-serif text-base font-bold text-[#0F172A]">
            Modo de Operação do Protocolo Radiônico
          </h3>
          <p className="text-xs text-[#64748B]">
            Selecione se o tratamento ocorrerá de forma Simultânea / Contínua ou em Etapas (Anti-Catarse).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              if (onUpdateProtocol) {
                onUpdateProtocol({
                  ...protocol,
                  protocolMode: 'continuous',
                });
              }
            }}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              (protocol.protocolMode || 'continuous') === 'continuous'
                ? 'border-[#D97706] bg-[#FFFBEB] ring-1 ring-[#D97706] shadow-sm'
                : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
            }`}
          >
            <div className="font-bold text-xs text-[#0F172A] mb-1">Simultâneo / Contínuo</div>
            <p className="text-xs text-[#64748B]">Emissão unificada contínua por todo o ciclo estabelecido.</p>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onUpdateProtocol) {
                onUpdateProtocol({
                  ...protocol,
                  protocolMode: 'staged',
                });
              }
            }}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              protocol.protocolMode === 'staged'
                ? 'border-[#D97706] bg-[#FFFBEB] ring-1 ring-[#D97706] shadow-sm'
                : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
            }`}
          >
            <div className="font-bold text-xs text-[#0F172A] mb-1">Em Etapas (Anti-Catarse)</div>
            <p className="text-xs text-[#64748B]">Protocolo escalonado com Etapa 1 (Limpeza), Pausa de 12h e Etapa 2 (Vitalização).</p>
          </button>
        </div>

        {(protocol.protocolMode || 'continuous') === 'continuous' ? (
          <div className="pt-2">
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              Duração Total do Protocolo Contínuo (dias)
            </label>
            <input
              type="number"
              min={1}
              max={90}
              value={protocol.continuousDurationDays || 10}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 10;
                if (onUpdateProtocol) {
                  onUpdateProtocol({
                    ...protocol,
                    protocolMode: 'continuous',
                    continuousDurationDays: val,
                  });
                }
              }}
              className="w-full sm:w-48 px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Etapa 1 (horas)</label>
              <input
                type="number"
                min={24}
                max={168}
                value={protocol.stage1DurationHours || 72}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 72;
                  if (onUpdateProtocol) {
                    onUpdateProtocol({
                      ...protocol,
                      protocolMode: 'staged',
                      stage1DurationHours: val,
                    });
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Pausa (horas)</label>
              <input
                type="number"
                min={0}
                max={48}
                value={protocol.stagePauseHours ?? 12}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  if (onUpdateProtocol) {
                    onUpdateProtocol({
                      ...protocol,
                      protocolMode: 'staged',
                      stagePauseHours: val,
                    });
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Etapa 2 (dias)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={protocol.stage2DurationDays || 10}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 10;
                  if (onUpdateProtocol) {
                    onUpdateProtocol({
                      ...protocol,
                      protocolMode: 'staged',
                      stage2DurationDays: val,
                    });
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A]"
              />
            </div>
          </div>
        )}
      </section>

      {/* Console de Entrelaçamento & Sintetizador Solfeggio Web Audio API */}
      <section
        className={`rounded-xl p-6 sm:p-8 border transition-all ${
          isAnchored
            ? 'bg-white border-[#D97706] animate-resonance-halo'
            : 'bg-white border-[#E2E8F0] shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Anchoring & Quantum Room State */}
          <div className="lg:col-span-6 space-y-4">
            {isAnchored ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#B45309]">
                  <Radio className="w-4 h-4 text-[#D97706]" />
                  <span>SALA QUÂNTICA ATIVA — EMANANDO EM RESSONÂNCIA HARMÔNICA</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#0F172A]">
                  Onda Colapsada e Ancorada no Campo de Ponto Zero
                </h3>
                <p className="text-sm text-[#45464D] leading-relaxed">
                  A sessão de{' '}
                  <strong className="text-[#0F172A]">
                    {formatInteragentDisplayLabel(anamnesis)}
                  </strong>{' '}
                  está salva e ativa no Dashboard com cronômetro contínuo e prontuário ANSAE/RHEN.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onAnchorAndCollapse}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                    Atualizar Ancoramento na Sala
                  </button>
                  <button
                    type="button"
                    onClick={onGoToDocuments}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#B45309] bg-white border border-[#D97706] rounded-lg hover:bg-[#D97706]/5 cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4" />
                    Gerar Documentos Oficiais
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider uppercase text-[#B45309]">
                  Entrelaçamento e Selamento
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#0F172A]">
                  Pronto para Ativar a Sala Quântica
                </h3>
                <p className="text-sm text-[#45464D] leading-relaxed">
                  Leia o comando em voz clara com o testemunho posicionado na geometria da Etapa 1 e
                  realize o colapso de intenção abaixo para registrar a sala ativa no Dashboard.
                </p>
                <button
                  type="button"
                  onClick={onAnchorAndCollapse}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-bold tracking-wide text-white bg-[#0F172A] rounded-xl border border-white/10 hover:bg-[#1E293B] hover:shadow-[0_0_24px_rgba(217,119,6,0.35)] transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                  ANCORAR INTENÇÃO E COLAPSAR ONDA
                </button>
              </div>
            )}
          </div>

          {/* Right: Web Audio API Solfeggio Synthesizer */}
          <div className="lg:col-span-6 p-5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#B45309]" />
                <h4 className="font-serif text-sm font-bold text-[#0F172A]">
                  Sintetizador Solfeggio (Web Audio API)
                </h4>
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#B45309]">
                {selectedHz} Hz {isAudioPlaying ? '· Emissão Ativa' : '· Em Espera'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {SOLFEGGIO_OPTIONS.map((opt) => {
                const active = selectedHz === opt.hz;
                return (
                  <button
                    key={opt.hz}
                    type="button"
                    onClick={() => handleHzChange(opt.hz)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] border-[#0F172A] text-white'
                        : 'bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#D97706]'
                    }`}
                  >
                    <p className="font-mono tabular-nums text-xs font-bold">{opt.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 line-clamp-1 ${
                        active ? 'text-[#F59E0B]' : 'text-[#64748B]'
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-2">
              <canvas ref={canvasRef} width={440} height={54} className="w-full h-[54px]" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleToggleAudio}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isAudioPlaying
                    ? 'bg-[#B45309] text-white hover:bg-[#904d00]'
                    : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                }`}
              >
                {isAudioPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    Pausar Frequência
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#F59E0B]" />
                    Reproduzir {selectedHz} Hz
                  </>
                )}
              </button>

              <div className="flex items-center gap-3 flex-1 max-w-[200px]">
                <span className="text-[11px] font-medium text-[#64748B]">Volume</span>
                <input
                  aria-label="Volume do sintetizador Solfeggio"
                  type="range"
                  min={0.05}
                  max={0.6}
                  step={0.05}
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-full clinical-slider"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Biometer Modal View */}
      {isExpanded && activeDockBiometer && (
        <div
          onDoubleClick={() => toggleExpandedSafe(false)}
          className="fixed inset-0 w-screen h-[100dvh] z-50 bg-slate-950/95 flex flex-col items-center justify-center p-2 overflow-hidden"
          role="region"
          aria-label="Biômetro Contextual Ampliado"
        >
          <div className="w-full max-w-6xl px-3 py-2 bg-[#0F172A] text-white rounded-lg border border-white/10 flex flex-wrap items-center justify-between gap-2 mb-2 shrink-0">
            <span className="font-serif text-sm font-bold text-white truncate">
              {String(activeDockBiometer.number).padStart(2, '0')}. {activeDockBiometer.name}
            </span>
            <button
              type="button"
              onClick={() => toggleExpandedSafe(false)}
              className="px-3 py-1 text-xs font-semibold bg-[#D97706] text-white rounded cursor-pointer"
            >
              Voltar ao Dock
            </button>
          </div>
          <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
            {activeDockResolvedImgUrl && !dockImgError ? (
              <img
                src={activeDockResolvedImgUrl}
                alt={activeDockBiometer.name}
                onError={() => setDockImgError(true)}
                className="w-full h-full max-w-[98vw] max-h-[85dvh] object-contain mx-auto block rounded-lg shadow-2xl bg-[#FAF8F5]"
              />
            ) : (
              <p className="text-white text-sm">{activeDockBiometer.name}</p>
            )}
          </div>
        </div>
      )}

      {isBiometersOpen && (
        <BiometrosModal
          isOpen={isBiometersOpen}
          onClose={() => {
            setIsBiometersOpen(false);
            setBiometerOverrides(loadBiometerOverrides());
          }}
          patientName={witnessNameDisplay}
          birthDate={witnessBirthDisplay}
          customBiometers={customBiometers}
          hiddenOfficialBiometers={hiddenOfficialBiometers}
          onSaveCustomBiometer={(bio) => {
            const next = [...customBiometers.filter((b) => b.id !== bio.id), bio];
            setCustomBiometers(next);
            saveCustomBiometers(next);
          }}
          onDeleteCustomBiometer={(id) => {
            const next = customBiometers.filter((b) => b.id !== id);
            setCustomBiometers(next);
            saveCustomBiometers(next);
          }}
          onHideOfficialBiometer={(id) => {
            const next = [...hiddenOfficialBiometers, id];
            setHiddenOfficialBiometers(next);
            saveHiddenOfficialBiometers(next);
          }}
          onRestoreAllOfficialBiometers={() => {
            setHiddenOfficialBiometers([]);
            saveHiddenOfficialBiometers([]);
          }}
          onRecordReading={handleRecordBiometerReading}
          currentHawkinsHz={selectedHz}
          onSelectHawkinsHz={onSelectHz}
          totalBiometersCount={totalBiometers}
          initialCategoryFilter={biometersInitialCategory as any}
        />
      )}

      <EmissorQuanticoModal
        isOpen={isEmissorModalOpen}
        onClose={() => setIsEmissorModalOpen(false)}
        anamnesis={anamnesis}
        activeGeometries={allActiveGeometries}
        aiResult={aiResult}
        stageTag={protocol.mode === 'escalonado' ? (activeStageTab === 'stage2' ? 'stage2' : 'stage1') : 'single'}
        initialFrequency={selectedHz}
        selectedFrequencies={selectedFrequencies}
        selectedGrabovoiCodes={selectedGrabovoiCodes}
      />

      {/* Bench Print Modal (Interactive Preview) */}
      {isBenchPrintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden border border-[#E2E8F0]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#FAF8F5]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  🖨️ Pré-visualização de Impressão — Bancada & Testemunhos Recortáveis
                </h3>
                <p className="text-xs text-[#64748B]">
                  Layout A4 otimizado para recorte de testemunhos e folha de comandos cinéticos da Mesa Física.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTriggerBenchPrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer"
                >
                  🖨️ Imprimir / Salvar PDF A4
                </button>
                <button
                  type="button"
                  onClick={() => setIsBenchPrintModalOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] rounded-lg border border-[#CBD5E1] bg-white cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50 font-sans text-black">
              {/* Institutional Header */}
              <div className="border-b-2 border-black pb-4 text-center space-y-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                {anamnesis.patientPhoto && (
                  <img
                    src={anamnesis.patientPhoto}
                    alt={witnessNameDisplay}
                    className="w-16 h-16 rounded-full object-cover mx-auto mb-2 border-2 border-slate-400 shadow"
                  />
                )}
                <h1 className="font-serif text-xl font-bold tracking-wide uppercase">Maestro Terapias Vibracionais</h1>
                <p className="text-xs font-mono uppercase tracking-widest text-slate-700">Folha de Bancada & Testemunhos Recortáveis (Radiestesia Clássica)</p>
                <div className="flex flex-wrap items-center justify-center gap-6 text-xs pt-2 font-medium">
                  <span><strong>Interagente:</strong> {witnessNameDisplay}</span>
                  <span><strong>Nasc:</strong> {witnessBirthDisplay || 'Não informada'}</span>
                  <span><strong>Sessão:</strong> {new Date().toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="text-[11px] bg-amber-50 p-2.5 rounded border border-amber-200 mt-3 text-left leading-relaxed text-amber-900">
                  <strong>Instruções de Bancada:</strong> Potencialização de 15–20 min no Decágono Duplo. Utilize grafite puro nos testemunhos e alinhe as placas direcionais ao Norte Magnético (357°).
                </div>
              </div>

              {/* Section 1: Grade de Testemunhos Recortáveis */}
              <div className="space-y-4">
                <h2 className="font-serif text-sm font-bold border-b border-black pb-1 uppercase tracking-wide">
                  Seção 1 — Testemunhos Informacionais Recortáveis (Para Recorte)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiResult?.testemunhos.map((t, idx) => {
                    const c = (aiResult?.comandosQuanticos || []).find(
                      (cmd) => cmd.geometria === t.geometria && cmd.etapa === t.etapa
                    ) || (aiResult?.comandosQuanticos || [])[idx];
                    const testimonyText = t.testemunhoFormatado || fallbackTestemunho;
                    const crystalName = t.cristalAncorado || c?.cristalAncorado;

                    return (
                      <div
                        key={`modal-test-${idx}`}
                        className="border-2 border-dashed border-slate-400 p-4 rounded-xl bg-white relative space-y-2.5 shadow-sm"
                      >
                        <div className="absolute top-2 right-2 text-xs text-slate-400 select-none">✂️</div>
                        <div className="flex items-center justify-between text-xs font-semibold border-b border-slate-200 pb-2 pr-6">
                          <span className="font-serif font-bold text-slate-900">{t.geometria}</span>
                          <span className="text-slate-600 px-2 py-0.5 bg-slate-100 rounded text-[10px]">{t.etapa}</span>
                        </div>
                        {crystalName && (
                          <div className="text-[11px] text-amber-900 font-semibold flex items-center gap-1">
                            💎 Cristal: {crystalName}
                          </div>
                        )}
                        <div className="text-[11px] font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-slate-900 leading-relaxed whitespace-pre-line">
                          {testimonyText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Comandos Cinéticos de Ativação */}
              <div className="space-y-4 pt-4">
                <h2 className="font-serif text-sm font-bold border-b border-black pb-1 uppercase tracking-wide">
                  Seção 2 — Folha de Bancada com Comandos Cinéticos de Ativação
                </h2>
                <div className="space-y-3">
                  {aiResult?.comandosQuanticos?.map((cmd, idx) => (
                    <div
                      key={`modal-cmd-${idx}`}
                      className="p-4 rounded-xl border border-slate-300 bg-white space-y-2 shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>{cmd.geometria} · <span className="text-slate-600">{cmd.etapa}</span></span>
                        {cmd.cristalAncorado && <span className="text-amber-900 font-medium">Cristal: {cmd.cristalAncorado}</span>}
                      </div>
                      <h3 className="font-serif text-xs font-bold text-slate-900">{cmd.tituloComando}</h3>
                      <p className="font-serif italic text-xs text-slate-800 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                        &ldquo;{cmd.comandoTexto}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bench Print Portal injected into document.body for pure @media print */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="bench-print-portal" aria-hidden="true">
            <div className="p-8 max-w-[210mm] mx-auto bg-white text-black font-sans space-y-6">
              {/* Institutional Header */}
              <div className="border-b-2 border-black pb-4 text-center space-y-1">
                {anamnesis.patientPhoto && (
                  <img
                    src={anamnesis.patientPhoto}
                    alt={witnessNameDisplay}
                    className="w-16 h-16 rounded-full object-cover mx-auto mb-2 border-2 border-slate-400 shadow"
                  />
                )}
                <h1 className="font-serif text-xl font-bold tracking-wide uppercase">Maestro Terapias Vibracionais</h1>
                <p className="text-xs font-mono uppercase tracking-widest text-slate-700">Folha de Bancada & Testemunhos Recortáveis (Radiestesia Clássica)</p>
                <div className="flex flex-wrap items-center justify-center gap-4 text-xs pt-2 font-medium">
                  <span><strong>Interagente:</strong> {witnessNameDisplay}</span>
                  <span><strong>Nasc:</strong> {witnessBirthDisplay || 'Não informada'}</span>
                  <span><strong>Sessão:</strong> {new Date().toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="text-[11px] bg-slate-100 p-2 rounded border border-slate-300 mt-2 text-left leading-relaxed">
                  <strong>Instruções de Bancada:</strong> Potencialização de 15–20 min no Decágono Duplo. Utilize grafite puro nos testemunhos e alinhe as placas direcionais ao Norte Magnético (357°).
                </div>
              </div>

              {/* Section 1: Grade de Testemunhos Recortáveis */}
              <div className="space-y-4">
                <h2 className="font-serif text-sm font-bold border-b border-black pb-1 uppercase tracking-wide">
                  Seção 1 — Testemunhos Informacionais Recortáveis (Para Recorte)
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {aiResult?.testemunhos.map((t, idx) => {
                    const c = (aiResult?.comandosQuanticos || []).find(
                      (cmd) => cmd.geometria === t.geometria && cmd.etapa === t.etapa
                    ) || (aiResult?.comandosQuanticos || [])[idx];
                    const testimonyText = t.testemunhoFormatado || fallbackTestemunho;
                    const crystalName = t.cristalAncorado || c?.cristalAncorado;

                    return (
                      <div
                        key={`print-test-${idx}`}
                        className="border-2 border-dashed border-slate-500 p-3.5 rounded-lg bg-white relative space-y-2 break-inside-avoid"
                      >
                        <div className="absolute top-2 right-2 text-xs text-slate-400 select-none">✂️</div>
                        <div className="flex items-center justify-between text-[11px] font-semibold border-b border-slate-300 pb-1.5 pr-6">
                          <span className="font-serif text-xs font-bold">{t.geometria}</span>
                          <span className="text-slate-600">{t.etapa}</span>
                        </div>
                        {crystalName && (
                          <div className="text-[10px] text-slate-700 font-semibold">
                            💎 Cristal: {crystalName}
                          </div>
                        )}
                        <div className="text-[11px] font-mono bg-slate-50 p-2 rounded border border-slate-200 text-slate-900 leading-relaxed whitespace-pre-line">
                          {testimonyText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Comandos Cinéticos de Ativação */}
              <div className="space-y-4 pt-6 break-before-page">
                <h2 className="font-serif text-sm font-bold border-b border-black pb-1 uppercase tracking-wide">
                  Seção 2 — Folha de Bancada com Comandos Cinéticos de Ativação
                </h2>
                <div className="space-y-3">
                  {aiResult?.comandosQuanticos?.map((cmd, idx) => (
                    <div
                      key={`print-cmd-${idx}`}
                      className="p-3 rounded-lg border border-slate-300 bg-slate-50 space-y-1.5 break-inside-avoid"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>{cmd.geometria} · <span className="text-slate-600">{cmd.etapa}</span></span>
                        {cmd.cristalAncorado && <span className="text-slate-700">Cristal: {cmd.cristalAncorado}</span>}
                      </div>
                      <h3 className="font-serif text-xs font-bold text-black">{cmd.tituloComando}</h3>
                      <p className="font-serif italic text-xs text-black leading-relaxed">
                        &ldquo;{cmd.comandoTexto}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Copiloto IA & Deliberação Clínica (Pré-Ativação) */}
      <div className="bg-white border-2 border-indigo-200/80 rounded-2xl shadow-xl overflow-hidden my-8">
        <div
          onClick={() => setIsCopilotOpen(!isCopilotOpen)}
          className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 px-6 py-4 flex items-center justify-between cursor-pointer text-white select-none transition-all hover:brightness-105"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-white tracking-wide">
                {t.dashboard.copilotTitle}
              </h3>
              <p className="text-xs text-indigo-200/80">
                {t.dashboard.copilotSubtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {copilotMessages.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                {copilotMessages.length} msg(s)
              </span>
            )}
            {isCopilotOpen ? <ChevronUp className="w-5 h-5 text-indigo-300" /> : <ChevronDown className="w-5 h-5 text-indigo-300" />}
          </div>
        </div>

        {isCopilotOpen && (
          <div className="p-6 space-y-6 bg-slate-50/50">
            {copilotMessages.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl border border-dashed border-slate-300 bg-white">
                <p className="text-xs sm:text-sm text-slate-600 italic">
                  {language === 'pt'
                    ? 'Inicie o diálogo com o Copiloto IA para debater insights da pendulação, ajustar frequências ou refinar comandos antes de ativar.'
                    : language === 'en'
                    ? 'Start dialogue with AI Copilot to discuss dowsing insights, adjust frequencies, or refine commands before activation.'
                    : 'Inicie el diálogo con el Copiloto IA para debatir insights de radiestesia, ajustar frecuencias o refinar comandos antes de activar.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {copilotMessages.map((msg, idx) => (
                  <div
                    key={`copilot-msg-${idx}`}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none shadow-md'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none shadow-sm'
                      }`}
                    >
                      <div className="font-semibold text-[10px] opacity-75 mb-1">
                        {msg.role === 'user' ? 'Terapeuta' : 'Copiloto IA'}
                      </div>
                      <div className="whitespace-pre-line">{msg.content}</div>

                      {msg.role === 'assistant' && msg.suggestedAction && (
                        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-indigo-700 italic">
                            Sugestão: {msg.suggestedAction}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleIncorporateNote(msg.suggestedAction || msg.content)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            {t.dashboard.incorporateSuggestion}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isCopilotLoading && (
                  <div className="flex items-center gap-2 text-indigo-600 text-xs font-medium py-2 animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>IA deliberando protocolo e analisando biômetros...</span>
                  </div>
                )}
              </div>
            )}

            {copilotNoteFeedback && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{copilotNoteFeedback}</span>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <textarea
                    rows={2}
                    value={copilotInput}
                    onChange={(e) => setCopilotInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        handleSendCopilotMessage();
                      }
                    }}
                    placeholder={t.dashboard.copilotPlaceholder}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleToggleCopilotMic}
                    title={isListeningCopilot ? 'Parar microfone' : 'Falar por voz'}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                      isListeningCopilot
                        ? 'bg-rose-600 text-white border-rose-700 animate-pulse'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isCopilotLoading || !copilotInput.trim()}
                    onClick={handleSendCopilotMessage}
                    className="px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{t.dashboard.sendToCopilot}</span>
                  </button>
                </div>
              </div>
              {isListeningCopilot && (
                <div className="text-xs text-rose-600 font-semibold animate-pulse flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
                  <span>{t.dashboard.listening}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {t.dashboard.protocolNotesTitle}
              </label>
              <textarea
                rows={3}
                value={protocolNotes}
                onChange={(e) => setProtocolNotes(e.target.value)}
                placeholder={
                  language === 'pt'
                    ? 'Notas, frequências ajustadas ou orientações incorporadas da deliberação com a IA...'
                    : language === 'en'
                    ? 'Notes, adjusted frequencies or incorporated guidance from AI deliberation...'
                    : 'Notas, frecuencias ajustadas u orientación incorporada de la deliberación con la IA...'
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Evolução & Histórico de Aferições */}
      {assessments && assessments.length > 0 && (
        <div className="bg-white border-2 border-amber-200/80 rounded-2xl shadow-xl overflow-hidden my-8 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="w-5 h-5 text-amber-600" />
              <h3 className="font-serif text-base sm:text-lg font-bold text-slate-900">
                {t.dashboard.evolutionTimeline}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              {assessments.length} registro(s)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {assessments.map((a, idx) => {
              const typeTitle = a.type === 'initial' ? '1. Avaliação Inicial (Antes)' : a.type === 'progress' ? `Reavaliação #${idx}` : 'Avaliação Pós-Tratamento (Depois)';
              return (
                <div key={a.id || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                    <span>{typeTitle}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{new Date(a.createdAt).toLocaleDateString('pt-BR')}</span>
                  </div>
                  <div className="text-xs space-y-1 text-slate-700 font-mono">
                    <div>Bovis: <strong className="text-slate-900">{a.bovis ? `${a.bovis.toLocaleString('pt-BR')} Å` : 'N/A'}</strong></div>
                    <div>Hawkins: <strong className="text-slate-900">{a.hawkins || 'N/A'}</strong></div>
                    <div>Proteção Áurica: <strong className="text-slate-900">{a.auricProtection !== null && a.auricProtection !== undefined ? `${a.auricProtection}%` : 'N/A'}</strong></div>
                  </div>
                  {a.clinicalNotes && (
                    <p className="text-xs text-slate-600 italic border-t border-slate-200 pt-1.5">
                      &ldquo;{a.clinicalNotes}&rdquo;
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {assessments.length >= 2 && (() => {
            const initial = assessments[0];
            const latest = assessments[assessments.length - 1];
            const bovisDiff = (latest.bovis || 0) - (initial.bovis || 0);
            const auricDiff = (latest.auricProtection || 0) - (initial.auricProtection || 0);
            return (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-emerald-900">
                <div className="font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Comparativo Evolutivo (Inicial → Mais Recente):</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 font-mono">
                  {initial.bovis && latest.bovis && (
                    <div>Bovis: {initial.bovis.toLocaleString('pt-BR')} Å → {latest.bovis.toLocaleString('pt-BR')} Å <span className={bovisDiff >= 0 ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>({bovisDiff >= 0 ? `+${bovisDiff.toLocaleString('pt-BR')}` : bovisDiff.toLocaleString('pt-BR')} Å)</span></div>
                  )}
                  {initial.auricProtection !== undefined && latest.auricProtection !== undefined && (
                    <div>Aura: {initial.auricProtection}% → {latest.auricProtection}% <span className={auricDiff >= 0 ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>({auricDiff >= 0 ? `+${auricDiff}%` : `${auricDiff}%`})</span></div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Assessment Modal */}
      {activeAssessmentType && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                {activeAssessmentType === 'progress' ? t.dashboard.registerReassessment : t.dashboard.postTreatmentEvaluation}
              </h3>
              <button
                type="button"
                onClick={() => setActiveAssessmentType(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Biômetro Bovis (Å)</label>
                  <input
                    type="number"
                    step={100}
                    value={modalBovis}
                    onChange={(e) => setModalBovis(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-slate-900 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Escala Hawkins (Hz)</label>
                  <input
                    type="text"
                    value={modalHawkins}
                    onChange={(e) => setModalHawkins(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Proteção Áurica (%)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={modalAuricProtection}
                    onChange={(e) => setModalAuricProtection(Number(e.target.value) || 0)}
                    className="flex-1 clinical-slider"
                  />
                  <span className="font-mono font-bold text-slate-900 w-12 text-right">{modalAuricProtection}%</span>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={modalSubtleBodiesBalanced}
                    onChange={(e) => setModalSubtleBodiesBalanced(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                  <span>Confirmar Corpos Sutis em Equilíbrio (0%)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={modalChakrasBalanced}
                    onChange={(e) => setModalChakrasBalanced(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                  <span>Confirmar Chakras & Glândulas em Equilíbrio (0%)</span>
                </label>
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="block font-semibold text-slate-700">Observações Clínicas</label>
                <textarea
                  rows={3}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="Relate as percepções da nova pendulação, resposta ao tratamento ou ajustes..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 bg-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setActiveAssessmentType(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddAssessment?.({
                    type: activeAssessmentType,
                    bovis: modalBovis,
                    hawkins: modalHawkins,
                    auricProtection: modalAuricProtection,
                    subtleBodiesBalancedConfirmed: modalSubtleBodiesBalanced,
                    chakrasBalancedConfirmed: modalChakrasBalanced,
                    clinicalNotes: modalNotes,
                  }, activeAssessmentType === 'post_treatment');
                  setActiveAssessmentType(null);
                }}
                className={`px-5 py-2 text-xs font-semibold text-white rounded-xl shadow-md transition-all cursor-pointer ${
                  activeAssessmentType === 'post_treatment' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {activeAssessmentType === 'post_treatment' ? t.dashboard.saveAndCompleteTreatment : t.dashboard.saveAssessment}
              </button>
            </div>
          </div>
        </div>
      )}

      {sessionStatus !== 'active' && (
        <div ref={activationCardRef} className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300/60 rounded-2xl p-6 sm:p-8 shadow-lg text-center space-y-4 my-8">
          <div className="max-w-xl mx-auto space-y-2">
            <h3 className="font-serif text-xl font-bold text-amber-900">
              {t.dashboard.conclusionCardTitle}
            </h3>
            <p className="text-xs sm:text-sm text-amber-800/80 italic">
              {t.dashboard.conclusionCardSubtitle}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onActivateSession}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
            >
              {t.dashboard.activateInQuantumRoom}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
