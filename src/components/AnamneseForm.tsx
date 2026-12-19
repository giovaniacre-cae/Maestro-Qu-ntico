import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  KeyRound,
  Mic,
  Pause,
  PawPrint,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  User,
  UserCheck,
  UserPlus,
  Volume2,
} from 'lucide-react';
import {
  CopilotAnalysisResult,
  InteragentType,
  PatientAnamnesis,
  PetSpecies,
  QuantumRoomSession,
} from '../types/quantum';
import { formatInteragentDisplayLabel, isPetInteragent } from '../utils/antiCatharsis';
import {
  extractAnamnesisFromAudioBlob,
  extractAnamnesisFromTextWithGemini,
  GEMINI_API_KEY_UPDATED_EVENT,
  GeminiAudioExtractionResult,
  getClientGeminiApiKey,
  isMissingGeminiApiKeyError,
  openProfileModalForApiKey,
} from '../utils/geminiAudio';
import { useLanguage } from '../i18n/LanguageContext';
import { translateClinicalField, translateTherapeuticFocus } from '../i18n/translations';

interface AnamneseFormProps {
  anamnesis: PatientAnamnesis;
  existingSessions: QuantumRoomSession[];
  onChange: (updated: PatientAnamnesis) => void;
  onSelectExistingSession: (sessionId: string) => void;
  onResetForm: () => void;
  onProceedToSensitivity: () => void;
  isExistingRecord?: boolean;
}

const VU_BAR_COUNT = 18;
const IDLE_VU_BARS = new Array<number>(VU_BAR_COUNT).fill(8);
const MAX_RECORDING_BYTES = 15 * 1024 * 1024;

function pickSupportedRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

const AUDIO_CONNECTION_FALLBACK_MSG =
  'Falha na conexão com o servidor de áudio. Seu áudio continua salvo no player acima — toque em Reprocessar Áudio com IA para tentar novamente.';

function createVoiceOptimizedRecorder(stream: MediaStream, chosenMime: string): MediaRecorder {
  const preferredOptions: MediaRecorderOptions = chosenMime
    ? { mimeType: chosenMime, audioBitsPerSecond: 24000 }
    : { audioBitsPerSecond: 24000 };

  try {
    return new MediaRecorder(stream, preferredOptions);
  } catch {
    return chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
  }
}

function describeMicrophoneError(err: unknown): string {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  const msg = err instanceof Error ? err.message : '';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Permissão de acesso ao microfone negada. Clique no ícone de cadeado ou microfone na barra de endereço para liberar o uso e tente novamente (em ambientes incorporados/iframe, confirme se a política do navegador permite microfone).';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Nenhum microfone detectado neste dispositivo. Conecte um microfone ou fone com áudio e tente novamente.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'O microfone está ocupado ou bloqueado por outro aplicativo. Feche outros programas de chamada/gravação e tente novamente.';
  }
  if (name === 'SecurityError' || /iframe|permissions policy|secure/i.test(msg)) {
    return 'O navegador ou iframe bloqueou a captura de microfone por restrição de segurança/HTTPS. Você pode colar a transcrição manualmente ou abrir em janela direta.';
  }
  return msg
    ? `Não foi possível acessar o microfone (${msg}). Verifique as permissões do navegador.`
    : 'Não foi possível iniciar o microfone neste dispositivo.';
}

export const AnamneseForm: React.FC<AnamneseFormProps> = ({
  anamnesis,
  existingSessions,
  onChange,
  onSelectExistingSession,
  onResetForm,
  onProceedToSensitivity,
  isExistingRecord = false,
}) => {
  const { language, t } = useLanguage();
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [transcript, setTranscript] = useState<string>(anamnesis.sessionTranscript || '');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [copilotAnalysis, setCopilotAnalysis] = useState<CopilotAnalysisResult | null>(
    anamnesis.copilotAnalysis || null
  );
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [copilotNeedsApiKey, setCopilotNeedsApiKey] = useState<boolean>(false);
  const [micStatusNote, setMicStatusNote] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [vuBars, setVuBars] = useState<number[]>(IDLE_VU_BARS);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [overrideUnlocked, setOverrideUnlocked] = useState<boolean>(false);

  useEffect(() => {
    setOverrideUnlocked(false);
  }, [anamnesis.id]);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const isRecordingRef = useRef<boolean>(false);
  const isPausedRef = useRef<boolean>(false);
  const anamnesisRef = useRef<PatientAnamnesis>(anamnesis);
  const transcriptRef = useRef<string>(transcript);
  const interimTranscriptRef = useRef<string>('');
  const recordedAudioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    anamnesisRef.current = anamnesis;
  }, [anamnesis]);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    setTranscript(anamnesis.sessionTranscript || '');
    setCopilotAnalysis(anamnesis.copilotAnalysis || null);
  }, [anamnesis.id, anamnesis.sessionTranscript, anamnesis.copilotAnalysis]);

  useEffect(() => {
    const handleApiKeyUpdated = () => {
      if (getClientGeminiApiKey()) {
        setCopilotError(null);
        setCopilotNeedsApiKey(false);
        setSuccessNotice(
          'Chave API Gemini salva! Clique em "Reprocessar Áudio com IA" ou "Finalizar & Extrair Dados para Anamnese".'
        );
      }
    };
    window.addEventListener(GEMINI_API_KEY_UPDATED_EVENT, handleApiKeyUpdated);
    return () => {
      window.removeEventListener(GEMINI_API_KEY_UPDATED_EVENT, handleApiKeyUpdated);
    };
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isRecording && !isPaused) {
      timer = setInterval(() => {
        setDurationSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording, isPaused]);

  const stopVuMeterLoop = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    setAudioLevel(0);
    setVuBars(IDLE_VU_BARS);
  };

  const startVuMeterLoop = () => {
    stopVuMeterLoop();
    const analyser = analyserRef.current;
    if (!analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const tick = () => {
      if (!isRecordingRef.current || isPausedRef.current || !analyserRef.current) {
        return;
      }
      analyserRef.current.getByteFrequencyData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const avg = bufferLength > 0 ? sum / bufferLength : 0;
      const normalizedPct = Math.min(100, Math.round((avg / 110) * 100));
      setAudioLevel(normalizedPct);

      const nextBars: number[] = [];
      const usefulBins = Math.max(1, Math.min(bufferLength, VU_BAR_COUNT));
      for (let b = 0; b < VU_BAR_COUNT; b++) {
        const binIndex = Math.min(bufferLength - 1, Math.floor((b / VU_BAR_COUNT) * usefulBins));
        const val = dataArray[binIndex] ?? 0;
        const heightPct = Math.max(10, Math.min(100, Math.round((val / 160) * 100)));
        nextBars.push(heightPct);
      }
      setVuBars(nextBars);

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  };

  const releaseMediaResources = () => {
    stopVuMeterLoop();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }

    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      audioSourceRef.current = null;
    }

    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      analyserRef.current = null;
    }

    if (audioContextRef.current) {
      try {
        void audioContextRef.current.close();
      } catch {
        // Ignore close errors
      }
      audioContextRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      isPausedRef.current = false;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
      }
      releaseMediaResources();
      if (recordedAudioUrlRef.current) {
        URL.revokeObjectURL(recordedAudioUrlRef.current);
        recordedAudioUrlRef.current = null;
      }
    };
  }, []);

  const flushInterimTranscript = (): string => {
    const pending = interimTranscriptRef.current.trim();
    interimTranscriptRef.current = '';
    setInterimTranscript('');
    if (!pending) return transcriptRef.current;

    const merged = (transcriptRef.current ? `${transcriptRef.current.trim()} ` : '') + pending;
    transcriptRef.current = merged;
    setTranscript(merged);
    onChange({ ...anamnesisRef.current, sessionTranscript: merged });
    return merged;
  };

  const startLiveSpeechRecognition = () => {
    const SpeechAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechAPI) {
      setMicStatusNote(
        'Microfone conectado e gravando áudio real. A transcrição completa será gerada pela IA ao finalizar a consulta.'
      );
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }

    try {
      const recognition = new SpeechAPI();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let finalStr = '';
        let interimStr = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalStr += piece + ' ';
          } else {
            interimStr += piece;
          }
        }
        const cleanInterim = interimStr.trim();
        interimTranscriptRef.current = cleanInterim;
        setInterimTranscript(cleanInterim);

        if (finalStr.trim()) {
          setTranscript((prev) => {
            const next = (prev ? `${prev.trim()} ` : '') + finalStr.trim();
            transcriptRef.current = next;
            onChange({ ...anamnesisRef.current, sessionTranscript: next });
            return next;
          });
        }
      };

      recognition.onerror = (e: any) => {
        if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') {
          setMicStatusNote(
            'Transcrição nativa indisponível neste navegador/iframe, mas a gravação de áudio real continua ativa para transcrição via IA.'
          );
        }
      };

      recognition.onend = () => {
        flushInterimTranscript();
        if (isRecordingRef.current && !isPausedRef.current) {
          window.setTimeout(() => {
            if (!isRecordingRef.current || isPausedRef.current) return;
            try {
              recognition.start();
            } catch {
              // Ignore restart race when stopping
            }
          }, 150);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setMicStatusNote(
        'Gravação de áudio real ativa! A transcrição será processada automaticamente pela IA ao finalizar.'
      );
    }
  };

  const startRecording = async () => {
    setCopilotError(null);
    setCopilotNeedsApiKey(false);
    setMicStatusNote(null);
    setSuccessNotice(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCopilotError(
        'Este navegador ou contexto não permite captura de microfone (verifique se está em HTTPS ou fora de um iframe bloqueado).'
      );
      return;
    }

    let stream: MediaStream;
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (err) {
      setCopilotError(describeMicrophoneError(err));
      return;
    }

    // Revoke previous conference recording if starting a fresh recording
    if (recordedAudioUrlRef.current) {
      URL.revokeObjectURL(recordedAudioUrlRef.current);
      recordedAudioUrlRef.current = null;
    }
    setRecordedAudioUrl(null);
    setRecordedAudioBlob(null);
    setDurationSeconds(0);
    interimTranscriptRef.current = '';
    setInterimTranscript('');

    mediaStreamRef.current = stream;

    // 1. Setup AudioContext + AnalyserNode for live VU Meter
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);

        audioContextRef.current = audioCtx;
        audioSourceRef.current = source;
        analyserRef.current = analyser;
      }
    } catch (audioCtxErr) {
      console.warn('Não foi possível inicializar o medidor VU:', audioCtxErr);
    }

    // 2. Setup MediaRecorder (webm/opus or mp4 fallback for Safari/iOS, 24 kbps voice-optimized)
    try {
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('MediaRecorder não suportado neste navegador.');
      }
      const chosenMime = pickSupportedRecorderMimeType();
      const recorder = createVoiceOptimizedRecorder(stream, chosenMime);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.start(500);
      mediaRecorderRef.current = recorder;
    } catch (recErr) {
      releaseMediaResources();
      setCopilotError(
        recErr instanceof Error
          ? `Não foi possível iniciar o gravador de áudio: ${recErr.message}`
          : 'Não foi possível iniciar o gravador de áudio neste navegador.'
      );
      return;
    }

    isRecordingRef.current = true;
    isPausedRef.current = false;
    setIsRecording(true);
    setIsPaused(false);
    startVuMeterLoop();
    startLiveSpeechRecognition();
  };

  const pauseRecording = () => {
    isPausedRef.current = true;
    setIsPaused(true);
    flushInterimTranscript();

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.pause();
      } catch {
        // Ignore pause unsupported
      }
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }

    stopVuMeterLoop();
  };

  const resumeRecording = async () => {
    isPausedRef.current = false;
    setIsPaused(false);

    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      try {
        await audioContextRef.current.resume();
      } catch {
        // Ignore resume errors
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      try {
        mediaRecorderRef.current.resume();
      } catch {
        // Ignore resume unsupported
      }
    }

    startVuMeterLoop();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch {
        startLiveSpeechRecognition();
      }
    } else {
      startLiveSpeechRecognition();
    }
  };

  const finalizeRecorderToBlob = (): Promise<Blob | null> => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      if (audioChunksRef.current.length > 0) {
        const mime = recorder?.mimeType || 'audio/webm';
        return Promise.resolve(new Blob(audioChunksRef.current, { type: mime }));
      }
      return Promise.resolve(null);
    }

    return new Promise((resolve) => {
      recorder.onstop = () => {
        const mime = recorder.mimeType || pickSupportedRecorderMimeType() || 'audio/webm';
        const blob =
          audioChunksRef.current.length > 0
            ? new Blob(audioChunksRef.current, { type: mime })
            : null;
        resolve(blob);
      };
      try {
        recorder.stop();
      } catch {
        resolve(null);
      }
    });
  };

  const applyExtractionResultToForm = (
    result: GeminiAudioExtractionResult,
    fallbackText: string
  ) => {
    const resolvedTranscript = (result.transcription || fallbackText || '').trim();
    if (resolvedTranscript) {
      setTranscript(resolvedTranscript);
      transcriptRef.current = resolvedTranscript;
    }
    setCopilotAnalysis(result.copilotAnalysis);

    const latestAnamnesis = anamnesisRef.current;
    const fields = result.extractedFields;
    const nextFullName = latestAnamnesis.fullName.trim()
      ? latestAnamnesis.fullName
      : fields.patientName?.trim() || '';
    const nextBirthDate = latestAnamnesis.birthDate.trim()
      ? latestAnamnesis.birthDate
      : fields.birthDate?.trim() || '';
    const nextTherapeuticFocus = latestAnamnesis.therapeuticFocus.trim()
      ? latestAnamnesis.therapeuticFocus
      : fields.mainComplaint?.trim() || result.copilotAnalysis.centralIntention || '';
    const nextPhysicalSymptoms = fields.clinicalHistory?.trim()
      ? fields.clinicalHistory.trim()
      : result.copilotAnalysis.clinicalComplaints || latestAnamnesis.physicalSymptoms;
    const nextEmotionalHistory = fields.emotionalSymptoms?.trim()
      ? fields.emotionalSymptoms.trim()
      : result.copilotAnalysis.psychosomaticMapping || latestAnamnesis.emotionalHistory;
    const nextMedicalTreatments = fields.medications?.trim()
      ? fields.medications.trim()
      : latestAnamnesis.medicalTreatments;
    const nextClinicalNotes = fields.lifestyleNotes?.trim()
      ? fields.lifestyleNotes.trim()
      : latestAnamnesis.clinicalNotes;

    onChange({
      ...latestAnamnesis,
      fullName: nextFullName,
      birthDate: nextBirthDate,
      therapeuticFocus: nextTherapeuticFocus,
      physicalSymptoms: nextPhysicalSymptoms,
      emotionalHistory: nextEmotionalHistory,
      medicalTreatments: nextMedicalTreatments,
      clinicalNotes: nextClinicalNotes,
      sessionTranscript: resolvedTranscript,
      copilotAnalysis: result.copilotAnalysis,
    });

    setSuccessNotice(
      result.usedTextFallback
        ? 'Dados extraídos pela via de resiliência (transcrição ao vivo) e preenchidos na Anamnese.'
        : 'Dados extraídos da gravação e preenchidos na Anamnese.'
    );
  };

  const processCapturedDataWithAI = async (blobToProcess: Blob | null, textFallback: string) => {
    setIsAnalyzing(true);
    setCopilotError(null);
    setCopilotNeedsApiKey(false);
    setMicStatusNote(null);
    setSuccessNotice(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 50000);

    try {
      const cleanText = textFallback.trim();

      if (blobToProcess && blobToProcess.size > 0 && blobToProcess.size <= MAX_RECORDING_BYTES) {
        const result = await extractAnamnesisFromAudioBlob({
          recordedBlob: blobToProcess,
          patientName: anamnesisRef.current.fullName,
          mainComplaint: anamnesisRef.current.therapeuticFocus,
          partialTranscript: cleanText,
          interagentType: anamnesisRef.current.interagentType,
          signal: controller.signal,
        });
        applyExtractionResultToForm(result, cleanText);
        return;
      }

      if (blobToProcess && blobToProcess.size > MAX_RECORDING_BYTES && !cleanText) {
        throw new Error(
          'O áudio gravado excedeu 15 MB e não há transcrição parcial de apoio. Cole o resumo na caixa abaixo.'
        );
      }

      if (!cleanText) {
        throw new Error(
          'Nenhum áudio captado ou texto digitado para analisar. Verifique seu microfone ou digite a anamnese abaixo.'
        );
      }

      const result = await extractAnamnesisFromTextWithGemini({
        transcript: cleanText,
        patientName: anamnesisRef.current.fullName,
        mainComplaint: anamnesisRef.current.therapeuticFocus,
        interagentType: anamnesisRef.current.interagentType,
        signal: controller.signal,
      });
      applyExtractionResultToForm(result, cleanText);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setCopilotError(AUDIO_CONNECTION_FALLBACK_MSG);
      } else {
        const needsKey = isMissingGeminiApiKeyError(err);
        setCopilotNeedsApiKey(needsKey);
        if (needsKey) {
          setCopilotError(
            'Chave API Gemini não configurada ou inválida. Preencha sua chave em Minha Clínica / Perfil → Chave API Gemini para ativar a Escuta Ativa e Análise IA.'
          );
        } else {
          setCopilotError(
            err instanceof Error && err.message ? err.message : AUDIO_CONNECTION_FALLBACK_MSG
          );
        }
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const stopAndAnalyze = async () => {
    const wasRecording = isRecordingRef.current;
    isRecordingRef.current = false;
    isPausedRef.current = false;
    setIsRecording(false);
    setIsPaused(false);
    const mergedTranscript = flushInterimTranscript();

    let capturedBlob = recordedAudioBlob;
    if (wasRecording) {
      capturedBlob = await finalizeRecorderToBlob();
      releaseMediaResources();
      mediaRecorderRef.current = null;

      if (capturedBlob && capturedBlob.size > 0) {
        if (recordedAudioUrlRef.current) {
          URL.revokeObjectURL(recordedAudioUrlRef.current);
        }
        const url = URL.createObjectURL(capturedBlob);
        recordedAudioUrlRef.current = url;
        setRecordedAudioUrl(url);
        setRecordedAudioBlob(capturedBlob);
      }
    }

    await processCapturedDataWithAI(capturedBlob, mergedTranscript);
  };

  const applySuggestions = () => {
    if (!copilotAnalysis) return;
    onChange({
      ...anamnesis,
      physicalSymptoms: copilotAnalysis.clinicalComplaints || anamnesis.physicalSymptoms,
      emotionalHistory: copilotAnalysis.psychosomaticMapping || anamnesis.emotionalHistory,
      therapeuticFocus: anamnesis.therapeuticFocus.trim()
        ? anamnesis.therapeuticFocus
        : copilotAnalysis.centralIntention || '',
    });
    setSuccessNotice('Sugestões da Copiloto aplicadas com sucesso nos campos da anamnese!');
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const isPet = isPetInteragent(anamnesis);
  const isCompany = anamnesis.interagentType === 'empresa';
  const isHuman = !isPet && !isCompany;
  const petSpeciesOptions: PetSpecies[] = ['Cão', 'Gato', 'Ave', 'Equino', 'Outro'];

  const calculateAge = (birthDateStr: string) => {
    if (!birthDateStr) return 99;
    const birth = new Date(birthDateStr);
    if (Number.isNaN(birth.getTime())) return 99;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const patientAge = calculateAge(anamnesis.birthDate);
  const isMinor = !isPet && !isCompany && patientAge < 18 && patientAge >= 0;
  const shouldAutoShowGuardian = isMinor;
  const [showGuardianSection, setShowGuardianSection] = useState<boolean>(
    Boolean(shouldAutoShowGuardian || anamnesis.hasLegalGuardian || anamnesis.guardianName)
  );

  useEffect(() => {
    if (shouldAutoShowGuardian && !anamnesis.hasLegalGuardian) {
      onChange({ ...anamnesis, hasLegalGuardian: true });
    }
  }, [shouldAutoShowGuardian, anamnesis.birthDate, isPet]);

  const handleField = (field: keyof PatientAnamnesis, value: string) => {
    onChange({ ...anamnesis, [field]: value });
  };

  const handleInteragentTypeChange = (nextType: InteragentType) => {
    if (nextType === 'pet') {
      onChange({
        ...anamnesis,
        interagentType: 'pet',
        petSpecies: anamnesis.petSpecies || 'Cão',
      });
    } else if (nextType === 'empresa') {
      onChange({
        ...anamnesis,
        interagentType: 'empresa',
      });
    } else {
      onChange({
        ...anamnesis,
        interagentType: 'humano',
      });
    }
  };

  const handleLgpdToggle = (checked: boolean) => {
    onChange({
      ...anamnesis,
      lgpdConsent: checked,
      lgpdConsentDate: checked ? new Date().toISOString() : undefined,
    });
  };

  const formatConsentTimestamp = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const loc = language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : 'pt-BR';
    return d.toLocaleString(loc, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const hasBirthOrPetAge = isPet
    ? anamnesis.birthDate.trim().length > 0 || (anamnesis.petAge || '').trim().length > 0
    : anamnesis.birthDate.trim().length > 0;

  const hasValidTutor = !isPet || (anamnesis.tutorName || '').trim().length >= 2;

  const canProceed =
    (isCompany ? anamnesis.fullName.trim().length >= 2 : anamnesis.fullName.trim().length >= (isPet ? 2 : 3)) &&
    hasBirthOrPetAge &&
    hasValidTutor &&
    anamnesis.therapeuticFocus.trim().length >= 3 &&
    Boolean(anamnesis.lgpdConsent);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 400;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          onChange({ ...anamnesis, patientPhoto: dataUrl });
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed) return;
    onProceedToSensitivity();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="border-b border-[#E2E8F0] pb-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#B45309]">
            {t.anamnese.etapa01}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-light text-[#0F172A]">
            {t.anamnese.sectionTitle}
          </h1>
          <p className="mt-2 text-sm text-[#45464D]">
            {t.anamnese.sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full mt-4">
          {existingSessions.length > 0 && (
            <div className="flex items-center gap-2 w-full sm:flex-1 sm:max-w-xl min-w-0">
              <UserCheck className="w-4 h-4 text-[#B45309] shrink-0" />
              <select
                aria-label="Carregar paciente existente"
                value=""
                onChange={(e) => {
                  if (e.target.value) onSelectExistingSession(e.target.value);
                }}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] truncate"
              >
                <option value="">{t.common.loadSavedPatientBtn}</option>
                {existingSessions.map((s) => {
                  const label = formatInteragentDisplayLabel(s.anamnesis);
                  const dateStr = new Date(s.activatedAt || s.updatedAt || Date.now()).toLocaleDateString('pt-BR');
                  const phaseLabel = s.phase === 'completed' ? 'Concluído' : s.phase === 'stage2' ? 'Etapa 2' : s.isAnchored ? 'Mesa Radiônica' : 'Sintonia';
                  return (
                    <option key={s.id} value={s.id}>
                      📂 {label} — {dateStr} [{phaseLabel}]
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={onResetForm}
            className="w-full sm:w-auto shrink-0 whitespace-nowrap justify-center inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#64748B] bg-white border border-[#E2E8F0] rounded-lg hover:text-[#0F172A] cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {t.anamnese.clearForm}
          </button>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* BLOCO 1 (Topo da Tela): Identificação e Foco do Atendimento */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-5 overflow-hidden max-w-full">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F172A] text-[#F59E0B] text-xs font-bold">
                  1
                </span>
                <h2 className="font-serif text-lg font-bold text-[#0F172A]">
                  {isPet
                    ? t.anamnese.block1TitlePet
                    : t.anamnese.block1Title}
                </h2>
                {isPet && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/40">
                    <PawPrint className="w-3 h-3" />
                    PET
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B]">
                {isPet
                  ? t.anamnese.block1SubtitlePet
                  : t.anamnese.block1Subtitle}
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Perfil do Interagente"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full xl:w-auto p-1 bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg shrink-0"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isHuman}
                disabled={isExistingRecord && !overrideUnlocked}
                onClick={() => handleInteragentTypeChange('humano')}
                className={`w-full min-w-0 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-center leading-tight rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isHuman
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] bg-white/60'
                }`}
              >
                <User className={`w-4 h-4 shrink-0 ${isHuman ? 'text-[#F59E0B]' : 'text-[#64748B]'}`} />
                <span className="truncate">{t.anamnese.humanButton}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isPet}
                disabled={isExistingRecord && !overrideUnlocked}
                onClick={() => handleInteragentTypeChange('pet')}
                className={`w-full min-w-0 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-center leading-tight rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isPet
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] bg-white/60'
                }`}
              >
                <PawPrint className={`w-4 h-4 shrink-0 ${isPet ? 'text-[#F59E0B]' : 'text-[#64748B]'}`} />
                <span className="truncate">{t.anamnese.petButton}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isCompany}
                disabled={isExistingRecord && !overrideUnlocked}
                onClick={() => handleInteragentTypeChange('empresa')}
                className={`w-full min-w-0 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-center leading-tight rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isCompany
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A] bg-white/60'
                }`}
              >
                <Building2 className={`w-4 h-4 shrink-0 ${isCompany ? 'text-[#F59E0B]' : 'text-[#64748B]'}`} />
                <span className="truncate">{t.anamnese.companyButton}</span>
              </button>
            </div>
          </div>

          {isExistingRecord && (
            <div className="flex items-center gap-3 px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-semibold text-amber-900 w-fit">
              <span>{t.anamnese.profileLocked}</span>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      language === 'pt'
                        ? 'Deseja realmente destravar a alteração de perfil para este cadastro? (Atenção: alterar o perfil de um registro existente pode afetar os campos específicos do tipo de interagente).'
                        : language === 'es'
                        ? 'Desea realmente desbloquear el cambio de perfil para este registro?'
                        : 'Do you really want to unlock profile change for this record?'
                    )
                  ) {
                    setOverrideUnlocked(true);
                  }
                }}
                className="text-amber-700 hover:text-amber-900 underline font-bold cursor-pointer ml-1"
              >
                {language === 'pt' ? 'Corrigir perfil' : language === 'es' ? 'Corregir perfil' : 'Fix profile'}
              </button>
            </div>
          )}

          {/* Foto do Consulente / Pet / Sede da Empresa */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0]">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[#D97706]/50 bg-white flex items-center justify-center shrink-0 shadow-sm">
              {anamnesis.patientPhoto ? (
                <img src={anamnesis.patientPhoto} alt="Foto Testemunho" className="w-full h-full object-cover" />
              ) : (
                <User className="w-6 h-6 text-[#64748B]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0F172A]">📷 Foto do Consulente / Pet / Sede da Empresa</p>
              <p className="text-[11px] text-[#64748B]">Compressão automática (máx 400x400px) para testemunho visual real</p>
              <div className="flex items-center gap-2 mt-2">
                <label className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg cursor-pointer transition-colors">
                  {anamnesis.patientPhoto ? 'Trocar Foto' : 'Carregar Foto'}
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
                {anamnesis.patientPhoto && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...anamnesis, patientPhoto: undefined })}
                    className="px-3 py-1.5 text-xs font-semibold text-[#991B1B] bg-white border border-[#FCA5A5] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                  >
                    Remover
                  </button>
                )}
              </div>
            </div>
          </div>

          {isCompany ? (
            <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                🏢 Cadastro Corporativo &amp; Sede
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Razão Social / Nome da Empresa *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={anamnesis.fullName}
                    onChange={(e) => handleField('fullName', e.target.value)}
                    placeholder="Ex.: Innova Soluções Quânticas Ltda"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label htmlFor="birthDate" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Data de Fundação / Abertura *
                  </label>
                  <input
                    id="birthDate"
                    type="date"
                    required
                    value={anamnesis.birthDate}
                    onChange={(e) => handleField('birthDate', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="companyCnpj" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    CNPJ / Registro Fiscal (Opcional)
                  </label>
                  <input
                    id="companyCnpj"
                    type="text"
                    value={anamnesis.companyCnpj || ''}
                    onChange={(e) => handleField('companyCnpj', e.target.value)}
                    placeholder="00.000.000/0001-00"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Telefone / WhatsApp Comercial
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={anamnesis.phone}
                    onChange={(e) => handleField('phone', e.target.value)}
                    placeholder="(11) 3344-5566"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label htmlFor="companyPartners" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Sócios / Representantes (Opcional)
                  </label>
                  <input
                    id="companyPartners"
                    type="text"
                    value={anamnesis.companyPartners || ''}
                    onChange={(e) => handleField('companyPartners', e.target.value)}
                    placeholder="Ex.: Diretores / Sócios principais"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="companyAddress" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Endereço da Sede / Imóvel (Para Geobiologia à Distância)
                </label>
                <input
                  id="companyAddress"
                  type="text"
                  value={anamnesis.companyAddress || ''}
                  onChange={(e) => handleField('companyAddress', e.target.value)}
                  placeholder="Ex.: Av. Paulista, 1000 - Conj 42 - São Paulo/SP"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                />
              </div>
            </div>
          ) : isPet ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Dados do Pet */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                  {t.anamnese.petDataTitle}
                </p>

                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.anamnese.petNameLabel}
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={anamnesis.fullName}
                    onChange={(e) => handleField('fullName', e.target.value)}
                    placeholder="Ex.: Thor, Luna, Pipoca..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="petSpecies" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {t.anamnese.speciesLabel}
                    </label>
                    <select
                      id="petSpecies"
                      value={anamnesis.petSpecies || 'Cão'}
                      onChange={(e) => handleField('petSpecies', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                    >
                      {petSpeciesOptions.map((sp) => (
                        <option key={sp} value={sp}>
                          {sp}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="petBreed" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {t.anamnese.breedLabel}
                    </label>
                    <input
                      id="petBreed"
                      type="text"
                      value={anamnesis.petBreed || ''}
                      onChange={(e) => handleField('petBreed', e.target.value)}
                      placeholder="Ex.: Golden Retriever, SRD..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="birthDate" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {t.anamnese.birthDate}
                    </label>
                    <input
                      id="birthDate"
                      type="date"
                      value={anamnesis.birthDate}
                      onChange={(e) => handleField('birthDate', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                    />
                  </div>
                  <div>
                    <label htmlFor="petAge" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {t.anamnese.petAgeLabel} {!anamnesis.birthDate ? '*' : t.anamnese.petAgeOptional}
                    </label>
                    <input
                      id="petAge"
                      type="text"
                      value={anamnesis.petAge || ''}
                      onChange={(e) => handleField('petAge', e.target.value)}
                      placeholder="Ex.: 4 anos / 8 meses"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="petEnvironment" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.anamnese.environmentLabel}
                  </label>
                  <input
                    id="petEnvironment"
                    type="text"
                    value={anamnesis.petEnvironment || ''}
                    onChange={(e) => handleField('petEnvironment', e.target.value)}
                    placeholder="Ex.: Apartamento, casa com quintal, convive com outros animais..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="petSex" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {language === 'pt' ? 'Sexo' : language === 'en' ? 'Gender' : 'Sexo'}
                    </label>
                    <select
                      id="petSex"
                      value={anamnesis.petSex || 'Macho'}
                      onChange={(e) => handleField('petSex', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                    >
                      <option value="Macho">{language === 'pt' ? 'Macho' : language === 'en' ? 'Male' : 'Macho'}</option>
                      <option value="Fêmea">{language === 'pt' ? 'Fêmea' : language === 'en' ? 'Female' : 'Hembra'}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="petCastrated" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      {language === 'pt' ? 'Castrado(a)?' : language === 'en' ? 'Castrated?' : '¿Castrado(a)?'}
                    </label>
                    <select
                      id="petCastrated"
                      value={anamnesis.petCastrated || 'Sim'}
                      onChange={(e) => handleField('petCastrated', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                    >
                      <option value="Sim">{language === 'pt' ? 'Sim' : language === 'en' ? 'Yes' : 'Sí'}</option>
                      <option value="Não">{language === 'pt' ? 'Não' : language === 'en' ? 'No' : 'No'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="petVeterinaryMedication" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {language === 'pt' ? 'Acompanhamento / Medicação Veterinária Atual' : language === 'en' ? 'Veterinary Follow-up / Current Medication' : 'Seguimiento / Medicación Veterinaria Actual'}
                  </label>
                  <input
                    id="petVeterinaryMedication"
                    type="text"
                    value={anamnesis.petVeterinaryMedication || ''}
                    onChange={(e) => handleField('petVeterinaryMedication', e.target.value)}
                    placeholder="Ex.: Consulta regular com Vet, uso de suplemento..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              {/* Dados do Tutor Responsável */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                  {t.anamnese.tutorDataTitle}
                </p>

                <div>
                  <label htmlFor="tutorName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.anamnese.tutorNameLabel}
                  </label>
                  <input
                    id="tutorName"
                    type="text"
                    required
                    value={anamnesis.tutorName || ''}
                    onChange={(e) => handleField('tutorName', e.target.value)}
                    placeholder="Ex.: Ana Paula Ferreira"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.anamnese.tutorPhoneLabel}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={anamnesis.phone}
                    onChange={(e) => handleField('phone', e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label htmlFor="fullName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  {t.anamnese.fullName} *
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={anamnesis.fullName}
                  onChange={(e) => handleField('fullName', e.target.value)}
                  placeholder="Ex.: Maria Clara de Oliveira Santos"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                />
              </div>

              <div className="md:col-span-3">
                <label htmlFor="birthDate" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  {t.anamnese.birthDate} *
                </label>
                <input
                  id="birthDate"
                  type="date"
                  required
                  value={anamnesis.birthDate}
                  onChange={(e) => handleField('birthDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                />
              </div>

              <div className="md:col-span-3">
                <label htmlFor="phone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  {t.anamnese.phone}
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={anamnesis.phone}
                  onChange={(e) => handleField('phone', e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="therapeuticFocus"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              {t.anamnese.therapeuticFocus} *
            </label>
            <input
              id="therapeuticFocus"
              type="text"
              required
              value={anamnesis.therapeuticFocus}
              onChange={(e) => handleField('therapeuticFocus', e.target.value)}
              placeholder={
                isPet
                  ? t.anamnese.therapeuticFocusPlaceholderPet
                  : t.anamnese.therapeuticFocusPlaceholder
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
            />
            {!isPet && (
              <p className="mt-1.5 text-xs text-[#64748B]">
                {t.anamnese.prosperityNote}
              </p>
            )}
          </div>

          {/* Seção Condicional de Responsável Legal / Tutor / Curador — Exclusiva para Perfil Humano */}
          {isHuman && (
            <div className="pt-2">
              {!shouldAutoShowGuardian && (
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#0F172A] font-semibold mb-3">
                  <input
                    type="checkbox"
                    checked={Boolean(anamnesis.hasLegalGuardian || showGuardianSection)}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setShowGuardianSection(val);
                      onChange({ ...anamnesis, hasLegalGuardian: val });
                    }}
                    className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F172A] accent-[#0F172A] focus:ring-[#D97706] cursor-pointer"
                  />
                  {t.anamnese.hasGuardianCheckbox}
                </label>
              )}

              {(shouldAutoShowGuardian || anamnesis.hasLegalGuardian || showGuardianSection) && (
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#D97706]/40 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                      {isMinor
                        ? t.anamnese.guardianTitleMinor
                        : t.anamnese.guardianTitle}
                    </p>
                    {isMinor && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/30">
                        {t.anamnese.minorBadge} ({patientAge} anos)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <div className="md:col-span-2">
                      <label htmlFor="guardianName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.anamnese.guardianName} *
                      </label>
                      <input
                        id="guardianName"
                        type="text"
                        required={shouldAutoShowGuardian || Boolean(anamnesis.hasLegalGuardian)}
                        value={anamnesis.guardianName || anamnesis.tutorName || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange({
                            ...anamnesis,
                            guardianName: val,
                            tutorName: anamnesis.tutorName,
                          });
                        }}
                        placeholder="Ex.: Carlos Eduardo Santos (Pai)"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    <div>
                      <label htmlFor="guardianRelationship" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.anamnese.guardianRelationship} *
                      </label>
                      <select
                        id="guardianRelationship"
                        value={anamnesis.guardianRelationship || t.anamnese.relationships.mae}
                        onChange={(e) => handleField('guardianRelationship', e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                      >
                        <option value="Mãe">{t.anamnese.relationships.mae}</option>
                        <option value="Pai">{t.anamnese.relationships.pai}</option>
                        <option value="Avó/Avô">{t.anamnese.relationships.avó}</option>
                        <option value="Responsável Legal">{t.anamnese.relationships.legal}</option>
                        <option value="Outro">{language === 'en' ? 'Other' : language === 'es' ? 'Otro' : 'Outro'}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-center">
                    <div>
                      <label htmlFor="guardianPhone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t.anamnese.guardianPhone}
                      </label>
                      <input
                        id="guardianPhone"
                        type="tel"
                        value={anamnesis.guardianPhone || anamnesis.phone || ''}
                        onChange={(e) => handleField('guardianPhone', e.target.value)}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] font-mono focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    <div className="pt-5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(anamnesis.guardianAuthorized)}
                          onChange={(e) => onChange({ ...anamnesis, guardianAuthorized: e.target.checked })}
                          className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F172A] accent-[#0F172A] focus:ring-[#D97706] cursor-pointer shrink-0"
                        />
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {t.anamnese.guardianAuthorizedText}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* BLOCO 2 (Logo Abaixo da Identificação): Escuta Ativa & Copiloto IA Panel */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#FAF8F5] border border-[#D97706]/40 text-[#B45309]">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F172A] text-[#F59E0B] text-xs font-bold">
                    2
                  </span>
                  <h2 className="font-serif text-lg font-bold text-[#0F172A]">
                    {t.anamnese.block2Title}
                  </h2>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {t.anamnese.block2Subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isRecording ? (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={startRecording}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-[#B91C1C] disabled:opacity-50 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Mic className="w-3.5 h-3.5" />
                  {t.anamnese.startListening}
                </button>
              ) : isPaused ? (
                <button
                  type="button"
                  onClick={resumeRecording}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-[#FEF3C7] border border-[#D97706]/50 rounded-lg hover:bg-[#FDE68A] cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 text-[#B45309]" />
                  {t.anamnese.resumeRecording}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={pauseRecording}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-[#FEF3C7] border border-[#D97706]/50 rounded-lg hover:bg-[#FDE68A] cursor-pointer whitespace-nowrap"
                >
                  <Pause className="w-3.5 h-3.5 text-[#B45309]" />
                  {t.anamnese.pauseRecording}
                </button>
              )}

              <button
                type="button"
                disabled={isAnalyzing || (!transcript.trim() && !isRecording && !recordedAudioBlob)}
                onClick={stopAndAnalyze}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer whitespace-nowrap"
              >
                {isAnalyzing ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {t.anamnese.transcribingAnalyzing}
                  </>
                ) : (
                  <>
                    {isRecording ? (
                      <Square className="w-3.5 h-3.5 text-[#F59E0B]" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                    )}
                    {t.anamnese.stopAndExtract}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live Recording Telemetry Panel + VU Meter + Conference Player */}
          {(isRecording || durationSeconds > 0 || recordedAudioUrl) && (
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {isRecording && !isPaused ? (
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#DC2626] text-white text-[11px] font-bold tracking-wider uppercase">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                      {t.anamnese.recordingActiveBadge}
                    </span>
                  ) : isPaused ? (
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#FEF3C7] border border-[#D97706]/50 text-[#92400E] text-[11px] font-bold tracking-wider uppercase">
                      <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                      {t.anamnese.recordingPausedBadge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white border border-[#CBD5E1] text-[#475569] text-[11px] font-semibold uppercase tracking-wider">
                      {t.anamnese.audioCapturedBadge}
                    </span>
                  )}

                  <span className="text-xs text-[#45464D]">
                    {isRecording && !isPaused
                      ? t.anamnese.recordingHintActive
                      : isPaused
                      ? t.anamnese.recordingHintPaused
                      : t.anamnese.recordingHintReview}
                  </span>
                </div>

                <div className="font-mono tabular-nums text-sm font-bold text-[#0F172A]">
                  {formatTimer(durationSeconds)}
                </div>
              </div>

              {/* Dynamic VU Meter Waveform */}
              {isRecording && (
                <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                      <Volume2 className="w-3.5 h-3.5 text-[#B45309]" />
                      {t.anamnese.vuMeterLabel}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                      {isPaused ? '0%' : `${audioLevel}%`}
                    </span>
                  </div>
                  <div
                    className="h-10 flex items-end justify-between gap-1 px-1"
                    aria-label="Medidor visual de ondas de áudio do microfone"
                  >
                    {vuBars.map((barHeight, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 rounded-sm transition-[height] duration-75 ${
                          isPaused
                            ? 'bg-[#CBD5E1]'
                            : barHeight > 65
                            ? 'bg-[#DC2626]'
                            : barHeight > 32
                            ? 'bg-[#D97706]'
                            : 'bg-[#0F172A]/60'
                        }`}
                        style={{ height: `${isPaused ? 10 : barHeight}%` }}
                      />
                    ))}
                  </div>
                  {interimTranscript && (
                    <p className="text-[11px] italic text-[#64748B] truncate pt-1 border-t border-[#E2E8F0]">
                      {t.anamnese.hearingRealtime}&ldquo;{interimTranscript}&rdquo;
                    </p>
                  )}
                </div>
              )}

              {/* Conference Audio Player */}
              {recordedAudioUrl && !isRecording && (
                <div className="p-3 rounded-lg bg-white border border-[#D97706]/35 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {t.anamnese.conferencePlayerTitle}
                    </span>
                    {recordedAudioBlob && (
                      <button
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() =>
                          void processCapturedDataWithAI(recordedAudioBlob, transcriptRef.current)
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] bg-[#FAF8F5] border border-[#CBD5E1] rounded-md hover:border-[#D97706] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3 text-[#B45309]" />
                        {t.anamnese.reprocessAudio}
                      </button>
                    )}
                  </div>
                  <audio controls src={recordedAudioUrl} className="w-full h-9" />
                </div>
              )}
            </div>
          )}

          {micStatusNote && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#D97706]/35 text-xs text-[#92400E]">
              {micStatusNote}
            </div>
          )}

          {copilotError && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#BA1A1A]/40 text-xs text-[#93000A] space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{copilotError}</span>
              </div>
              {copilotNeedsApiKey && (
                <div>
                  <button
                    type="button"
                    onClick={() => openProfileModalForApiKey()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#F59E0B]" />
                    Configurar Chave API agora
                  </button>
                </div>
              )}
            </div>
          )}

          {successNotice && !copilotError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#DCFCE7] border border-[#16A34A]/40 text-xs font-semibold text-[#166534]">
              <Check className="w-4 h-4 shrink-0 text-[#16A34A]" />
              <span>{successNotice}</span>
            </div>
          )}

          {/* Transcription Textarea */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="sessionTranscript" className="block text-xs font-semibold text-[#0F172A]">
                {t.anamnese.transcriptLabel}
              </label>
              {isRecording && !isPaused && (
                <span className="text-[11px] font-medium text-[#B45309]">
                  {t.anamnese.listeningRealtime}
                </span>
              )}
            </div>
            <textarea
              id="sessionTranscript"
              rows={5}
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                transcriptRef.current = e.target.value;
                onChange({ ...anamnesis, sessionTranscript: e.target.value });
              }}
              placeholder={t.anamnese.transcriptPlaceholder}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] font-sans focus:outline-none focus:border-[#D97706]"
            />
            {interimTranscript && (
              <p className="text-xs italic text-[#B45309] bg-[#FFFBEB] border border-[#D97706]/30 rounded-md px-3 py-1.5">
                {t.anamnese.transcriptActiveNote}&ldquo;{interimTranscript}&rdquo;
              </p>
            )}
          </div>

          {/* Copilot Insights Card */}
          {copilotAnalysis && (
            <div className="w-full max-w-full overflow-hidden box-border p-5 rounded-xl bg-[#FAF8F5] border-2 border-[#D97706]/40 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-[#B45309]" />
                  <h3 className="font-serif text-base font-bold text-[#0F172A]">
                    {t.anamnese.aiInsightsTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={applySuggestions}
                  className="w-full sm:w-auto max-w-full whitespace-normal text-center leading-snug px-3 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-white bg-[#16A34A] rounded-lg hover:bg-[#15803D] transition-colors cursor-pointer shadow-sm"
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.anamnese.applySuggestions}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-1">
                  <span className="font-bold text-[#B45309]">{t.anamnese.suggestedFocus}</span>
                  <p className="font-serif font-bold text-[#0F172A] text-sm">
                    {copilotAnalysis.suggestedFocus}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-1">
                  <span className="font-bold text-[#B45309]">{t.anamnese.suggestedCentralIntention}</span>
                  <p className="font-medium text-[#0F172A]">{copilotAnalysis.centralIntention}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-1 md:col-span-2">
                  <span className="font-bold text-[#B45309]">{t.anamnese.clinicalComplaintsSummary}</span>
                  <p className="text-[#334155] leading-relaxed">{copilotAnalysis.clinicalComplaints}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-1 md:col-span-2">
                  <span className="font-bold text-[#B45309]">{t.anamnese.psychosomaticMapping}</span>
                  <p className="text-[#334155] leading-relaxed">{copilotAnalysis.psychosomaticMapping}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-white border border-[#E2E8F0] space-y-1.5 md:col-span-2">
                  <span className="font-bold text-[#B45309]">{t.anamnese.highlightedOrgansAndChakras}</span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {(copilotAnalysis.highlightedOrgansAndChakras || []).map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/40"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* BLOCO 3: Histórico Clínico Detalhado, Observações & Consentimento LGPD */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F172A] text-[#F59E0B] text-xs font-bold">
              3
            </span>
            <h2 className="font-serif text-lg font-bold text-[#0F172A]">
              {isPet
                ? t.anamnese.block3TitlePet
                : t.anamnese.block3Title}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="emotionalHistory"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                {isPet
                  ? t.anamnese.emotionalHistoryLabelPet
                  : t.anamnese.emotionalHistoryLabel}
              </label>
              <textarea
                id="emotionalHistory"
                rows={4}
                value={anamnesis.emotionalHistory}
                onChange={(e) => handleField('emotionalHistory', e.target.value)}
                placeholder={
                  isPet
                    ? t.anamnese.emotionalHistoryPlaceholderPet
                    : t.anamnese.emotionalHistoryPlaceholder
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
              />
            </div>

            <div>
              <label
                htmlFor="physicalSymptoms"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                {isPet
                  ? t.anamnese.physicalSymptomsLabelPet
                  : t.anamnese.physicalSymptomsLabel}
              </label>
              <textarea
                id="physicalSymptoms"
                rows={4}
                value={anamnesis.physicalSymptoms}
                onChange={(e) => handleField('physicalSymptoms', e.target.value)}
                placeholder={
                  isPet
                    ? t.anamnese.physicalSymptomsPlaceholderPet
                    : t.anamnese.physicalSymptomsPlaceholder
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
              />
            </div>

            <div>
              <label
                htmlFor="medicalTreatments"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                {isPet
                  ? t.anamnese.medicalTreatmentsLabelPet
                  : t.anamnese.medicalTreatmentsLabel}
              </label>
              <textarea
                id="medicalTreatments"
                rows={3}
                value={anamnesis.medicalTreatments}
                onChange={(e) => handleField('medicalTreatments', e.target.value)}
                placeholder={
                  isPet
                    ? t.anamnese.medicalTreatmentsPlaceholderPet
                    : t.anamnese.medicalTreatmentsPlaceholder
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
              />
            </div>

            <div>
              <label
                htmlFor="clinicalNotes"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                {t.anamnese.clinicalNotesLabel}
              </label>
              <textarea
                id="clinicalNotes"
                rows={3}
                value={anamnesis.clinicalNotes}
                onChange={(e) => handleField('clinicalNotes', e.target.value)}
                placeholder={
                  isPet
                    ? t.anamnese.clinicalNotesPlaceholderPet
                    : t.anamnese.clinicalNotesPlaceholder
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15"
              />
            </div>
          </div>

          {/* Bloco Ciência e Consentimento (LGPD) */}
          <div
            className={`rounded-xl border p-4 transition-colors ${
              anamnesis.lgpdConsent
                ? 'bg-[#DCFCE7]/35 border-[#16A34A]/45'
                : 'bg-[#FAF8F5] border-[#D97706]/45'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 ${
                    anamnesis.lgpdConsent ? 'text-[#16A34A]' : 'text-[#B45309]'
                  }`}
                />
                <span className="text-xs font-bold text-[#0F172A]">
                  {isPet
                    ? t.anamnese.lgpdTitlePet
                    : t.anamnese.lgpdTitle}
                </span>
              </div>
              {anamnesis.lgpdConsent && anamnesis.lgpdConsentDate && (
                <span className="text-[11px] font-mono tabular-nums text-[#166534]">
                  {t.anamnese.registeredAt} {formatConsentTimestamp(anamnesis.lgpdConsentDate)}
                </span>
              )}
            </div>

            <label
              htmlFor="lgpdConsent"
              className="flex items-start gap-2.5 cursor-pointer select-none"
            >
              <input
                id="lgpdConsent"
                type="checkbox"
                checked={Boolean(anamnesis.lgpdConsent)}
                onChange={(e) => handleLgpdToggle(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#0F172A] accent-[#0F172A] focus:ring-[#D97706] shrink-0 cursor-pointer"
              />
              <span className="text-xs leading-relaxed text-[#334155]">
                {isPet
                  ? t.anamnese.lgpdTextPet
                  : t.anamnese.lgpdText}
              </span>
            </label>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#64748B]">
              {!anamnesis.lgpdConsent
                ? isPet
                  ? t.anamnese.requiredFooterNotePet
                  : t.anamnese.requiredFooterNote
                : t.anamnese.requiredFooterNote}
            </p>
            <button
              type="submit"
              disabled={!canProceed}
              className="w-full sm:w-auto max-w-full px-4 sm:px-6 py-3 text-sm sm:text-base whitespace-normal text-center leading-snug inline-flex items-center justify-center gap-2 font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] hover:shadow-[0_0_16px_rgba(217,119,6,0.25)] disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span>{t.anamnese.saveAndProceed}</span>
              <ArrowRight className="w-4 h-4 text-[#F59E0B] shrink-0" />
            </button>
          </div>
        </section>
      </form>
    </div>
  );
};

