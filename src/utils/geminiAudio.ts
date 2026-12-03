import { CopilotAnalysisResult, InteragentType } from '../types/quantum';
import { FollowUpCategory } from './storage';

declare const process: { env: { GEMINI_API_KEY?: string; API_KEY?: string } };

export interface ExtractedAnamnesisFields {
  patientName?: string;
  birthDate?: string;
  mainComplaint?: string;
  clinicalHistory?: string;
  emotionalSymptoms?: string;
  medications?: string;
  lifestyleNotes?: string;
}

export interface GeminiAudioExtractionResult {
  transcription: string;
  extractedFields: ExtractedAnamnesisFields;
  copilotAnalysis: CopilotAnalysisResult;
  usedTextFallback?: boolean;
}

export interface ExtractAudioOptions {
  recordedBlob: Blob;
  patientName?: string;
  mainComplaint?: string;
  partialTranscript?: string;
  interagentType?: InteragentType;
  signal?: AbortSignal;
}

export interface FollowUpClinicalContextInput {
  bovis?: number;
  hawkins?: number;
  hawkinsLabel?: string;
  auricProtection?: number;
  stressLevel?: number;
  therapeuticFocus?: string;
  emotionalHistory?: string;
  imbalancedChakras?: string[];
  criticalOrgans?: string[];
  phaseLabel?: string;
  interagentType?: InteragentType;
  petSpecies?: string;
  tutorName?: string;
  chakrasSummary?: string;
}

export interface FollowUpAudioAnalysisInput {
  file: Blob;
  mimeType: string;
  fileName: string;
  patientName: string;
  category: FollowUpCategory;
  activeGraphics: string[];
  clinicalContext?: FollowUpClinicalContextInput;
  signal?: AbortSignal;
}

export interface FollowUpTextAnalysisInput {
  patientName: string;
  category: FollowUpCategory;
  narrative: string;
  activeGraphics: string[];
  clinicalContext?: FollowUpClinicalContextInput;
  signal?: AbortSignal;
}

export interface FollowUpAnalysisResult {
  transcription?: string;
  therapistAnalysis: string;
  patientFeedbackMessage: string;
}

export const GEMINI_API_KEY_STORAGE_KEY = 'maestro_gemini_api_key';
export const OPEN_PROFILE_MODAL_EVENT = 'maestro_open_profile_modal';
export const GEMINI_API_KEY_UPDATED_EVENT = 'maestro_gemini_api_key_updated';

export const PRIMARY_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const GEMINI_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
];

export function openProfileModalForApiKey(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(OPEN_PROFILE_MODAL_EVENT, { detail: { focusApiKey: true } })
  );
}

export class MissingGeminiApiKeyError extends Error {
  constructor() {
    super(
      'Chave API Gemini não configurada ou inválida. Preencha sua chave em Minha Clínica / Perfil → Chave API Gemini para ativar a Escuta Ativa e Análise IA.'
    );
    this.name = 'MissingGeminiApiKeyError';
  }
}

function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return err instanceof DOMException && err.name === 'AbortError';
}

function isAuthKeyError(err: unknown): boolean {
  if (err instanceof MissingGeminiApiKeyError) return true;
  const msg = err instanceof Error ? err.message : String(err);
  const code = (err as { code?: number })?.code;
  if (code === 400 && /API_KEY|key/i.test(msg)) return true;
  if (code === 401 || code === 403) return true;
  return /API_KEY_INVALID|PERMISSION_DENIED|API key not valid|consumer invalid|\b401\b|\b403\b/i.test(msg);
}

export function isMissingGeminiApiKeyError(err: unknown): boolean {
  if (err instanceof MissingGeminiApiKeyError) return true;
  return isAuthKeyError(err);
}

export function normalizeAudioBlobMimeType(blobOrMime: Blob | string): string {
  const raw = typeof blobOrMime === 'string' ? blobOrMime : blobOrMime?.type || '';
  return (raw || 'audio/webm').split(';')[0].trim() || 'audio/webm';
}

export function blobToCleanBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const cleanBase64 = result.includes('base64,')
        ? result.split('base64,')[1].trim()
        : result.trim();
      if (!cleanBase64) {
        reject(new Error('Não foi possível codificar o áudio gravado em Base64.'));
        return;
      }
      resolve(cleanBase64);
    };
    reader.onerror = () => reject(new Error('Falha ao ler os bytes da gravação de áudio.'));
    reader.readAsDataURL(blob);
  });
}

export function normalizeBirthDateInput(rawDate?: string): string {
  if (!rawDate || typeof rawDate !== 'string') return '';
  const trimmed = rawDate.trim();
  if (!trimmed) return '';

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const brMatch = trimmed.match(/^(\d{2})[/\-.](\d{2})[/\-.](\d{4})$/);
  if (brMatch) {
    const [, day, month, year] = brMatch;
    return `${year}-${month}-${day}`;
  }

  return '';
}

function sanitizeApiKeyCandidate(raw?: string): string {
  const cleaned = (raw || '').trim().replace(/['"]/g, '');
  if (!cleaned || cleaned === 'MY_GEMINI_API_KEY') {
    return '';
  }
  return cleaned;
}

export function getClientGeminiApiKey(): string {
  let storedKey = '';
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const rawStored =
        window.localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY) ||
        window.localStorage.getItem('maestro_gemini_api_key') ||
        '';
      storedKey = rawStored.trim().replace(/['"]/g, '');
      if (storedKey === 'MY_GEMINI_API_KEY') {
        storedKey = '';
      }
    }
  } catch {
    storedKey = '';
  }

  let viteKey = '';
  try {
    viteKey = sanitizeApiKeyCandidate(import.meta.env.VITE_GEMINI_API_KEY || '');
  } catch {
    viteKey = '';
  }

  let envKey = '';
  try {
    envKey = sanitizeApiKeyCandidate(
      process.env.GEMINI_API_KEY || process.env.API_KEY || ''
    );
  } catch {
    envKey = '';
  }

  return (storedKey || viteKey || envKey || '').trim().replace(/['"]/g, '');
}

export function saveClientGeminiApiKey(value: string): string {
  const cleaned = value.trim().replace(/['"]/g, '');
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (cleaned) {
        window.localStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
      }
      window.dispatchEvent(new CustomEvent(GEMINI_API_KEY_UPDATED_EVENT));
    }
  } catch {
    // Ignore storage write restrictions
  }
  return cleaned;
}

export interface GeminiRestPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

async function callDirectGeminiRest(
  model: string,
  apiKey: string,
  parts: GeminiRestPart[],
  signal?: AbortSignal
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [
      {
        parts,
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let parsed: { error?: { message?: string; code?: number; status?: string } } | undefined;
    try {
      parsed = JSON.parse(errorText);
    } catch {
      // not JSON
    }
    const status = response.status;
    const message =
      parsed?.error?.message ||
      `Erro na API Gemini (HTTP ${status}): ${errorText.slice(0, 200)}`;
    const err = new Error(message);
    (err as { code?: number }).code = parsed?.error?.code || status;
    (err as { status?: string }).status = parsed?.error?.status || '';
    throw err;
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  const text =
    candidate?.content?.parts
      ?.map((p: { text?: string }) => p.text)
      .filter(Boolean)
      .join('\n') || '';

  if (!text) {
    throw new Error('A API do Gemini retornou uma resposta sem conteúdo textual.');
  }

  return cleanModelJsonText(text);
}

async function generateJsonWithDirectRestFallback(
  parts: GeminiRestPart[],
  signal?: AbortSignal
): Promise<string> {
  const apiKey = getClientGeminiApiKey();
  if (!apiKey) {
    throw new MissingGeminiApiKeyError();
  }

  const modelsToTry = Array.from(new Set(GEMINI_FALLBACK_MODELS));
  let lastError: unknown = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      return await callDirectGeminiRest(model, apiKey, parts, signal);
    } catch (err) {
      lastError = err;
      if (isAbortError(err, signal) || isAuthKeyError(err)) {
        throw err;
      }
      const msg = err instanceof Error ? err.message : String(err);
      const code = (err as { code?: number })?.code;
      const isNotFoundOrUnavailable =
        code === 404 ||
        code === 503 ||
        /404|503|NOT_FOUND|UNAVAILABLE|overloaded|high demand/i.test(msg);

      if (isNotFoundOrUnavailable && i < modelsToTry.length - 1) {
        console.warn(
          `[Gemini REST] Modelo ${model} retornou indisponibilidade/404. Tentando próximo modelo (${modelsToTry[i + 1]}):`,
          msg
        );
        continue;
      }
      if (i === modelsToTry.length - 1) {
        throw err;
      }
    }
  }

  throw lastError || new Error('Todas as tentativas de chamada aos modelos Gemini falharam.');
}

function cleanModelJsonText(raw?: string): string {
  return (raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function cleanStr(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\*/g, '').trim() : '';
}

function mapTranscribedPayload(
  data: Record<string, unknown>,
  partialTranscript?: string,
  usedTextFallback = false
): GeminiAudioExtractionResult {
  const rawFields =
    data.extractedFields && typeof data.extractedFields === 'object'
      ? (data.extractedFields as Record<string, unknown>)
      : data;

  const transcription = (
    cleanStr(data.transcription ?? data.transcript) ||
    (partialTranscript || '').trim()
  ).trim();

  const mainComplaint = cleanStr(
    rawFields.mainComplaint ?? rawFields.centralIntention ?? data.centralIntention
  );
  const clinicalHistory = cleanStr(
    rawFields.clinicalHistory ?? rawFields.clinicalComplaints ?? data.clinicalComplaints
  );
  const emotionalSymptoms = cleanStr(
    rawFields.emotionalSymptoms ??
      rawFields.psychosomaticMapping ??
      data.psychosomaticMapping
  );

  const extractedFields: ExtractedAnamnesisFields = {
    patientName: cleanStr(rawFields.patientName),
    birthDate: normalizeBirthDateInput(cleanStr(rawFields.birthDate)),
    mainComplaint,
    clinicalHistory,
    emotionalSymptoms,
    medications: cleanStr(rawFields.medications),
    lifestyleNotes: cleanStr(rawFields.lifestyleNotes),
  };

  const rawOrgans =
    rawFields.highlightedOrgansAndChakras ?? data.highlightedOrgansAndChakras;

  const copilotAnalysis: CopilotAnalysisResult = {
    clinicalComplaints: cleanStr(rawFields.clinicalComplaints) || clinicalHistory,
    psychosomaticMapping: cleanStr(rawFields.psychosomaticMapping) || emotionalSymptoms,
    centralIntention: cleanStr(rawFields.centralIntention) || mainComplaint,
    suggestedFocus:
      cleanStr(rawFields.suggestedFocus ?? data.suggestedFocus) || 'Harmonização Integral',
    highlightedOrgansAndChakras: Array.isArray(rawOrgans)
      ? rawOrgans.map((item) => cleanStr(item)).filter(Boolean)
      : [],
  };

  return {
    transcription,
    extractedFields,
    copilotAnalysis,
    usedTextFallback,
  };
}

export async function extractAnamnesisFromTextWithGemini(options: {
  transcript: string;
  patientName?: string;
  mainComplaint?: string;
  interagentType?: InteragentType;
  signal?: AbortSignal;
}): Promise<GeminiAudioExtractionResult> {
  const { transcript, patientName, mainComplaint, interagentType, signal } = options;
  const cleanText = transcript.trim();
  if (!cleanText) {
    throw new Error('Transcrição vazia ou inválida para extração.');
  }

  const cleanName =
    typeof patientName === 'string' && patientName.trim() ? patientName.trim() : 'Paciente';
  const hasExplicitPatientName = Boolean(
    typeof patientName === 'string' && patientName.trim()
  );
  const cleanComplaint =
    typeof mainComplaint === 'string' && mainComplaint.trim() ? mainComplaint.trim() : '';
  const isPet = interagentType === 'pet';

  const complaintContext = cleanComplaint
    ? `\nQueixa/Foco Principal já informado pelo terapeuta: "${cleanComplaint}".`
    : '';
  const nameInstruction = hasExplicitPatientName
    ? `O nome do interagente já está definido no topo como "${cleanName}" (retorne "" em patientName para não sobrescrever).`
    : `Extraia o nome do paciente/animal se citado no relato, ou "".`;

  const prompt = `Você é o Copiloto Clínico IA do sistema "Maestro Quântico" (Maestro Terapias Vibracionais).
Analise a transcrição abaixo da escuta ativa de uma consulta presencial com ${isPet ? `o tutor do animal "${cleanName}"` : `o consulente "${cleanName}"`}.${complaintContext}
${nameInstruction}

TRANSCRIÇÃO AO VIVO DA SESSÃO:
"""
${cleanText}
"""

Extraia todos os campos da Ficha de Anamnese mencionados no relato (use "" quando não citado) e retorne EXCLUSIVAMENTE um JSON válido com esta estrutura exata:
{
  "transcription": "Texto revisado e pontuado da transcrição da sessão em português.",
  "extractedFields": {
    "patientName": "",
    "birthDate": "Data de nascimento no formato YYYY-MM-DD se mencionada, ou ''",
    "mainComplaint": "Queixa principal / intenção central do atendimento sintetizada para o campo Foco do Atendimento",
    "clinicalHistory": "Sintomas físicos, dores localizadas, diagnósticos clínicos e histórico físico relatado",
    "emotionalSymptoms": "Sintomas emocionais, mentais, traumas, ansiedade, luto ou correlação psicossomática relatada",
    "medications": "Medicações em uso, suplementos ou acompanhamento médico/veterinário mencionado, ou ''",
    "lifestyleNotes": "Observações de estilo de vida, sono, rotina, ambiente doméstico ou notas clínicas do terapeuta",
    "suggestedFocus": "Escolha o foco principal mais compatível entre: Saúde Física, Equilíbrio Emocional, Limpeza Espiritual, Prosperidade/Material, Relacionamentos ou Saúde Animal / PETS.",
    "highlightedOrgansAndChakras": ["Lista de órgãos, sistemas ANSAE e chakras associados às queixas"]
  }
}`;

  const parts: GeminiRestPart[] = [
    {
      text: prompt,
    },
  ];

  const jsonText = await generateJsonWithDirectRestFallback(parts, signal);
  if (!jsonText) {
    throw new Error('O Gemini retornou uma resposta vazia ao analisar a transcrição da anamnese.');
  }

  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  return mapTranscribedPayload(parsed, cleanText, true);
}

export async function extractAnamnesisFromAudioBlob(
  options: ExtractAudioOptions
): Promise<GeminiAudioExtractionResult> {
  const { recordedBlob, patientName, mainComplaint, partialTranscript, interagentType, signal } =
    options;

  if (!recordedBlob || recordedBlob.size === 0) {
    throw new Error('Nenhum áudio válido foi gravado para extração.');
  }

  const cleanMime = (recordedBlob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm';
  const audioBase64 = await blobToCleanBase64(recordedBlob);

  const runTextResilienceIfAvailable = async (
    audioErr: unknown
  ): Promise<GeminiAudioExtractionResult> => {
    if (
      isAbortError(audioErr, signal) ||
      isAuthKeyError(audioErr) ||
      isMissingGeminiApiKeyError(audioErr)
    ) {
      throw audioErr;
    }
    const cleanFallbackText = (partialTranscript || '').trim();
    if (!cleanFallbackText) {
      throw audioErr;
    }
    console.warn(
      'Via multimodal de áudio falhou; acionando Via de Resiliência Automática (Texto):',
      audioErr
    );
    return extractAnamnesisFromTextWithGemini({
      transcript: cleanFallbackText,
      patientName,
      mainComplaint,
      interagentType,
      signal,
    });
  };

  const cleanName =
    typeof patientName === 'string' && patientName.trim() ? patientName.trim() : 'Paciente';
  const hasExplicitPatientName = Boolean(
    typeof patientName === 'string' && patientName.trim()
  );
  const cleanComplaint =
    typeof mainComplaint === 'string' && mainComplaint.trim() ? mainComplaint.trim() : '';
  const isPet = interagentType === 'pet';
  const complaintHint = cleanComplaint
    ? `\nQueixa/Foco Principal já registrado pelo terapeuta: "${cleanComplaint}".`
    : '';
  const partialHint =
    typeof partialTranscript === 'string' && partialTranscript.trim()
      ? `\nRascunho parcial em tempo real (apoio para nomes próprios): "${partialTranscript.trim()}"`
      : '';
  const nameInstruction = hasExplicitPatientName
    ? `\nO nome do interagente já está preenchido no topo como "${cleanName}" (retorne "" em patientName para preservá-lo).`
    : '';

  const prompt = `Você é o Copiloto Clínico IA do sistema "Maestro Quântico" (Maestro Terapias Vibracionais).
Ouça atentamente a gravação de áudio da consulta presencial com ${isPet ? `o tutor do animal "${cleanName}"` : `o consulente "${cleanName}"`}.${complaintHint}${partialHint}${nameInstruction}

Execute duas ações em uma única resposta JSON:
1. Transcreva literalmente e com fidelidade em português brasileiro tudo o que foi falado na gravação.
2. Extraia os campos da Ficha de Anamnese mencionados no áudio (use "" quando não citado).

Retorne EXCLUSIVAMENTE um JSON válido com esta estrutura exata:
{
  "transcription": "Transcrição literal, limpa e pontuada da gravação em português.",
  "extractedFields": {
    "patientName": "Nome completo do paciente ou animal se mencionado no áudio, ou ''",
    "birthDate": "Data de nascimento no formato YYYY-MM-DD se mencionada, ou ''",
    "mainComplaint": "Queixa principal / intenção central do atendimento sintetizada para o campo Foco do Atendimento",
    "clinicalHistory": "Sintomas físicos, dores localizadas, diagnósticos clínicos e histórico físico relatado",
    "emotionalSymptoms": "Sintomas emocionais, mentais, traumas, ansiedade, luto ou correlação psicossomática relatada",
    "medications": "Medicações em uso, suplementos ou acompanhamento médico/veterinário mencionado, ou ''",
    "lifestyleNotes": "Observações de estilo de vida, sono, rotina, ambiente doméstico ou notas clínicas do terapeuta",
    "suggestedFocus": "Escolha o foco principal mais compatível entre: Saúde Física, Equilíbrio Emocional, Limpeza Espiritual, Prosperidade/Material, Relacionamentos ou Saúde Animal / PETS.",
    "highlightedOrgansAndChakras": ["Lista de órgãos, sistemas ANSAE e chakras associados às queixas"]
  }
}`;

  try {
    const parts: GeminiRestPart[] = [
      {
        inlineData: {
          mimeType: cleanMime,
          data: audioBase64,
        },
      },
      { text: prompt },
    ];

    const jsonText = await generateJsonWithDirectRestFallback(parts, signal);
    if (!jsonText) {
      throw new Error('O Gemini retornou uma resposta vazia ao transcrever o áudio.');
    }

    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    return mapTranscribedPayload(parsed, partialTranscript, false);
  } catch (audioErr) {
    return runTextResilienceIfAvailable(audioErr);
  }
}

export async function analyzeAnamnesisTextWithGemini(options: {
  transcript: string;
  patientName?: string;
  mainComplaint?: string;
  signal?: AbortSignal;
}): Promise<CopilotAnalysisResult> {
  const result = await extractAnamnesisFromTextWithGemini(options);
  return result.copilotAnalysis;
}

export async function analyzeFollowUpAudioWithGemini(
  input: FollowUpAudioAnalysisInput
): Promise<FollowUpAnalysisResult> {
  const { file, mimeType, patientName, category, activeGraphics, clinicalContext, signal } =
    input;

  const cleanMime = (file.type || mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
  const audioBase64 = await blobToCleanBase64(file);

  const categoryLabelMap: Record<FollowUpCategory, string> = {
    sonho: 'Sonho / Simbologia Onírica',
    catarse_sintoma: 'Sintoma Físico / Catarse de Limpeza',
    evolucao_emocional: 'Evolução Emocional / Percepção Mental',
    retorno_geral: 'Retorno Geral de Acompanhamento',
  };
  const graphicsText =
    activeGraphics.length > 0
      ? activeGraphics.join(', ')
      : 'Nenhum gráfico ativo no momento';

  const contextLines = [
    clinicalContext?.therapeuticFocus
      ? `Intenção central da anamnese: ${clinicalContext.therapeuticFocus}`
      : '',
    typeof clinicalContext?.bovis === 'number'
      ? `Nível de Bovis aferido: ${clinicalContext.bovis.toLocaleString('pt-BR')} Å`
      : '',
    clinicalContext?.hawkinsLabel
      ? `Escala de Hawkins: ${clinicalContext.hawkinsLabel}`
      : typeof clinicalContext?.hawkins === 'number'
      ? `Escala de Hawkins: ${clinicalContext.hawkins} Hz`
      : '',
    typeof clinicalContext?.auricProtection === 'number'
      ? `Proteção áurica: ${clinicalContext.auricProtection}%`
      : '',
    clinicalContext?.imbalancedChakras?.length
      ? `Chakras em desequilíbrio: ${clinicalContext.imbalancedChakras.join(', ')}`
      : clinicalContext?.chakrasSummary
      ? `Chakras: ${clinicalContext.chakrasSummary}`
      : '',
    clinicalContext?.criticalOrgans?.length
      ? `Órgãos em alerta: ${clinicalContext.criticalOrgans.join(', ')}`
      : '',
    clinicalContext?.phaseLabel ? `Fase da mesa: ${clinicalContext.phaseLabel}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const prompt = `Você é o Analista Clínico Integrativo e Simbólico do sistema "Maestro Quântico" (Maestro Terapias Vibracionais, conduzido pelo terapeuta Giovani Caetano).
Ouça atentamente este áudio enviado pelo paciente "${patientName}" (categoria: ${categoryLabelMap[category]}).
Gráficos radiônicos ativos na mesa neste momento: ${graphicsText}.
${contextLines ? `Contexto clínico do paciente: ${contextLines}.` : ''}

Execute duas etapas e retorne EXCLUSIVAMENTE um JSON válido com estas três chaves:
{
  "transcription": "Transcrição fiel em português brasileiro de tudo o que foi relatado no áudio.",
  "therapistAnalysis": "Análise clínica objetiva para o terapeuta cruzando os símbolos/sintomas do áudio com os gráficos radiônicos ativos, chakras, Bovis, Hawkins e histórico.",
  "patientFeedbackMessage": "Mensagem acolhedora, tranquilizadora e humanizada pronta para enviar ao paciente via WhatsApp (sem asteriscos ou markdown)."
}`;

  const parts: GeminiRestPart[] = [
    {
      inlineData: {
        mimeType: cleanMime,
        data: audioBase64,
      },
    },
    { text: prompt },
  ];

  const jsonText = await generateJsonWithDirectRestFallback(parts, signal);
  if (!jsonText) {
    throw new Error('O Gemini retornou uma resposta vazia ao transcrever o áudio do diário.');
  }
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  return {
    transcription: cleanStr(parsed.transcription),
    therapistAnalysis: cleanStr(parsed.therapistAnalysis),
    patientFeedbackMessage: cleanStr(parsed.patientFeedbackMessage),
  };
}

export async function analyzeFollowUpTextWithGemini(
  input: FollowUpTextAnalysisInput
): Promise<FollowUpAnalysisResult> {
  const { patientName, category, narrative, activeGraphics, clinicalContext, signal } = input;

  const graphicsText =
    activeGraphics.length > 0
      ? activeGraphics.join(', ')
      : 'Nenhum gráfico ativo no momento';
  const contextLines = [
    clinicalContext?.therapeuticFocus
      ? `Intenção central: ${clinicalContext.therapeuticFocus}`
      : '',
    typeof clinicalContext?.bovis === 'number'
      ? `Bovis: ${clinicalContext.bovis.toLocaleString('pt-BR')} Å`
      : '',
    clinicalContext?.hawkinsLabel
      ? `Hawkins: ${clinicalContext.hawkinsLabel}`
      : typeof clinicalContext?.hawkins === 'number'
      ? `Hawkins: ${clinicalContext.hawkins} Hz`
      : '',
    typeof clinicalContext?.auricProtection === 'number'
      ? `Proteção áurica: ${clinicalContext.auricProtection}%`
      : '',
    clinicalContext?.imbalancedChakras?.length
      ? `Chakras em desequilíbrio: ${clinicalContext.imbalancedChakras.join(', ')}`
      : clinicalContext?.chakrasSummary
      ? `Chakras: ${clinicalContext.chakrasSummary}`
      : '',
    clinicalContext?.criticalOrgans?.length
      ? `Órgãos em alerta: ${clinicalContext.criticalOrgans.join(', ')}`
      : '',
    clinicalContext?.phaseLabel ? `Fase da mesa: ${clinicalContext.phaseLabel}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const prompt = `Você é o Analista Clínico Integrativo e Simbólico do sistema "Maestro Quântico" (Maestro Terapias Vibracionais).
Analise o relato abaixo do paciente "${patientName}" (categoria: ${category}).
Gráficos ativos na mesa: ${graphicsText}.
${contextLines ? `Contexto clínico: ${contextLines}.` : ''}

RELATO DO PACIENTE:
"""
${narrative.trim()}
"""

Retorne EXCLUSIVAMENTE um JSON válido com estas duas chaves:
{
  "therapistAnalysis": "Análise clínica cruzando o relato com os gráficos ativos, chakras, Bovis, Hawkins e histórico.",
  "patientFeedbackMessage": "Devolutiva acolhedora, tranquilizadora e humanizada pronta para enviar ao paciente por WhatsApp (sem asteriscos)."
}`;

  const parts: GeminiRestPart[] = [
    { text: prompt },
  ];

  const jsonText = await generateJsonWithDirectRestFallback(parts, signal);
  if (!jsonText) {
    throw new Error('O Gemini retornou uma resposta vazia ao analisar o relato.');
  }
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  return {
    therapistAnalysis: cleanStr(parsed.therapistAnalysis),
    patientFeedbackMessage: cleanStr(parsed.patientFeedbackMessage),
  };
}

export interface LongitudinalEvolutionAnalysisInput {
  patientName: string;
  cycles: Array<{
    sessionType: string;
    date: string;
    bovis: number;
    hawkinsHz: number;
    hawkinsLabel: string;
    stressLevel: number;
    auricProtection: number;
    auricSize: string;
    imbalancedChakras: string[];
    criticalOrgans: string[];
    therapeuticFocus: string;
  }>;
  signal?: AbortSignal;
}

export async function analyzeLongitudinalEvolutionWithGemini(
  input: LongitudinalEvolutionAnalysisInput
): Promise<{ parecer: string; harmonizados: string[]; prioritarios: string[] }> {
  const { patientName, cycles, signal } = input;
  const cyclesText = cycles
    .map(
      (c, idx) =>
        `Ciclo ${idx + 1} (${c.sessionType} - ${c.date}): Foco: ${c.therapeuticFocus} | Bovis: ${c.bovis.toLocaleString('pt-BR')} Å | Hawkins: ${c.hawkinsHz} Hz (${c.hawkinsLabel}) | Estresse: ${c.stressLevel}/9 | Proteção Áurica: ${c.auricProtection}% (${c.auricSize}) | Chakras em desequilíbrio: ${c.imbalancedChakras.join(', ') || 'Nenhum'} | Órgãos em alerta: ${c.criticalOrgans.join(', ') || 'Nenhum'}`
    )
    .join('\n');

  const prompt = `Você é o Especialista Sênior em Radiestesia Terapêutica e Análise Longitudinal do sistema "Maestro Quântico".
Analise a evolução dos ciclos terapêuticos do paciente "${patientName}" abaixo:

${cyclesText}

Retorne EXCLUSIVAMENTE um JSON válido com esta estrutura exata:
{
  "parecer": "Parecer clínico evolutivo detalhado destacando a progressão energética (Bovis, Hawkins, estresse, chakras), o que melhorou, o que ainda requer atenção e a recomendação de próxima conduta (ou Alta Radiestésica se houver homeostase consolidada).",
  "harmonizados": ["Lista de aspectos ou órgãos que já atingiram homeostase ou foram 100% harmonizados"],
  "prioritarios": ["Lista de pontos que exigem atenção prioritária nos próximos ciclos"]
}`;

  const parts: GeminiRestPart[] = [{ text: prompt }];
  const jsonText = await generateJsonWithDirectRestFallback(parts, signal);
  if (!jsonText) {
    throw new Error('O Gemini retornou uma resposta vazia na análise evolutiva.');
  }
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const harmonizados = Array.isArray(parsed.harmonizados)
    ? parsed.harmonizados.map((i) => String(i))
    : [];
  const prioritarios = Array.isArray(parsed.prioritarios)
    ? parsed.prioritarios.map((i) => String(i))
    : [];
  return {
    parecer: cleanStr(parsed.parecer),
    harmonizados,
    prioritarios,
  };
}

