import { GoogleGenAI } from '@google/genai';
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

export function openProfileModalForApiKey(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(OPEN_PROFILE_MODAL_EVENT, { detail: { focusApiKey: true } })
  );
}

export class MissingGeminiApiKeyError extends Error {
  constructor() {
    super(
      'Chave API Gemini não configurada. Preencha sua chave em Minha Clínica / Perfil → Chave API Gemini para ativar a Escuta Ativa e Análise IA.'
    );
    this.name = 'MissingGeminiApiKeyError';
  }
}

export function isMissingGeminiApiKeyError(err: unknown): boolean {
  if (err instanceof MissingGeminiApiKeyError) return true;
  if (err instanceof Error) {
    return (
      err.name === 'MissingGeminiApiKeyError' ||
      /Chave API Gemini/i.test(err.message) ||
      /API_KEY_INVALID|PERMISSION_DENIED|API key not valid/i.test(err.message)
    );
  }
  return false;
}

export function normalizeAudioBlobMimeType(blobOrMime: Blob | string): string {
  const raw = typeof blobOrMime === 'string' ? blobOrMime : blobOrMime.type || '';
  const base = raw.split(';')[0]?.trim().toLowerCase() || '';

  const aliases: Record<string, string> = {
    'audio/ogg': 'audio/ogg',
    'application/ogg': 'audio/ogg',
    'audio/opus': 'audio/ogg',
    'audio/mpeg': 'audio/mp3',
    'audio/mp3': 'audio/mp3',
    'audio/mp4': 'audio/mp4',
    'audio/x-m4a': 'audio/mp4',
    'audio/m4a': 'audio/mp4',
    'video/mp4': 'audio/mp4',
    'audio/wav': 'audio/wav',
    'audio/x-wav': 'audio/wav',
    'audio/wave': 'audio/wav',
    'audio/webm': 'audio/webm',
    'video/webm': 'audio/webm',
    'audio/aac': 'audio/aac',
    'audio/flac': 'audio/flac',
  };

  return aliases[base] || base || 'audio/webm';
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

export const PRIMARY_GEMINI_MODEL = 'gemini-flash-latest';
export const FALLBACK_GEMINI_MODEL = 'gemini-flash-lite-latest';
export const GEMINI_API_KEY_UPDATED_EVENT = 'maestro_gemini_api_key_updated';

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
      const rawStored = window.localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY);
      if (rawStored) {
        storedKey = rawStored.trim().replace(/['"]/g, '');
        if (storedKey === 'MY_GEMINI_API_KEY') {
          storedKey = '';
        }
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

  return storedKey || viteKey || envKey || '';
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

function requireDirectGeminiClient(): GoogleGenAI {
  let apiKey = '';
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const rawStored = window.localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY);
      if (rawStored) {
        const cleaned = rawStored.trim().replace(/['"]/g, '');
        if (cleaned && cleaned !== 'MY_GEMINI_API_KEY') {
          apiKey = cleaned;
        }
      }
    }
  } catch {
    // Ignore storage read error
  }

  if (!apiKey) {
    apiKey = getClientGeminiApiKey();
  }

  if (!apiKey) {
    throw new MissingGeminiApiKeyError();
  }
  return new GoogleGenAI({ apiKey });
}

function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  return err instanceof DOMException && err.name === 'AbortError';
}

function isAuthKeyError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /API_KEY_INVALID|PERMISSION_DENIED|API key not valid|\b401\b|\b403\b/i.test(msg);
}

async function generateJsonWithGeminiFallback(
  ai: GoogleGenAI,
  contents: unknown,
  signal?: AbortSignal
): Promise<string> {
  const callModel = async (
    model: string,
    useZeroThinkingBudget: boolean
  ): Promise<string> => {
    const response = await ai.models.generateContent({
      model,
      contents: contents as any,
      config: {
        ...(useZeroThinkingBudget
          ? { thinkingConfig: { thinkingBudget: 0 } }
          : {}),
        responseMimeType: 'application/json',
        abortSignal: signal,
      },
    });
    return cleanModelJsonText(response.text);
  };

  const tryModelWithThinkingFallback = async (model: string): Promise<string> => {
    try {
      return await callModel(model, true);
    } catch (err) {
      if (isAbortError(err, signal) || isAuthKeyError(err)) {
        throw err;
      }
      const msg = err instanceof Error ? err.message : String(err);
      if (/thinking/i.test(msg)) {
        return await callModel(model, false);
      }
      throw err;
    }
  };

  try {
    return await tryModelWithThinkingFallback(PRIMARY_GEMINI_MODEL);
  } catch (primaryErr) {
    if (isAbortError(primaryErr, signal) || isAuthKeyError(primaryErr)) {
      throw primaryErr;
    }

    console.warn(
      `[Gemini] Erro de disponibilidade/cota no modelo principal (${PRIMARY_GEMINI_MODEL}). Acionando fallback automático para (${FALLBACK_GEMINI_MODEL}):`,
      primaryErr
    );

    try {
      return await tryModelWithThinkingFallback(FALLBACK_GEMINI_MODEL);
    } catch (fallbackErr) {
      if (isAbortError(fallbackErr, signal) || isAuthKeyError(fallbackErr)) {
        throw fallbackErr;
      }
      throw fallbackErr;
    }
  }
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

  const directAi = requireDirectGeminiClient();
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

  const jsonText = await generateJsonWithGeminiFallback(directAi, prompt, signal);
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

  const directAi = requireDirectGeminiClient();
  const audioBase64 = await blobToCleanBase64(recordedBlob);
  const mimeType = (recordedBlob.type || '').split(';')[0] || 'audio/webm';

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
    const jsonText = await generateJsonWithGeminiFallback(
      directAi,
      [
        {
          inlineData: {
            data: audioBase64,
            mimeType,
          },
        },
        { text: prompt },
      ],
      signal
    );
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

  const directAi = requireDirectGeminiClient();
  const audioBase64 = await blobToCleanBase64(file);
  const normalizedMime = (file.type || '').split(';')[0] || (mimeType || '').split(';')[0] || 'audio/webm';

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

  const jsonText = await generateJsonWithGeminiFallback(
    directAi,
    [
      {
        inlineData: {
          data: audioBase64,
          mimeType: normalizedMime,
        },
      },
      { text: prompt },
    ],
    signal
  );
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

  const directAi = requireDirectGeminiClient();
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

  const jsonText = await generateJsonWithGeminiFallback(directAi, prompt, signal);
  if (!jsonText) {
    throw new Error('O Gemini retornou uma resposta vazia ao analisar o relato.');
  }
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  return {
    therapistAnalysis: cleanStr(parsed.therapistAnalysis),
    patientFeedbackMessage: cleanStr(parsed.patientFeedbackMessage),
  };
}
