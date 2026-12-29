import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Compass,
  HeartHandshake,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  PawPrint,
  Plus,
  Rows2,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react';
import { HelpButton } from './HelpButton';
import {
  AnsaeChakraReading,
  AnsaeOrganReading,
  AnsaeSystemCode,
  AnsaeSystemReading,
  AuraProtectionLevel,
  AuraSizeLevel,
  BiometerDefinition,
  CHAKRA_COLORS,
  ChakraPolarityStatus,
  ClinicalAnsaeRhenSheet,
  HAWKINS_SCALE_TABLE,
  LifeAreaRating,
  PRIMARY_AURIC_COLORS,
  RootProblemDomain,
  SECONDARY_AURIC_COLORS,
  analyzeAuricColorsChakraCorrelation,
  getAuraSizeLabelFromPercent,
  getChakraColor,
  getHawkinsLabelByHz,
} from '../types/clinical';
import {
  ChakraReading,
  OrganicSystemStatus,
  PatientAnamnesis,
  SensitivityReading,
} from '../types/quantum';
import {
  INTERFERENCE_OPTIONS,
  evaluateAntiCatharsis,
  formatAngstromsBR,
  formatInteragentBirthOrAge,
  formatInteragentDisplayLabel,
  getHawkinsLevelInfo,
  isCompanyInteragent,
  isPetInteragent,
  isRadionicBoardNone,
} from '../utils/antiCatharsis';
import {
  ANSAE_SYSTEMS_META,
  BACKUP_RESTORED_EVENT,
  createDefaultAnsaeRhenSheet,
  createEmptyClinicalState,
  getAnsaeDraftForSession,
  loadBiometerOverrides,
  loadClinicalDatabase,
  loadCustomBiometers,
  loadHiddenOfficialBiometers,
  normalizeAnsaeSheet,
  saveClinicalDatabase,
  saveCustomBiometers,
  saveHiddenOfficialBiometers,
} from '../utils/storage';
import { QuantumRoomSession } from '../types/quantum';
import {
  analyzeLongitudinalEvolutionWithGemini,
  getClientGeminiApiKey,
  isMissingGeminiApiKeyError,
  openProfileModalForApiKey,
} from '../utils/geminiAudio';
import { BUILTIN_32_BIOMETERS } from '../data/biometrosData';
import { BiometrosModal, resolveBiometerImageUrl } from './BiometrosModal';
import { useLanguage } from '../i18n/LanguageContext';
import { translateTherapeuticFocus, translateDynamicLabel, translateHawkinsEntry, translateAuricColor, translateInterference, translateImplant, translateKarmic, translateVirtue, translateOrgan, translateChakraShortName } from '../i18n/translations';
import { LanguageCode } from '../i18n/translations';

interface SintoniaSensitivaProps {
  anamnesis: PatientAnamnesis;
  sensitivity: SensitivityReading;
  currentSessionId?: string;
  sessions?: QuantumRoomSession[];
  onSelectSession?: (id: string) => void;
  onReevaluate?: () => void;
  onChange: (updated: SensitivityReading) => void;
  onProcessProtocol: () => void;
  onBackToAnamnesis: () => void;
}

const getRootDomainOptions = (language: LanguageCode) => [
  {
    id: 'Físico' as RootProblemDomain,
    title: language === 'pt' ? 'Físico' : language === 'en' ? 'Physical' : 'Físico',
    hint: language === 'pt' ? 'Vitalidade somática e campo físico' : language === 'en' ? 'Somatic vitality and physical field' : 'Vitalidad somática y campo físico',
  },
  {
    id: 'Emocional' as RootProblemDomain,
    title: language === 'pt' ? 'Emocional' : language === 'en' ? 'Emotional' : 'Emocional',
    hint: language === 'pt' ? 'Eixo afetivo, traumas e plexo' : language === 'en' ? 'Affective axis, traumas and plexus' : 'Eje afectivo, traumas y plexo',
  },
  {
    id: 'Mental' as RootProblemDomain,
    title: language === 'pt' ? 'Mental' : language === 'en' ? 'Mental' : 'Mental',
    hint: language === 'pt' ? 'Sobrecarga psíquica e crenças' : language === 'en' ? 'Psychic overload and beliefs' : 'Sobrecarga psíquica y creencias',
  },
  {
    id: 'Espiritual' as RootProblemDomain,
    title: language === 'pt' ? 'Espiritual' : language === 'en' ? 'Spiritual' : 'Espiritual',
    hint: language === 'pt' ? 'Distúrbios, implantes e carmas' : language === 'en' ? 'Disturbances, implants and karma' : 'Disturbios, implantes y karmas',
  },
  {
    id: 'Aura' as RootProblemDomain,
    title: language === 'pt' ? 'Aura' : language === 'en' ? 'Aura' : 'Aura',
    hint: language === 'pt' ? 'Proteção, tamanho e cromoterapia' : language === 'en' ? 'Protection, size and color therapy' : 'Protección, tamaño y cromoterapia',
  },
  {
    id: 'Órgãos' as RootProblemDomain,
    title: language === 'pt' ? 'Órgãos' : language === 'en' ? 'Organs' : 'Órganos',
    hint: language === 'pt' ? '15 sistemas ANSAE e 38 órgãos' : language === 'en' ? '15 ANSAE systems and 38 organs' : '15 sistemas ANSAE y 38 órganos',
  },
];

const CHAKRA_SHORT_NAMES = [
  'Coronário',
  'Frontal',
  'Laríngeo',
  'Cardíaco',
  'Plexo Solar',
  'Sacro',
  'Básico',
];

const AURA_PROTECTION_ACTIVE_CLASSES: Record<AuraProtectionLevel, string> = {
  'Aberta 0%': 'bg-[#DC2626] text-[#FFFFFF] border-[#B91C1C] shadow-sm',
  'Média 50%': 'bg-[#EAB308] text-[#0F172A] border-[#CA8A04] shadow-sm',
  'Fechada 100%': 'bg-[#16A34A] text-[#FFFFFF] border-[#15803D] shadow-sm',
};

const AURA_SIZE_ACTIVE_CLASSES: Record<AuraSizeLevel, string> = {
  Encolhida: 'bg-[#DC2626] text-[#FFFFFF] border-[#B91C1C] shadow-sm',
  Regular: 'bg-[#EAB308] text-[#0F172A] border-[#CA8A04] shadow-sm',
  Expandida: 'bg-[#16A34A] text-[#FFFFFF] border-[#15803D] shadow-sm',
};

const SECONDARY_COLOR_NAMES = new Set(SECONDARY_AURIC_COLORS.map((c) => c.name));

const NEUTRAL_AURIC_BUTTON_CLASSES =
  'bg-white text-slate-700 border-slate-200 hover:bg-slate-50';

const LIFE_AREAS_CONFIG: Array<{
  key: keyof ClinicalAnsaeRhenSheet['lifeAreas'];
  label: string;
}> = [
  { key: 'familiar', label: 'Familiar' },
  { key: 'relacionamentoAfetivo', label: 'Relacionamento Afetivo' },
  { key: 'profissional', label: 'Profissional' },
  { key: 'financeiro', label: 'Financeiro' },
  { key: 'missaoDeVida', label: 'Missão de Vida' },
];

const LIFE_AREA_RATINGS: LifeAreaRating[] = ['Péssimo', 'Ruim', 'Bom', 'Excelente'];

const IMPLANT_OPTIONS = [
  'Chip / Dispositivo Astral',
  'Selo de Limitação Mental',
  'Implante Emocional no Plexo',
  'Bloqueio Vocal / Laríngeo',
];

const KARMIC_OPTIONS = [
  'Voto de Escassez / Pobreza',
  'Contrato de Autossacrifício',
  'Pendência Ancestral Familiar',
  'Pacto de Culpa / Expiação',
];

const ACTIVE_VIRTUE_OPTIONS = [
  'Coragem',
  'Discernimento',
  'Fé & Entrega',
  'Empatia',
  'Resiliência',
  'Criatividade',
  'Honestidade',
  'Generosidade',
];

const ANCHOR_VIRTUE_OPTIONS = [
  'Serenidade',
  'Perdão',
  'Vitalidade',
  'Prosperidade Ética',
  'Amor Incondicional',
  'Paciência',
  'Autoconfiança',
  'Limites Saudáveis',
];

const getRadionicBoardOptions = (language: LanguageCode) => {
  if (language === 'en') {
    return [
      'None',
      'Asepsis & Anti-Catharsis Shielding Board',
      'High Vitality Quantum Radionic Board',
      'Spiritual & Karmic Radionic Board (RHEN)',
      'Apometric & Subtle Depossession Board',
      'Prosperity & Mission Alignment Board',
    ];
  }
  if (language === 'es') {
    return [
      'Ninguna',
      'Mesa de Asepsia y Blindaje Anti-Catarsis',
      'Mesa Radiónica Cuántica de Alta Vitalidad',
      'Mesa Radiónica Espiritual y Kármica (RHEN)',
      'Mesa Apométrica y Desobsesión Sutil',
      'Mesa de Prosperidad y Alineación de Misión',
    ];
  }
  return [
    'Nenhuma',
    'Mesa de Assepsia & Blindagem Anti-Catarse',
    'Mesa Radiônica Quântica de Alta Vitalidade',
    'Mesa Radiônica Espiritual & Cármica (RHEN)',
    'Mesa Apométrica & Desobsessão Sutil',
    'Mesa de Prosperidade & Alinhamento de Missão',
  ];
};

const SYSTEM_CODES_ORDER: AnsaeSystemCode[] = [
  'SC',
  'SD',
  'SEnd',
  'SExc',
  'SI',
  'SL',
  'SNC',
  'SNP',
  'SRep',
  'SResp',
  'SS',
  'SU',
  'SEsq',
  'SM',
  'ST',
];

export type SintoniaContextKey =
  | 'electromagnetic'
  | 'chakras'
  | 'aura_bovis'
  | 'hawkins_stress'
  | 'causes_triage'
  | 'ansae_organs'
  | 'therapeutics'
  | 'pets_animal';

export interface ContextualBiometerConfig {
  key: SintoniaContextKey;
  shortLabel: string;
  sectionTitle: string;
  primaryHints: string[];
  fallbackIds: string[];
  shortcutHints: Array<{ label: string; hints: string[]; fallbackIds: string[] }>;
}

export const CONTEXTUAL_BIOMETER_MAP: Record<SintoniaContextKey, ContextualBiometerConfig> = {
  electromagnetic: {
    key: 'electromagnetic',
    shortLabel: 'Corpos Sutis',
    sectionTitle: 'Campos Eletromagnéticos / Corpos Sutis',
    primaryHints: ['Relógio Radiestésico Completo'],
    fallbackIds: ['bio-02'],
    shortcutHints: [
      {
        label: 'Análise Completa',
        hints: ['Análise Completa (Bovis, Chakras & Aura)', 'Análise Completa'],
        fallbackIds: ['bio-48'],
      },
      {
        label: 'Pesquisa Geral',
        hints: ['Pesquisa Geral'],
        fallbackIds: ['bio-03'],
      },
    ],
  },
  chakras: {
    key: 'chakras',
    shortLabel: '7 Chakras',
    sectionTitle: 'Avaliação dos 7 Chakras',
    primaryHints: ['Avaliação dos Chakras'],
    fallbackIds: ['bio-07'],
    shortcutHints: [
      {
        label: 'Análise dos Sete Chakras',
        hints: ['Análise dos Sete Chakras'],
        fallbackIds: ['bio-08'],
      },
      {
        label: 'Análise das Glândulas',
        hints: ['Análise das Glândulas'],
        fallbackIds: ['bio-41'],
      },
    ],
  },
  aura_bovis: {
    key: 'aura_bovis',
    shortLabel: 'Bovis & Aura',
    sectionTitle: 'Campo Áurico & Energia de Saúde (Bovis)',
    primaryHints: ['Biômetro de Bovis', 'Taxa de Vibração no Biômetro de Bovis'],
    fallbackIds: ['bio-100', 'bio-17'],
    shortcutHints: [
      {
        label: 'Saúde Integral',
        hints: ['Saúde Integral'],
        fallbackIds: ['bio-17'],
      },
      {
        label: 'Análise da Aura',
        hints: ['Análise da Aura (Cores & Dimensão em cm)', 'Análise da Aura'],
        fallbackIds: ['bio-49', 'bio-42'],
      },
    ],
  },
  hawkins_stress: {
    key: 'hawkins_stress',
    shortLabel: 'Ágatha / Estresse',
    sectionTitle: 'Escala de Consciência / Hawkins / Estresse',
    primaryHints: ['Escala de Ágatha', 'Escala de Ágatha / Hawkins'],
    fallbackIds: ['bio-23'],
    shortcutHints: [
      {
        label: 'Níveis de Stress',
        hints: ['Níveis de Stress'],
        fallbackIds: ['bio-85'],
      },
      {
        label: 'Equilíbrio Yin & Yang',
        hints: ['Equilíbrio Yin & Yang'],
        fallbackIds: ['bio-68'],
      },
    ],
  },
  causes_triage: {
    key: 'causes_triage',
    shortLabel: 'Causas & Triagem',
    sectionTitle: 'Diagnóstico de Causas / Etiologia / Triagem',
    primaryHints: [
      'Causas Psicológicas / Espirituais / Físicas',
      'Causas Psicológicas, Espirituais & Físicas',
    ],
    fallbackIds: ['bio-06'],
    shortcutHints: [
      {
        label: 'Encontrar a Causa Raiz',
        hints: ['Encontrar a Causa Raiz'],
        fallbackIds: ['bio-05'],
      },
      {
        label: 'Leitura Inicial dos Trabalhos',
        hints: ['Leitura Inicial dos Trabalhos'],
        fallbackIds: ['bio-01'],
      },
      {
        label: 'Origem do Evento - Raiz',
        hints: ['Origem do Evento - Raiz'],
        fallbackIds: ['bio-04'],
      },
    ],
  },
  ansae_organs: {
    key: 'ansae_organs',
    shortLabel: 'Órgãos ANSAE',
    sectionTitle: 'Sistemas, Órgãos e Glândulas (ANSAE)',
    primaryHints: ['Órgãos, Sistemas e Glândulas'],
    fallbackIds: ['bio-16'],
    shortcutHints: [
      {
        label: 'Relógio Radiestésico Completo',
        hints: ['Relógio Radiestésico Completo'],
        fallbackIds: ['bio-02'],
      },
      {
        label: 'Pesquisa de Saúde',
        hints: ['Pesquisa de Saúde (Órgãos, Sistemas & Glândulas 0%–100%)', 'Pesquisa Saúde'],
        fallbackIds: ['bio-94', 'bio-18'],
      },
    ],
  },
  therapeutics: {
    key: 'therapeutics',
    shortLabel: 'Florais & Apoios',
    sectionTitle: 'Apoios Terapêuticos / Florais',
    primaryHints: ['Grupos Florais de Bach'],
    fallbackIds: ['bio-32'],
    shortcutHints: [
      {
        label: 'Florais de Bach',
        hints: ['Florais de Bach', 'Florais de Bach (38 Essências)'],
        fallbackIds: ['bio-31'],
      },
      {
        label: 'Cristais Terapêuticos',
        hints: ['Cristais Terapêuticos'],
        fallbackIds: ['bio-30'],
      },
      {
        label: 'Gráficos Radiestésicos',
        hints: ['Gráficos de Radiestesia e Radiônica'],
        fallbackIds: ['bio-28'],
      },
    ],
  },
  pets_animal: {
    key: 'pets_animal',
    shortLabel: 'Saúde Animal / PETS',
    sectionTitle: 'Atendimento Veterinário & Saúde Animal (PETS)',
    primaryHints: ['Causas de Doenças em Animais Domésticos'],
    fallbackIds: ['bio-39'],
    shortcutHints: [
      {
        label: 'Órgãos dos Pets',
        hints: ['Órgãos dos Pets'],
        fallbackIds: ['bio-89'],
      },
      {
        label: 'Sistemas & Glândulas Pets',
        hints: ['Sistemas, Órgãos & Glândulas - Pets'],
        fallbackIds: ['bio-117'],
      },
      {
        label: 'Pele e Pelo (Pet)',
        hints: ['Saúde Pet - Patologias de Pele e Pelo'],
        fallbackIds: ['bio-105'],
      },
      {
        label: 'Interferências nos Pets',
        hints: ['Interferências do Ambiente nos Pets - Parte 3'],
        fallbackIds: ['bio-80'],
      },
    ],
  },
};

export const CONTEXT_ORDER: SintoniaContextKey[] = [
  'causes_triage',
  'aura_bovis',
  'hawkins_stress',
  'electromagnetic',
  'chakras',
  'ansae_organs',
  'therapeutics',
  'pets_animal',
];

function isVeterinaryAnamnesis(anamnesis: PatientAnamnesis): boolean {
  if (isPetInteragent(anamnesis)) return true;
  const combined = `${anamnesis.fullName} ${anamnesis.therapeuticFocus} ${anamnesis.physicalSymptoms} ${anamnesis.clinicalNotes}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /\b(pet|pets|animal|animais|cachorro|cao|cadela|gato|gata|felino|canino|veterinari[ao]?)\b/.test(
    combined
  );
}

export function normalizeBiometerTitle(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[/&,\-–—()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findBiometerInCatalog(
  catalog: BiometerDefinition[],
  hints: string[],
  fallbackIds: string[]
): BiometerDefinition | undefined {
  if (catalog.length === 0) return undefined;

  for (const hint of hints) {
    const normHint = normalizeBiometerTitle(hint);
    if (!normHint) continue;
    const exactCustom = catalog.find(
      (b) => b.isCustom && normalizeBiometerTitle(b.name) === normHint
    );
    if (exactCustom) return exactCustom;

    const exactAny = catalog.find((b) => normalizeBiometerTitle(b.name) === normHint);
    if (exactAny) return exactAny;
  }

  for (const hint of hints) {
    const normHint = normalizeBiometerTitle(hint);
    if (!normHint) continue;
    const partialMatch = catalog.find((b) =>
      normalizeBiometerTitle(b.name).includes(normHint)
    );
    if (partialMatch) return partialMatch;
  }

  for (const id of fallbackIds) {
    const byId = catalog.find((b) => b.id === id);
    if (byId) return byId;
  }

  return undefined;
}


const BovisGauge: React.FC<{ bovis: number }> = ({ bovis }) => {
  const { t, language } = useLanguage();
  const maxVal = 18000;
  const clamped = Math.max(0, Math.min(maxVal, bovis));
  const angleDeg = -90 + (clamped / maxVal) * 180;
  const thresholdRad = ((-90 + (6500 / maxVal) * 180) * Math.PI) / 180;

  const cx = 160;
  const cy = 150;
  const radius = 110;

  const tx1 = cx + (radius - 13) * Math.sin(thresholdRad);
  const ty1 = cy - (radius - 13) * Math.cos(thresholdRad);
  const tx2 = cx + (radius + 9) * Math.sin(thresholdRad);
  const ty2 = cy - (radius + 9) * Math.cos(thresholdRad);

  const ticks = Array.from({ length: 19 }, (_, i) => {
    const val = i * 1000;
    const rad = ((-90 + (val / maxVal) * 180) * Math.PI) / 180;
    const isMajor = i % 3 === 0;
    const innerR = isMajor ? radius - 11 : radius - 6;
    return {
      val,
      isMajor,
      x1: cx + innerR * Math.sin(rad),
      y1: cy - innerR * Math.cos(rad),
      x2: cx + radius * Math.sin(rad),
      y2: cy - radius * Math.cos(rad),
      lx: cx + (radius + 16) * Math.sin(rad),
      ly: cy - (radius + 16) * Math.cos(rad),
    };
  });

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 320 180"
        className="w-full max-w-[330px] overflow-visible"
        role="img"
        aria-label={`Biômetro de Bovis em ${bovis} Angstroms`}
      >
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${
            cx + radius * Math.sin(thresholdRad)
          } ${cy - radius * Math.cos(thresholdRad)}`}
          fill="none"
          stroke="#BA1A1A"
          strokeOpacity="0.22"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx + radius * Math.sin(thresholdRad)} ${
            cy - radius * Math.cos(thresholdRad)
          } A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="#D97706"
          strokeOpacity="0.32"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {ticks.map((tItem) => (
          <g key={tItem.val}>
            <line
              x1={tItem.x1}
              y1={tItem.y1}
              x2={tItem.x2}
              y2={tItem.y2}
              stroke={tItem.val >= 6500 ? '#D97706' : '#94A3B8'}
              strokeWidth={tItem.isMajor ? 2 : 1}
            />
            {tItem.val % 3000 === 0 && (
              <text
                x={tItem.lx}
                y={tItem.ly}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#64748B] text-[9px] font-mono"
              >
                {tItem.val / 1000}k
              </text>
            )}
          </g>
        ))}

        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#B45309" strokeWidth="2.5" />
        <text
          x={cx + (radius + 24) * Math.sin(thresholdRad)}
          y={cy - (radius + 24) * Math.cos(thresholdRad)}
          textAnchor="middle"
          className="fill-[#B45309] text-[9px] font-mono font-semibold"
        >
          6.500 Å
        </text>

        <g
          transform={`rotate(${angleDeg}, ${cx}, ${cy})`}
          style={{ transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - radius + 14}
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy - radius + 14} r="4.5" fill="#F59E0B" />
        </g>

        <circle cx={cx} cy={cy} r="9" fill="#0F172A" />
        <circle cx={cx} cy={cy} r="3.5" fill="#F59E0B" />
      </svg>

      <div className="mt-1 text-center">
        <div className="font-mono tabular-nums text-3xl font-semibold text-[#0F172A]">
          {bovis.toLocaleString('pt-BR')} <span className="text-sm font-normal text-[#64748B]">Å</span>
        </div>
        <p className={`mt-1 text-xs font-medium ${bovis < 6500 ? 'text-[#BA1A1A]' : 'text-[#B45309]'}`}>
          {bovis < 6500
            ? t.sintonia.block2.bovisAlert
            : bovis >= 18000
            ? (language === 'pt' ? '≥ 18.000 Å — Padrão vibracional supranormal' : language === 'en' ? '≥ 18,000 Å — Supranormal vibrational pattern' : '≥ 18.000 Å — Patrón vibracional supranormal')
            : t.sintonia.block2.bovisNormal}
        </p>
      </div>
    </div>
  );
};

function getEnergyBandMeta(energy?: number): {
  label: string;
  badgeClass: string;
  inputClass: string;
  cardBorderClass: string;
} {
  if (energy === undefined || energy === null || Number.isNaN(energy)) {
    return {
      label: 'Não aferido',
      badgeClass: 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]',
      inputClass: 'bg-white border-[#CBD5E1] text-[#0F172A]',
      cardBorderClass: '',
    };
  }
  if (energy < 6500) {
    return {
      label: 'Alerta (< 6.500 Å)',
      badgeClass: 'bg-[#BA1A1A]/10 text-[#93000A] border-[#BA1A1A]/40',
      inputClass: 'bg-[#BA1A1A]/5 border-[#BA1A1A] text-[#93000A] font-bold',
      cardBorderClass: 'border-[#BA1A1A]/50 bg-[#BA1A1A]/5',
    };
  }
  if (energy < 7000) {
    return {
      label: 'Limiar (6.500 Å)',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/50',
      inputClass: 'bg-[#FEF3C7]/60 border-[#D97706] text-[#92400E] font-bold',
      cardBorderClass: 'border-[#D97706]/50 bg-[#FEF3C7]/25',
    };
  }
  return {
    label: 'Equilíbrio (≥ 7.000 Å)',
    badgeClass: 'bg-[#DCFCE7] text-[#166534] border-[#16A34A]/40',
    inputClass: 'bg-[#DCFCE7]/50 border-[#16A34A] text-[#166534] font-semibold',
    cardBorderClass: 'border-[#16A34A]/35 bg-[#DCFCE7]/15',
  };
}

function getSheetStorageKey(patientId: string): string {
  return `maestro_quantico_ansae_draft_${patientId || 'default'}`;
}

function loadInitialSheet(
  anamnesis: PatientAnamnesis,
  sensitivity: SensitivityReading
): ClinicalAnsaeRhenSheet {
  try {
    const raw = localStorage.getItem(getSheetStorageKey(anamnesis.id));
    if (raw) {
      const parsed = JSON.parse(raw) as ClinicalAnsaeRhenSheet;
      if (parsed && Array.isArray(parsed.organs)) {
        return normalizeAnsaeSheet({
          ...parsed,
          spiritualPsycho: {
            ...parsed.spiritualPsycho,
            bovis: sensitivity.bovis,
            hawkinsAgathaHz: sensitivity.hawkins,
            hawkinsHz: sensitivity.hawkins,
            hawkinsLevel: getHawkinsLabelByHz(sensitivity.hawkins),
            stressLevel: sensitivity.stressLevel,
            spiritualDisturbances: sensitivity.interferenceTypes,
            clientPerceptionScore:
              sensitivity.clientPerceptionScore ??
              parsed.spiritualPsycho.clientPerceptionScore,
            clientPerceptionMoment:
              sensitivity.clientPerceptionMoment ??
              parsed.spiritualPsycho.clientPerceptionMoment,
            clientPerceptionNote:
              sensitivity.clientPerceptionNote ??
              parsed.spiritualPsycho.clientPerceptionNote,
          },
          auricField: {
            ...parsed.auricField,
            protectionPercent: sensitivity.auricProtection,
          },
        }, anamnesis);
      }
    }
  } catch {
    // Fallback to default
  }

  const db = loadClinicalDatabase();
  const matched = db.sessions.find(
    (s) => s.patientId === anamnesis.id && s.phase !== 'completed'
  );
  if (matched) {
    return normalizeAnsaeSheet({
      ...matched.ansaeRhen,
      spiritualPsycho: {
        ...matched.ansaeRhen.spiritualPsycho,
        bovis: sensitivity.bovis,
        hawkinsAgathaHz: sensitivity.hawkins,
        hawkinsHz: sensitivity.hawkins,
        hawkinsLevel: getHawkinsLabelByHz(sensitivity.hawkins),
        stressLevel: sensitivity.stressLevel,
        spiritualDisturbances: sensitivity.interferenceTypes,
        clientPerceptionScore:
          sensitivity.clientPerceptionScore ??
          matched.clientPerceptionScore ??
          matched.ansaeRhen.spiritualPsycho.clientPerceptionScore,
        clientPerceptionMoment:
          sensitivity.clientPerceptionMoment ??
          matched.clientPerceptionMoment ??
          matched.ansaeRhen.spiritualPsycho.clientPerceptionMoment,
        clientPerceptionNote:
          sensitivity.clientPerceptionNote ??
          matched.clientPerceptionNote ??
          matched.ansaeRhen.spiritualPsycho.clientPerceptionNote,
      },
      auricField: {
        ...matched.ansaeRhen.auricField,
        protectionPercent: sensitivity.auricProtection,
      },
    }, anamnesis);
  }

  return createEmptyClinicalState(anamnesis);
}

interface AccordionSectionProps {
  number: number;
  subtitle: string;
  title: string;
  badgeText: string;
  isOpen: boolean;
  onToggle: () => void;
  activeContextCheck?: boolean;
  onActivateContext?: () => void;
  helpTopicId?: string;
  children: React.ReactNode;
}

const AccordionSection: React.FC<AccordionSectionProps> = ({
  number,
  subtitle,
  title,
  badgeText,
  isOpen,
  onToggle,
  activeContextCheck,
  onActivateContext,
  helpTopicId,
  children,
}) => {
  return (
    <div
      onClick={onActivateContext}
      onFocusCapture={onActivateContext}
      className={`bg-white border rounded-xl shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] overflow-hidden transition-colors ${
        activeContextCheck ? 'border-[#D97706]/60' : 'border-[#E2E8F0]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 sm:p-5 text-left bg-white hover:bg-[#FAF8F5] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg bg-[#FFFBEB] border border-[#D97706]/40 text-[#B45309] font-bold text-xs flex items-center justify-center shrink-0">
            {number}
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
              {subtitle}
            </p>
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#0F172A] flex items-center">
              {title}
              {helpTopicId && <HelpButton topicId={helpTopicId} />}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-[11px] px-2.5 py-1 rounded-full font-semibold ${
              badgeText.startsWith('✓') || badgeText.includes('Equilíbrio') || badgeText.includes('Balance')
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : badgeText !== 'Pendente'
                ? 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/40'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {badgeText}
          </span>
          <ChevronDown
            className={`w-5 h-5 text-[#64748B] transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-6 border-t border-[#E2E8F0] space-y-4 bg-white">
          {children}
        </div>
      )}
    </div>
  );
};

export const SintoniaSensitiva: React.FC<SintoniaSensitivaProps> = ({
  anamnesis,
  sensitivity,
  currentSessionId,
  sessions,
  onSelectSession,
  onReevaluate,
  onChange,
  onProcessProtocol,
  onBackToAnamnesis,
}) => {
  const { language, t } = useLanguage();
  const [sheet, setSheet] = useState<ClinicalAnsaeRhenSheet>(() =>
    loadInitialSheet(anamnesis, sensitivity)
  );
  const [showAllBlocks, setShowAllBlocks] = useState<boolean>(false);
  const [isBiometersOpen, setIsBiometersOpen] = useState<boolean>(false);
  const [biometersInitialCategory, setBiometersInitialCategory] = useState<
    'Todos' | BiometerDefinition['category']
  >('Todos');
  const [customBiometers, setCustomBiometers] = useState<BiometerDefinition[]>(() =>
    loadCustomBiometers()
  );
  const [hiddenOfficialBiometers, setHiddenOfficialBiometers] = useState<string[]>(() =>
    loadHiddenOfficialBiometers()
  );
  const [biometerOverrides, setBiometerOverrides] = useState<
    Record<string, { name?: string; items: string[] }>
  >(() => loadBiometerOverrides());

  useEffect(() => {
    const syncFromBackup = () => {
      setCustomBiometers(loadCustomBiometers());
      setHiddenOfficialBiometers(loadHiddenOfficialBiometers());
      setBiometerOverrides(loadBiometerOverrides());
      setSheet(loadInitialSheet(anamnesis, sensitivity));
    };
    window.addEventListener(BACKUP_RESTORED_EVENT, syncFromBackup);
    return () => window.removeEventListener(BACKUP_RESTORED_EVENT, syncFromBackup);
  }, [anamnesis, sensitivity]);

  // Contextual Fixed Biometer Dock state
  const [activeDockContext, setActiveDockContext] = useState<SintoniaContextKey>(() =>
    isVeterinaryAnamnesis(anamnesis) ? 'pets_animal' : 'causes_triage'
  );
  const [selectedDockBiometerId, setSelectedDockBiometerId] = useState<string | null>(null);
  const [isDockMinimized, setIsDockMinimized] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isLandscapeMobile, setIsLandscapeMobile] = useState<boolean>(false);
  const [dockImgError, setDockImgError] = useState<boolean>(false);
  const [dockImgFallbackTried, setDockImgFallbackTried] = useState<boolean>(false);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const lastFullscreenToggleRef = useRef<number>(0);
  const landscapeDismissedRef = useRef<boolean>(false);
  const wasLandscapeMobileRef = useRef<boolean>(false);

  // Longitudinal Sessions & Comparative Evolution
  const patientSessions = useMemo(() => {
    if (!sessions || !anamnesis.id) return [];
    return sessions
      .filter((s) => s.anamnesis.id === anamnesis.id)
      .sort((a, b) => new Date(a.activatedAt || a.updatedAt || 0).getTime() - new Date(b.activatedAt || b.updatedAt || 0).getTime());
  }, [sessions, anamnesis.id]);

  const previousSession = useMemo(() => {
    if (!currentSessionId || patientSessions.length <= 1) return null;
    const idx = patientSessions.findIndex((s) => s.id === currentSessionId);
    if (idx > 0) return patientSessions[idx - 1];
    return null;
  }, [patientSessions, currentSessionId]);

  const [aiEvolutionResult, setAiEvolutionResult] = useState<{
    parecer: string;
    harmonizados: string[];
    prioritarios: string[];
  } | null>(null);
  const [isAnalyzingEvolution, setIsAnalyzingEvolution] = useState(false);
  const [evolutionError, setEvolutionError] = useState<string | null>(null);

  const handleRunAiEvolution = async () => {
    if (patientSessions.length < 2) return;
    setIsAnalyzingEvolution(true);
    setEvolutionError(null);
    try {
      const cyclesInput = patientSessions.map((s, idx) => {
        const dSheet = getAnsaeDraftForSession(s);
        return {
          sessionType: s.sessionType || `Ciclo ${idx + 1}`,
          date: new Date(s.activatedAt || s.updatedAt || Date.now()).toLocaleDateString('pt-BR'),
          bovis: s.sensitivity.bovis,
          hawkinsHz: s.sensitivity.hawkins,
          hawkinsLabel: s.sensitivity.hawkinsLevel || getHawkinsLabelByHz(s.sensitivity.hawkins),
          stressLevel: s.sensitivity.stressLevel,
          auricProtection: s.sensitivity.auricProtection,
          auricSize: dSheet.auricField?.sizeLabel || 'Regular',
          imbalancedChakras: dSheet.chakras.filter((c) => c.status !== 'Normal').map((c) => c.name),
          criticalOrgans: dSheet.organs.filter((o) => o.isImbalanced).map((o) => o.organName),
          therapeuticFocus: s.anamnesis.therapeuticFocus || 'Geral',
        };
      });

      const res = await analyzeLongitudinalEvolutionWithGemini({
        patientName: formatInteragentDisplayLabel(anamnesis),
        cycles: cyclesInput,
      });
      setAiEvolutionResult(res);
    } catch (err) {
      if (isMissingGeminiApiKeyError(err)) {
        openProfileModalForApiKey();
        setEvolutionError('Chave API Gemini necessária. Preencha sua chave em Minha Clínica / Perfil.');
      } else {
        setEvolutionError(err instanceof Error ? err.message : 'Erro ao gerar análise evolutiva IA.');
      }
    } finally {
      setIsAnalyzingEvolution(false);
    }
  };

  const handleHideOfficialBiometer = (id: string) => {
    const next = [...hiddenOfficialBiometers, id];
    setHiddenOfficialBiometers(next);
    saveHiddenOfficialBiometers(next);
  };

  const handleRestoreAllOfficialBiometers = () => {
    setHiddenOfficialBiometers([]);
    saveHiddenOfficialBiometers([]);
  };

  const activeOfficialBiometers = useMemo(
    () => BUILTIN_32_BIOMETERS.filter((b) => !hiddenOfficialBiometers.includes(b.id)),
    [hiddenOfficialBiometers]
  );

  const activeBiometerCatalog = useMemo(() => {
    return [...activeOfficialBiometers, ...customBiometers].map((bio) => {
      const ov = biometerOverrides[bio.id];
      if (!ov || !ov.name) return bio;
      return { ...bio, name: ov.name };
    });
  }, [activeOfficialBiometers, customBiometers, biometerOverrides]);

  const activeOfficialCount = activeOfficialBiometers.length;
  const totalBiometers = activeOfficialCount + customBiometers.length;

  const activeContextConfig = CONTEXTUAL_BIOMETER_MAP[activeDockContext];

  const defaultContextBiometer = useMemo(() => {
    return (
      findBiometerInCatalog(
        activeBiometerCatalog,
        activeContextConfig.primaryHints,
        activeContextConfig.fallbackIds
      ) || activeBiometerCatalog[0] || BUILTIN_32_BIOMETERS[0]
    );
  }, [activeBiometerCatalog, activeContextConfig]);

  const activeDockBiometer = useMemo(() => {
    if (selectedDockBiometerId) {
      const explicit = activeBiometerCatalog.find((b) => b.id === selectedDockBiometerId);
      if (explicit) return explicit;
    }
    return defaultContextBiometer || activeBiometerCatalog[0] || BUILTIN_32_BIOMETERS[0];
  }, [activeBiometerCatalog, defaultContextBiometer, selectedDockBiometerId]);

  const petsBiometers = useMemo(
    () => activeBiometerCatalog.filter((b) => b.category === 'Saúde Animal / PETS'),
    [activeBiometerCatalog]
  );

  const nonPetsBiometers = useMemo(
    () => activeBiometerCatalog.filter((b) => b.category !== 'Saúde Animal / PETS'),
    [activeBiometerCatalog]
  );

  const shortcutBiometers = useMemo(() => {
    const list: Array<{ label: string; bio: BiometerDefinition }> = [];
    if (defaultContextBiometer) {
      list.push({ label: defaultContextBiometer.name, bio: defaultContextBiometer });
    }
    for (const sc of activeContextConfig.shortcutHints) {
      const found = findBiometerInCatalog(activeBiometerCatalog, sc.hints, sc.fallbackIds);
      if (found && !list.some((item) => item.bio.id === found.id)) {
        list.push({ label: sc.label, bio: found });
      }
    }
    if (activeDockContext === 'pets_animal') {
      for (const petBio of petsBiometers) {
        if (!list.some((item) => item.bio.id === petBio.id)) {
          list.push({ label: petBio.name, bio: petBio });
        }
      }
    }
    return list;
  }, [activeBiometerCatalog, activeContextConfig, activeDockContext, defaultContextBiometer, petsBiometers]);

  const activateDockContext = useCallback(
    (ctx: SintoniaContextKey) => {
      setActiveDockContext((prev) => {
        if (prev !== ctx) {
          setSelectedDockBiometerId(null);
          setDockImgError(false);
          setDockImgFallbackTried(false);
        }
        return ctx;
      });
    },
    []
  );

  const toggleExpandedSafe = useCallback((nextExpanded: boolean) => {
    const now = Date.now();
    if (now - lastFullscreenToggleRef.current < 320) return;
    lastFullscreenToggleRef.current = now;
    if (!nextExpanded) {
      landscapeDismissedRef.current = true;
    } else {
      landscapeDismissedRef.current = false;
      setIsDockMinimized(false);
    }
    setIsExpanded(nextExpanded);
  }, []);

  const handlePranchaTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>, targetExpanded: boolean) => {
      const touch = e.changedTouches[0];
      if (!touch) return;
      const now = Date.now();
      const prev = lastTapRef.current;
      const dx = Math.abs(touch.clientX - prev.x);
      const dy = Math.abs(touch.clientY - prev.y);
      if (now - prev.time > 40 && now - prev.time < 320 && dx < 32 && dy < 32) {
        e.preventDefault();
        lastTapRef.current = { time: 0, x: 0, y: 0 };
        toggleExpandedSafe(targetExpanded);
      } else {
        lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };
      }
    },
    [toggleExpandedSafe]
  );

  // Auto-expand to fullscreen when mobile switches to horizontal (landscape & height < 600px)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const orientationMq = window.matchMedia('(orientation: landscape)');

    const evaluateOrientation = () => {
      const isLandscape =
        orientationMq.matches || window.innerWidth > window.innerHeight;
      const isShortHeight = window.innerHeight < 600;
      const nextLandscapeMobile = isLandscape && isShortHeight;

      setIsLandscapeMobile(nextLandscapeMobile);

      if (nextLandscapeMobile) {
        if (!landscapeDismissedRef.current) {
          setIsDockMinimized(false);
          setIsExpanded(true);
        }
      } else {
        landscapeDismissedRef.current = false;
        if (wasLandscapeMobileRef.current) {
          setIsExpanded(false);
        }
      }
      wasLandscapeMobileRef.current = nextLandscapeMobile;
    };

    const handleOrientationChange = () => {
      evaluateOrientation();
      window.requestAnimationFrame(() => evaluateOrientation());
    };

    evaluateOrientation();
    orientationMq.addEventListener('change', evaluateOrientation);
    window.addEventListener('resize', evaluateOrientation);
    window.addEventListener('orientationchange', handleOrientationChange);
    return () => {
      orientationMq.removeEventListener('change', evaluateOrientation);
      window.removeEventListener('resize', evaluateOrientation);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  useEffect(() => {
    setDockImgError(false);
    setDockImgFallbackTried(false);
  }, [activeDockBiometer?.id]);

  const [activeSystemTab, setActiveSystemTab] = useState<AnsaeSystemCode | 'ALL'>('ALL');
  const [customDisturbance, setCustomDisturbance] = useState<string>('');
  const [customImplant, setCustomImplant] = useState<string>('');
  const [customKarmic, setCustomKarmic] = useState<string>('');
  const [customActiveVirtue, setCustomActiveVirtue] = useState<string>('');
  const [customAnchorVirtue, setCustomAnchorVirtue] = useState<string>('');
  const [hawkinsInputText, setHawkinsInputText] = useState<string>(() =>
    String(sheet.spiritualPsycho.hawkinsAgathaHz)
  );
  const [showExtraMissingColors, setShowExtraMissingColors] = useState<boolean>(() =>
    sheet.auricField.missingColors.some((c) => SECONDARY_COLOR_NAMES.has(c))
  );
  const [showExtraExcessColors, setShowExtraExcessColors] = useState<boolean>(() =>
    sheet.auricField.excessColors.some((c) => SECONDARY_COLOR_NAMES.has(c))
  );

  const [isDockSectorsDrawerOpen, setIsDockSectorsDrawerOpen] = useState<boolean>(false);
  const [dockSelectedSectorIndices, setDockSelectedSectorIndices] = useState<number[]>([]);
  const [dockSectorSearchQuery, setDockSectorSearchQuery] = useState<string>('');
  const [dockCustomComplement, setDockCustomComplement] = useState<string>('');
  const [dockRecordedNotice, setDockRecordedNotice] = useState<string | null>(null);

  useEffect(() => {
    setIsDockSectorsDrawerOpen(false);
    setDockSelectedSectorIndices([]);
    setDockSectorSearchQuery('');
    setDockCustomComplement('');
    setDockRecordedNotice(null);
  }, [activeDockBiometer?.id]);

  const [dockViewMode, setDockViewMode] = useState<'full' | 'half-1' | 'half-2'>('full');
  const [dockSplitOrientation, setDockSplitOrientation] = useState<'lr' | 'tb'>('lr');
  const [dockNaturalSize, setDockNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const dockStageRef = useRef<HTMLDivElement | null>(null);
  const [dockStageWidth, setDockStageWidth] = useState<number>(400);

  useEffect(() => {
    setDockViewMode('full');
    setDockNaturalSize(null);
  }, [activeDockBiometer?.id]);

  useEffect(() => {
    if (isDockMinimized) {
      setDockViewMode('full');
    }
  }, [isDockMinimized]);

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

  const dockIsCircularImage = useMemo(() => {
    if (!dockNaturalSize || dockNaturalSize.width <= 0 || dockNaturalSize.height <= 0) return false;
    const ratio = dockNaturalSize.width / dockNaturalSize.height;
    return ratio >= 0.8 && ratio <= 1.25;
  }, [dockNaturalSize]);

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

  const handleCycleDockViewMode = () => {
    setDockViewMode((prev) => {
      if (prev === 'full') return 'half-1';
      if (prev === 'half-1') return 'half-2';
      return 'full';
    });
  };

  const [accordionOpen, setAccordionOpen] = useState<Record<number, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false,
    7: false,
    8: false,
  });

  const toggleAccordion = (index: number) => {
    setAccordionOpen((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const expandAll = () => {
    setAccordionOpen({ 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true });
  };

  const collapseAll = () => {
    setAccordionOpen({ 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false });
  };

  const getSectionBadge = (index: number): string => {
    switch (index) {
      case 1:
        return sheet.rootProblems.length > 0 ? `${sheet.rootProblems.length} domínio(s)` : t.sintonia.statusPending;
      case 2:
        return (sheet.spiritualPsycho.bovis ? 1 : 0) + (sheet.spiritualPsycho.hawkinsAgathaHz ? 1 : 0) > 0 ? t.sintonia.statusAssessed : t.sintonia.statusPending;
      case 3:
        return Object.values(sheet.lifeAreas).filter((v) => v && v !== 'Bom').length > 0 ? t.sintonia.statusAssessed : t.sintonia.statusPending;
      case 4: {
        const hasImbalances = sheet.electromagneticFields.some((f) => f.imbalancePercent > 0 || f.affectedChakras.length > 0);
        if (hasImbalances) {
          const count = sheet.electromagneticFields.filter((f) => f.imbalancePercent > 0 || f.affectedChakras.length > 0).length;
          return `${count} ${t.sintonia.badges.fields}`;
        }
        if (sheet.subtleBodiesBalancedConfirmed) {
          return t.sintonia.inBalanceStatus;
        }
        return t.sintonia.statusPending;
      }
      case 5: {
        const hasImbalances = (sheet.chakras || []).some((c) => c.imbalancePercent > 0 || c.status !== 'Normal');
        if (hasImbalances) {
          const count = (sheet.chakras || []).filter((c) => c.imbalancePercent > 0 || c.status !== 'Normal').length;
          return `${count} alerta(s)`;
        }
        if (sheet.chakrasBalancedConfirmed) {
          return t.sintonia.inBalanceStatus;
        }
        return t.sintonia.statusPending;
      }
      case 6:
        return sheet.auricField.missingColors.length + sheet.auricField.excessColors.length > 0
          ? `${sheet.auricField.missingColors.length + sheet.auricField.excessColors.length} ${t.sintonia.badges.colors}`
          : t.sintonia.statusPending;
      case 7:
        return sheet.spiritualPsycho.spiritualDisturbances.length +
          sheet.spiritualPsycho.implantsDetected.length +
          sheet.spiritualPsycho.karmicCommitments.length +
          (sheet.spiritualPsycho.activeVirtues?.length || 0) +
          sheet.spiritualPsycho.virtuesToAnchor.length > 0
          ? t.sintonia.statusRegistered
          : t.sintonia.statusPending;
      case 8:
        return (sheet.organs || []).filter((o) => o.isImbalanced).length > 0
          ? `${sheet.organs.filter((o) => o.isImbalanced).length} órgão(s)`
          : t.sintonia.statusPending;
      default:
        return t.sintonia.statusPending;
    }
  };

  const highlightedList = useMemo(() => {
    return (anamnesis.copilotAnalysis?.highlightedOrgansAndChakras || []).map((s) => s.toLowerCase().trim());
  }, [anamnesis]);

  const isHighlightedByAnamnesis = (names: string[]) => {
    if (highlightedList.length === 0) return false;
    return names.some((name) => {
      const n = name.toLowerCase().trim();
      return highlightedList.some((item) => item.includes(n) || n.includes(item));
    });
  };

  // Re-sync when switching patients
  useEffect(() => {
    const nextLoaded = loadInitialSheet(anamnesis, sensitivity);
    setSheet(nextLoaded);
    setHawkinsInputText(String(nextLoaded.spiritualPsycho.hawkinsAgathaHz));
    setShowExtraMissingColors(
      nextLoaded.auricField.missingColors.some((c) => SECONDARY_COLOR_NAMES.has(c))
    );
    setShowExtraExcessColors(
      nextLoaded.auricField.excessColors.some((c) => SECONDARY_COLOR_NAMES.has(c))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anamnesis.id]);

  // Auto-activate Saúde Animal / PETS context when interagent is PET
  useEffect(() => {
    if (isVeterinaryAnamnesis(anamnesis)) {
      setActiveDockContext('pets_animal');
      setSelectedDockBiometerId(null);
    }
  }, [anamnesis.id, anamnesis.interagentType, anamnesis]);

  useEffect(() => {
    setHawkinsInputText(String(sheet.spiritualPsycho.hawkinsAgathaHz));
  }, [sheet.spiritualPsycho.hawkinsAgathaHz]);

  // Persist ANSAE/RHEN working sheet locally & into matching clinical DB record
  useEffect(() => {
    try {
      localStorage.setItem(getSheetStorageKey(anamnesis.id), JSON.stringify(sheet));
      const db = loadClinicalDatabase();
      const idx = db.sessions.findIndex(
        (s) => s.patientId === anamnesis.id && s.phase !== 'completed'
      );
      if (idx >= 0) {
        db.sessions[idx] = {
          ...db.sessions[idx],
          ansaeRhen: sheet,
          clientPerceptionScore: sheet.spiritualPsycho.clientPerceptionScore,
          clientPerceptionMoment: sheet.spiritualPsycho.clientPerceptionMoment,
          clientPerceptionNote: sheet.spiritualPsycho.clientPerceptionNote,
          updatedAt: new Date().toISOString(),
        };
        saveClinicalDatabase(db);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [anamnesis.id, sheet]);

  const mapAnsaeSystemsToLegacy = (
    organs: AnsaeOrganReading[],
    systems?: AnsaeSystemReading[]
  ): OrganicSystemStatus[] => {
    const codeGroups: Array<{
      legacyId: string;
      codes: AnsaeSystemCode[];
    }> = [
      { legacyId: 'nervoso', codes: ['SNC', 'SNP'] },
      { legacyId: 'endocrino', codes: ['SEnd'] },
      { legacyId: 'imunologico', codes: ['SI', 'SL'] },
      { legacyId: 'cardiovascular', codes: ['SC'] },
      { legacyId: 'digestivo', codes: ['SD', 'SExc'] },
      { legacyId: 'respiratorio', codes: ['SResp'] },
      { legacyId: 'osteomuscular', codes: ['SEsq', 'SM'] },
      { legacyId: 'renal', codes: ['SU'] },
    ];

    return sensitivity.organicSystems.map((sys) => {
      const group = codeGroups.find((g) => g.legacyId === sys.id);
      if (!group) return sys;
      const groupSystems = (systems || []).filter((s) => group.codes.includes(s.systemCode));
      const groupOrgans = organs.filter((o) => group.codes.includes(o.systemCode));

      const alertItems = [
        ...groupSystems.filter(
          (s) =>
            s.isImbalanced ||
            (typeof s.healthEnergyAngstroms === 'number' && s.healthEnergyAngstroms < 6500)
        ),
        ...groupOrgans.filter(
          (o) =>
            o.isImbalanced ||
            (typeof o.healthEnergyAngstroms === 'number' && o.healthEnergyAngstroms < 6500)
        ),
      ];

      const recordedEnergies = [
        ...groupSystems
          .map((s) => s.healthEnergyAngstroms)
          .filter((v): v is number => typeof v === 'number'),
        ...groupOrgans
          .map((o) => o.healthEnergyAngstroms)
          .filter((v): v is number => typeof v === 'number'),
      ];
      const minEnergy =
        recordedEnergies.length > 0 ? Math.min(...recordedEnergies) : undefined;

      if (alertItems.length > 0) {
        const notes = [
          ...groupSystems
            .filter(
              (s) =>
                s.isImbalanced ||
                (typeof s.healthEnergyAngstroms === 'number' && s.healthEnergyAngstroms < 6500)
            )
            .map(
              (s) =>
                `${s.systemName} (${s.imbalancePercent}% · ${formatAngstromsBR(
                  s.healthEnergyAngstroms
                )})`
            ),
          ...groupOrgans
            .filter(
              (o) =>
                o.isImbalanced ||
                (typeof o.healthEnergyAngstroms === 'number' && o.healthEnergyAngstroms < 6500)
            )
            .map(
              (o) =>
                `${o.organName} (${o.imbalancePercent}% · ${formatAngstromsBR(
                  o.healthEnergyAngstroms
                )} · ${o.durationValue}${o.durationUnit})`
            ),
        ];

        return {
          ...sys,
          status: 'Em Alerta',
          healthEnergyAngstroms: minEnergy,
          note: notes.join(', '),
        };
      }
      return {
        ...sys,
        status: 'Equilibrado',
        healthEnergyAngstroms: minEnergy,
        note:
          minEnergy !== undefined
            ? `Tônus estável (${formatAngstromsBR(minEnergy)})`
            : 'Tônus estável na varredura ANSAE',
      };
    });
  };

  const mapAnsaeChakrasToLegacy = (chakras: AnsaeChakraReading[]): ChakraReading[] => {
    return sensitivity.chakras.map((legacy) => {
      const found = chakras.find(
        (c) => c.id === legacy.id || (legacy.id === 'umbilical' && c.id === 'sacro')
      );
      if (!found) return legacy;
      const pct = Math.max(0, Math.min(100, 100 - found.imbalancePercent));
      const status: ChakraReading['status'] =
        found.status === 'Nulo'
          ? 'Bloqueado'
          : found.status === 'Hipo'
          ? 'Hipo-ativo'
          : found.status === 'Hiper'
          ? 'Hiper-ativo'
          : 'Equilibrado';
      return {
        ...legacy,
        percentage: pct,
        status,
      };
    });
  };

  const updateSheetAndSync = (
    updater: (prev: ClinicalAnsaeRhenSheet) => ClinicalAnsaeRhenSheet,
    syncOrgans = false,
    syncChakras = false
  ) => {
    const next = normalizeAnsaeSheet(updater(sheet), anamnesis);
    const syncedHz = Math.max(20, Math.min(1000, next.spiritualPsycho.hawkinsAgathaHz || 200));
    const syncedLevel = getHawkinsLabelByHz(syncedHz);
    const syncedSheet: ClinicalAnsaeRhenSheet = {
      ...next,
      spiritualPsycho: {
        ...next.spiritualPsycho,
        hawkinsAgathaHz: syncedHz,
        hawkinsHz: syncedHz,
        hawkinsLevel: syncedLevel,
      },
    };
    try {
      localStorage.setItem(getSheetStorageKey(anamnesis.id), JSON.stringify(syncedSheet));
    } catch {
      // Ignore storage quota errors
    }
    setSheet(syncedSheet);
    const nextSensitivity: SensitivityReading = {
      ...sensitivity,
      bovis: syncedSheet.spiritualPsycho.bovis,
      hawkins: syncedHz,
      hawkinsLevel: syncedLevel,
      auricProtection: syncedSheet.auricField.protectionPercent,
      stressLevel: syncedSheet.spiritualPsycho.stressLevel,
      interferenceTypes: syncedSheet.spiritualPsycho.spiritualDisturbances,
      subtleInterferences:
        syncedSheet.spiritualPsycho.spiritualDisturbances.length +
        syncedSheet.spiritualPsycho.implantsDetected.length,
      clientPerceptionScore: syncedSheet.spiritualPsycho.clientPerceptionScore,
      clientPerceptionMoment: syncedSheet.spiritualPsycho.clientPerceptionMoment,
      clientPerceptionNote: syncedSheet.spiritualPsycho.clientPerceptionNote,
      ...(syncChakras ? { chakras: mapAnsaeChakrasToLegacy(syncedSheet.chakras) } : {}),
      ...(syncOrgans
        ? { organicSystems: mapAnsaeSystemsToLegacy(syncedSheet.organs, syncedSheet.systems) }
        : {}),
    };
    onChange(nextSensitivity);
  };

  const updateHawkinsFrequency = (hz: number) => {
    const clamped = Math.max(20, Math.min(1000, Math.round(hz)));
    const levelLabel = getHawkinsLabelByHz(clamped);
    setHawkinsInputText(String(clamped));
    updateSheetAndSync((prev) => ({
      ...prev,
      spiritualPsycho: {
        ...prev.spiritualPsycho,
        hawkinsAgathaHz: clamped,
        hawkinsHz: clamped,
        hawkinsLevel: levelLabel,
      },
    }));
  };

  const hawkinsInfo = useMemo(() => {
    const raw = getHawkinsLevelInfo(sheet.spiritualPsycho.hawkinsAgathaHz);
    const entry = HAWKINS_SCALE_TABLE.find((e) => e.hz === raw.hz) || HAWKINS_SCALE_TABLE[0];
    const translated = translateHawkinsEntry(entry, language);
    return {
      hz: raw.hz,
      label: translated.label,
      shortLabel: translated.shortLabel,
      zone: language === 'pt' ? entry.zone : language === 'en' ? (entry.zone === 'Contração' ? 'Contraction' : entry.zone === 'Neutralidade' ? 'Neutrality' : 'Expansion') : (entry.zone === 'Contração' ? 'Contracción' : entry.zone === 'Neutralidade' ? 'Neutralidad' : 'Expansión'),
      emotion: translated.emotion,
      fullLabel: translated.label,
    };
  }, [sheet.spiritualPsycho.hawkinsAgathaHz, language]);

  const previewProtocol = useMemo(
    () => evaluateAntiCatharsis(anamnesis, sensitivity, sheet),
    [anamnesis, sensitivity, sheet]
  );

  const toggleRootDomain = (domain: RootProblemDomain) => {
    updateSheetAndSync((prev) => {
      const exists = prev.rootProblems.includes(domain);
      return {
        ...prev,
        rootProblems: exists
          ? prev.rootProblems.filter((d) => d !== domain)
          : [...prev.rootProblems, domain],
      };
    });
  };

  const isDomainVisible = (domain: RootProblemDomain) =>
    showAllBlocks || sheet.rootProblems.length === 0 || sheet.rootProblems.includes(domain);

  const allSystems = sheet.systems || [];
  const imbalancedOrgansCount = sheet.organs.filter(
    (o) =>
      o.isImbalanced ||
      (typeof o.healthEnergyAngstroms === 'number' && o.healthEnergyAngstroms < 6500)
  ).length;
  const affectedSystemsCount = new Set([
    ...sheet.organs
      .filter(
        (o) =>
          o.isImbalanced ||
          (typeof o.healthEnergyAngstroms === 'number' && o.healthEnergyAngstroms < 6500)
      )
      .map((o) => o.systemCode),
    ...allSystems
      .filter(
        (s) =>
          s.isImbalanced ||
          (typeof s.healthEnergyAngstroms === 'number' && s.healthEnergyAngstroms < 6500)
      )
      .map((s) => s.systemCode),
  ]).size;

  const filteredSystems = useMemo(() => {
    const list = sheet.systems || [];
    if (activeSystemTab === 'ALL') return list;
    return list.filter((s) => s.systemCode === activeSystemTab);
  }, [activeSystemTab, sheet.systems]);

  const filteredOrgans = useMemo(() => {
    if (activeSystemTab === 'ALL') return sheet.organs;
    return sheet.organs.filter((o) => o.systemCode === activeSystemTab);
  }, [activeSystemTab, sheet.organs]);

  const handleFillHealthyDefaults = () => {
    updateSheetAndSync(
      (prev) => ({
        ...prev,
        systems: (prev.systems || []).map((s) =>
          !s.isImbalanced && s.healthEnergyAngstroms === undefined
            ? { ...s, healthEnergyAngstroms: 9500 }
            : s
        ),
        organs: prev.organs.map((o) =>
          !o.isImbalanced && o.healthEnergyAngstroms === undefined
            ? { ...o, healthEnergyAngstroms: 9500 }
            : o
        ),
      }),
      true,
      false
    );
  };

  const handleSaveCustomBiometer = (bio: BiometerDefinition) => {
    const next = [...customBiometers, bio];
    setCustomBiometers(next);
    saveCustomBiometers(next);
  };

  const handleDeleteCustomBiometer = (id: string) => {
    const next = customBiometers.filter((b) => b.id !== id);
    setCustomBiometers(next);
    saveCustomBiometers(next);
  };

  const handleRecordBiometerReading = (bio: BiometerDefinition, selectedItem: string) => {
    const hawkinsMatch = bio.id === 'bio-10' ? selectedItem.match(/(\d+)\s*Hz/i) : null;
    const parsedHawkinsHz = hawkinsMatch ? Number(hawkinsMatch[1]) : null;
    const resolvedHz =
      parsedHawkinsHz !== null && Number.isFinite(parsedHawkinsHz)
        ? Math.max(20, Math.min(1000, parsedHawkinsHz))
        : null;

    if (resolvedHz !== null) {
      setHawkinsInputText(String(resolvedHz));
    }

    updateSheetAndSync((prev) => ({
      ...prev,
      spiritualPsycho:
        resolvedHz !== null
          ? {
              ...prev.spiritualPsycho,
              hawkinsAgathaHz: resolvedHz,
              hawkinsHz: resolvedHz,
              hawkinsLevel: getHawkinsLabelByHz(resolvedHz),
            }
          : prev.spiritualPsycho,
      biometerReadings: [
        {
          biometerId: bio.id,
          biometerName: `${String(bio.number).padStart(2, '0')}. ${bio.name}`,
          selectedItem,
          recordedAt: new Date().toISOString(),
        },
        ...prev.biometerReadings.slice(0, 19),
      ],
    }));
  };

  const toggleListValue = (
    field:
      | 'spiritualDisturbances'
      | 'implantsDetected'
      | 'karmicCommitments'
      | 'activeVirtues'
      | 'virtuesToAnchor',
    value: string
  ) => {
    updateSheetAndSync((prev) => {
      const current = prev.spiritualPsycho[field] || [];
      const nextList = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return {
        ...prev,
        spiritualPsycho: {
          ...prev.spiritualPsycho,
          [field]: nextList,
        },
      };
    });
  };

  const toggleColorTag = (field: 'missingColors' | 'excessColors', color: string) => {
    updateSheetAndSync((prev) => {
      const current = prev.auricField[field];
      const specialNone = field === 'missingColors' ? 'Nenhuma cor em falta' : 'Nenhuma cor em excesso';

      let next: string[];
      if (color === specialNone) {
        next = current.includes(color) ? [] : [color];
      } else {
        const filtered = current.filter((c) => c !== specialNone);
        next = filtered.includes(color)
          ? filtered.filter((c) => c !== color)
          : [...filtered, color];
      }

      return {
        ...prev,
        auricField: {
          ...prev.auricField,
          [field]: next,
        },
      };
    });
  };

  const setAuraProtectionPreset = (label: AuraProtectionLevel) => {
    const pct = label === 'Aberta 0%' ? 0 : label === 'Média 50%' ? 50 : 100;
    updateSheetAndSync((prev) => ({
      ...prev,
      auricField: {
        ...prev.auricField,
        protectionLabel: label,
        protectionPercent: pct,
      },
    }));
  };

  const setAuraSizePreset = (label: AuraSizeLevel) => {
    const pct = label === 'Encolhida' ? 25 : label === 'Regular' ? 50 : 100;
    updateSheetAndSync((prev) => ({
      ...prev,
      auricField: {
        ...prev.auricField,
        sizeLabel: label,
        sizePercent: pct,
      },
    }));
  };

  const activeDockRawImgUrl = activeDockBiometer?.imageUrl;
  const activeDockResolvedImgUrl = useMemo(() => {
    if (!activeDockRawImgUrl) return undefined;
    if (dockImgFallbackTried) {
      return activeDockRawImgUrl.startsWith('/') ? activeDockRawImgUrl : `/${activeDockRawImgUrl}`;
    }
    return resolveBiometerImageUrl(activeDockRawImgUrl);
  }, [activeDockRawImgUrl, dockImgFallbackTried]);

  const isPet = isPetInteragent(anamnesis);
  const isCompany = isCompanyInteragent(anamnesis);
  const witnessNameDisplay = anamnesis.fullName.trim()
    ? formatInteragentDisplayLabel(anamnesis)
    : 'Testemunho Padrão';
  const witnessBirthDisplay = formatInteragentBirthOrAge(anamnesis);

  return (
    <div
      className={`space-y-8 ${
        isExpanded
          ? ''
          : isDockMinimized
          ? 'pb-24'
          : 'pb-52'
      }`}
    >
      {/* Linha do {t.sintonia.block8.timeLabel} de Ciclos & Botão Novo Pós-Tratamento */}
      {patientSessions.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#B45309]" />
              <span className="text-xs font-bold text-[#0F172A]">
                {t.sintonia.timelineTitle} ({patientSessions.length} {language === 'pt' ? 'avaliações' : language === 'en' ? 'evaluations' : 'evaluaciones'})
              </span>
            </div>
            {onReevaluate && (
              <button
                type="button"
                onClick={onReevaluate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-[#FEF3C7]" />
                {t.sintonia.newReevaluationBtn}
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {patientSessions.map((s, idx) => {
              const active = s.id === currentSessionId;
              const dateStr = new Date(s.activatedAt || s.updatedAt || Date.now()).toLocaleDateString('pt-BR');
              return (
                <button
                  key={`cycle-pill-${s.id}`}
                  type="button"
                  onClick={() => onSelectSession?.(s.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm'
                      : 'bg-[#FAF8F5] text-[#45464D] border-[#CBD5E1] hover:border-[#D97706]'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">#{idx + 1}</span>
                  <span>{s.sessionType || `Avaliação ${idx + 1}`}</span>
                  <span className="text-[10px] opacity-75">({dateStr})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Painel de Análise Comparativa (Antes x Depois) */}
      {patientSessions.length >= 2 && (
        <div className="bg-white border-2 border-[#D97706]/40 rounded-2xl p-5 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#FEF3C7] text-[#B45309]">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-bold text-[#0F172A]">
                  Painel de Análise Comparativa (Antes × Depois)
                </h2>
                <p className="text-xs text-[#64748B]">
                  Evolução longitudinal entre a Avaliação Inicial ({new Date(patientSessions[0].activatedAt || patientSessions[0].updatedAt || Date.now()).toLocaleDateString('pt-BR')}) e o ciclo atual.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRunAiEvolution}
              disabled={isAnalyzingEvolution}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isAnalyzingEvolution ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Sintetizando Parecer IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#FEF3C7]" />
                  <span>Gerar Parecer Evolutivo &amp; Próxima Conduta com IA</span>
                </>
              )}
            </button>
          </div>

          {evolutionError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl text-xs text-[#B91C1C]">
              {evolutionError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
              <p className="text-[10px] font-semibold text-[#64748B] uppercase">Biômetro Bovis (Vitalidade)</p>
              <div className="flex items-baseline justify-between">
                <span className="font-mono font-bold text-[#0F172A]">
                  {sensitivity.bovis.toLocaleString('pt-BR')} Å
                </span>
                {previousSession && (
                  <span className="text-[10px] font-semibold text-[#B45309]">
                    Ant.: {previousSession.sensitivity.bovis.toLocaleString('pt-BR')} Å
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
              <p className="text-[10px] font-semibold text-[#64748B] uppercase">Escala de Hawkins</p>
              <div className="flex items-baseline justify-between">
                <span className="font-mono font-bold text-[#0F172A]">
                  {sensitivity.hawkins} Hz ({sensitivity.hawkinsLevel})
                </span>
                {previousSession && (
                  <span className="text-[10px] font-semibold text-[#B45309]">
                    Ant.: {previousSession.sensitivity.hawkins} Hz
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
              <p className="text-[10px] font-semibold text-[#64748B] uppercase">Nível de Estresse</p>
              <div className="flex items-baseline justify-between">
                <span className="font-mono font-bold text-[#0F172A]">{sensitivity.stressLevel} / 9</span>
                {previousSession && (
                  <span className="text-[10px] font-semibold text-[#B45309]">
                    Ant.: {previousSession.sensitivity.stressLevel} / 9
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
              <p className="text-[10px] font-semibold text-[#64748B] uppercase">Proteção Áurica</p>
              <div className="flex items-baseline justify-between">
                <span className="font-mono font-bold text-[#0F172A]">{sensitivity.auricProtection}%</span>
                {previousSession && (
                  <span className="text-[10px] font-semibold text-[#B45309]">
                    Ant.: {previousSession.sensitivity.auricProtection}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {aiEvolutionResult && (
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B45309]" />
                <h3 className="font-serif text-xs font-bold text-[#0F172A]">
                  Parecer Clínico Evolutivo &amp; Próxima Conduta (IA)
                </h3>
              </div>
              <p className="text-xs text-[#334155] leading-relaxed whitespace-pre-wrap">
                {aiEvolutionResult.parecer}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg space-y-1">
                  <p className="text-[11px] font-semibold text-[#15803D]">
                    ✓ 100% Harmonizado / Homeostase Atingida
                  </p>
                  <ul className="text-[11px] text-[#166534] list-disc list-inside space-y-0.5">
                    {aiEvolutionResult.harmonizados.length > 0 ? (
                      aiEvolutionResult.harmonizados.map((item, i) => (
                        <li key={`harm-${i}`}>{item}</li>
                      ))
                    ) : (
                      <li>Evolução positiva contínua em progresso.</li>
                    )}
                  </ul>
                </div>
                <div className="p-3 bg-[#FEFCE8] border border-[#FEF08A] rounded-lg space-y-1">
                  <p className="text-[11px] font-semibold text-[#854D0E]">
                    ⚠ Atenção Prioritária Próxima
                  </p>
                  <ul className="text-[11px] text-[#713F12] list-disc list-inside space-y-0.5">
                    {aiEvolutionResult.prioritarios.length > 0 ? (
                      aiEvolutionResult.prioritarios.map((item, i) => (
                        <li key={`prio-${i}`}>{item}</li>
                      ))
                    ) : (
                      <li>Nenhum ponto crítico pendente.</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-[#B45309]">
            {t.sintonia.step02Header}{isCompany ? (language === 'pt' ? ' · RADIESTESIA EMPRESARIAL' : language === 'en' ? ' · CORPORATE RADIESTHESIA' : ' · RADIESTESIA EMPRESARIAL') : ''}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-light text-[#0F172A]">
            {anamnesis.fullName.trim()
              ? formatInteragentDisplayLabel(anamnesis)
              : 'Aferição Bioenergética Completa'}
          </h1>
          <p className="mt-1.5 text-sm text-[#45464D]">
            {t.sintonia.focusLabel} <span className="font-medium text-[#0F172A]">{translateTherapeuticFocus(anamnesis.therapeuticFocus, language) || (language === 'pt' ? 'Não definido' : language === 'en' ? 'Not defined' : 'No definido')}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsExpanded(false);
              setBiometersInitialCategory(
                activeDockContext === 'pets_animal' ? 'Saúde Animal / PETS' : 'Todos'
              );
              setIsBiometersOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[#F59E0B]" />
            {t.sintonia.open119BiometersBtn.replace('119', String(totalBiometers))}
          </button>
          <button
            type="button"
            onClick={() => setShowAllBlocks((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-[#B45309]" />
            {showAllBlocks ? (language === 'pt' ? 'Filtrar pela Pergunta Raiz' : language === 'en' ? 'Filter by Root Question' : 'Filtrar por Pregunta Raíz') : t.sintonia.showAllBlocksBtn}
          </button>
          <button
            type="button"
            onClick={onBackToAnamnesis}
            className="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.sintonia.editAnamnesisBtn}
          </button>
        </div>
      </section>

      {/* Accordion Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl px-4 py-3">
        <span className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#B45309]" />
          {t.sintonia.drawersBarTitle}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] transition-colors cursor-pointer"
          >
            {t.sintonia.expandAllBtn}
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] transition-colors cursor-pointer"
          >
            {t.sintonia.collapseAllBtn}
          </button>
        </div>
      </div>

      {/* Bloco 1: Varredura Inicial de Abertura */}
      <AccordionSection
        number={1}
        subtitle={t.sintonia.block1Sub}
        title={t.sintonia.block1Title}
        badgeText={getSectionBadge(1)}
        isOpen={accordionOpen[1]}
        onToggle={() => toggleAccordion(1)}
        activeContextCheck={activeDockContext === 'causes_triage'}
        onActivateContext={() => activateDockContext('causes_triage')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {getRootDomainOptions(language).map((opt) => {
            const active = sheet.rootProblems.includes(opt.id);
            return (
              <label
                key={opt.id}
                className={`flex flex-col justify-between gap-2 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#FAF8F5] border-[#D97706] text-[#0F172A]'
                    : 'bg-white border-[#E2E8F0] text-[#45464D] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">{opt.title}</span>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleRootDomain(opt.id)}
                    className="w-4 h-4 accent-[#0F172A] rounded cursor-pointer"
                  />
                </div>
                <span className="text-[11px] text-[#64748B] leading-snug">{opt.hint}</span>
              </label>
            );
          })}
        </div>

        {sheet.biometerReadings.length > 0 && (
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <p className="text-xs font-semibold text-[#0F172A]">
              {language === 'pt' ? `Leituras Registradas nos Biômetros Virtuais (${sheet.biometerReadings.length}):` : language === 'en' ? `Readings Recorded in Virtual Biometers (${sheet.biometerReadings.length}):` : `Lecturas Registradas en los Biómetros Virtuales (${sheet.biometerReadings.length}):`}
            </p>
            <div className="flex flex-wrap gap-2">
              {sheet.biometerReadings.map((r, i) => (
                <span
                  key={`${r.biometerId}-${i}`}
                  className="inline-flex items-center gap-1.5 text-xs bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-[#0F172A]"
                >
                  <span>
                    <strong className="text-[#B45309]">{translateDynamicLabel(r.biometerName, language)}:</strong> {translateDynamicLabel(r.selectedItem, language)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        biometerReadings: prev.biometerReadings.filter((_, idx) => idx !== i),
                      }));
                    }}
                    title="Remover leitura"
                    className="text-slate-400 hover:text-red-600 font-bold ml-1 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </AccordionSection>

      {/* Vertical Stack of Accordion Sections for Blocks 2 through 8 */}
      <div className="space-y-6">
        {/* Bloco 2: Dimensão Espiritual & Psicoemocional */}
        <AccordionSection
          number={2}
          subtitle={t.sintonia.block2Sub}
          title={t.sintonia.block2Title}
          badgeText={getSectionBadge(2)}
          isOpen={accordionOpen[2]}
          onToggle={() => toggleAccordion(2)}
          activeContextCheck={activeDockContext === 'aura_bovis' || activeDockContext === 'hawkins_stress' || activeDockContext === 'therapeutics'}
          onActivateContext={() => activateDockContext('hawkins_stress')}
        >
          <div className="space-y-6">
            {/* Biômetro de Bovis */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h3 className="font-serif text-base font-bold text-[#0F172A] flex items-center">
                  {t.sintonia.block2.bovisTitle}
                  <HelpButton topicId="anti-catarse-bovis" />
                </h3>
                <span className="text-xs font-mono text-[#64748B]">0 – 18.000+ Å</span>
              </div>
              <BovisGauge bovis={sheet.spiritualPsycho.bovis} />
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <input
                    aria-label="Calibrar Biômetro de Bovis por barra"
                    type="range"
                    min={0}
                    max={18000}
                    step={100}
                    value={Math.min(18000, sheet.spiritualPsycho.bovis)}
                    onChange={(e) =>
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        spiritualPsycho: {
                          ...prev.spiritualPsycho,
                          bovis: Number(e.target.value),
                        },
                      }))
                    }
                    className="flex-1 clinical-slider"
                  />
                  <input
                    aria-label="Valor numérico exato em Ångströms"
                    type="number"
                    min={0}
                    max={30000}
                    step={100}
                    value={sheet.spiritualPsycho.bovis}
                    onChange={(e) =>
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        spiritualPsycho: {
                          ...prev.spiritualPsycho,
                          bovis: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                    className="w-24 px-2.5 py-1.5 text-xs font-mono tabular-nums text-right bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-[#64748B]">
                  <span>0 Å</span>
                  <span className="text-[#B45309] font-semibold">{t.sintonia.block2.bovisThreshold}</span>
                  <span>18.000+ Å</span>
                </div>
                <p className={`text-xs px-3 py-2 rounded-lg font-medium border ${sheet.spiritualPsycho.bovis < 6500 ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#B91C1C]' : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'}`}>
                  {sheet.spiritualPsycho.bovis < 6500 ? t.sintonia.block2.bovisAlert : t.sintonia.block2.bovisNormal}
                </p>
              </div>
            </div>

            {/* Hawkins / Ágatha, Stress 0-9, Yin/Yang, Mesa Radiônica */}
            <div className="space-y-6 pt-4 border-t border-[#E2E8F0]">
              {/* Hawkins / Ágatha */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <label htmlFor="hawkinsSlider" className="font-semibold text-[#0F172A]">
                    {t.sintonia.block2.hawkinsLabel}
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#B45309] text-right">
                    {sheet.spiritualPsycho.hawkinsAgathaHz !== hawkinsInfo.hz
                      ? `${sheet.spiritualPsycho.hawkinsAgathaHz} Hz → `
                      : ''}
                    {hawkinsInfo.fullLabel}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="hawkinsSlider"
                    type="range"
                    min={20}
                    max={1000}
                    step={5}
                    value={sheet.spiritualPsycho.hawkinsAgathaHz}
                    onChange={(e) => updateHawkinsFrequency(Number(e.target.value))}
                    className="flex-1 clinical-slider"
                  />
                  <input
                    aria-label="Valor numérico exato Hawkins/Ágatha em Hz"
                    type="number"
                    min={20}
                    max={1000}
                    value={hawkinsInputText}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setHawkinsInputText(raw);
                      if (raw.trim() === '') return;
                      const parsed = Number(raw);
                      if (Number.isFinite(parsed) && parsed >= 20 && parsed <= 1000) {
                        updateSheetAndSync((prev) => ({
                          ...prev,
                          spiritualPsycho: {
                            ...prev.spiritualPsycho,
                            hawkinsAgathaHz: Math.round(parsed),
                            hawkinsHz: Math.round(parsed),
                            hawkinsLevel: getHawkinsLabelByHz(parsed),
                          },
                        }));
                      }
                    }}
                    onBlur={() => {
                      const parsed = Number(hawkinsInputText);
                      const safeVal = Number.isFinite(parsed) ? parsed : 20;
                      updateHawkinsFrequency(safeVal);
                    }}
                    className="w-24 px-2.5 py-1.5 text-xs font-mono tabular-nums text-right bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label
                    htmlFor="hawkinsLevelSelect"
                    className="text-[11px] font-semibold text-[#64748B] shrink-0"
                  >
                    {t.sintonia.block2.canonicalLevel}
                  </label>
                  <select
                    id="hawkinsLevelSelect"
                    aria-label="Selecionar nível na Escala de Hawkins"
                    value={hawkinsInfo.hz}
                    onChange={(e) => updateHawkinsFrequency(Number(e.target.value))}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] font-medium focus:outline-none focus:border-[#D97706]"
                  >
                    {HAWKINS_SCALE_TABLE.map((lvl) => {
                      const translated = translateHawkinsEntry(lvl, language);
                      return (
                        <option key={lvl.hz} value={lvl.hz}>
                          {translated.label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <p className="text-xs text-[#64748B]">
                  {t.sintonia.block2.zoneLabel} <strong className="text-[#0F172A]">{hawkinsInfo.zone}</strong> · {t.sintonia.block2.platformLabel}{' '}
                  <strong className="text-[#B45309]">{hawkinsInfo.fullLabel}</strong> —{' '}
                  {translateDynamicLabel(hawkinsInfo.emotion, language)}
                </p>
              </div>

              {/* Estresse 0-9 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="stressSlider" className="font-semibold text-[#0F172A]">
                    {t.sintonia.block2.stressTitle}
                  </label>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      sheet.spiritualPsycho.stressLevel >= 4 ? 'text-[#BA1A1A]' : 'text-[#0F172A]'
                    }`}
                  >
                    {sheet.spiritualPsycho.stressLevel} / 9
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="stressSlider"
                    type="range"
                    min={0}
                    max={9}
                    step={1}
                    value={sheet.spiritualPsycho.stressLevel}
                    onChange={(e) =>
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        spiritualPsycho: {
                          ...prev.spiritualPsycho,
                          stressLevel: Number(e.target.value),
                        },
                      }))
                    }
                    className="flex-1 clinical-slider"
                  />
                  <input
                    aria-label="Valor numérico de estresse de 0 a 9"
                    type="number"
                    min={0}
                    max={9}
                    value={sheet.spiritualPsycho.stressLevel}
                    onChange={(e) =>
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        spiritualPsycho: {
                          ...prev.spiritualPsycho,
                          stressLevel: Math.max(0, Math.min(9, Number(e.target.value) || 0)),
                        },
                      }))
                    }
                    className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums text-right bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>
                <p className="text-xs text-[#64748B]">
                  {t.sintonia.block2.stressNote}
                </p>
              </div>

              {/* Polaridade Yin / Yang (%) */}
              <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="yinYangSlider" className="font-semibold text-[#0F172A]">
                    {t.sintonia.block2.polarityTitle}
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                    {sheet.spiritualPsycho.yinPercent}% Yin · {sheet.spiritualPsycho.yangPercent}% Yang
                  </span>
                </div>
                <input
                  id="yinYangSlider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sheet.spiritualPsycho.yangPercent}
                  onChange={(e) => {
                    const yang = Number(e.target.value);
                    updateSheetAndSync((prev) => ({
                      ...prev,
                      spiritualPsycho: {
                        ...prev.spiritualPsycho,
                        yangPercent: yang,
                        yinPercent: 100 - yang,
                      },
                    }));
                  }}
                  className="w-full clinical-slider"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#64748B] mb-1">{t.sintonia.block2.yinLabel}</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sheet.spiritualPsycho.yinPercent}
                      onChange={(e) => {
                        const yin = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                        updateSheetAndSync((prev) => ({
                          ...prev,
                          spiritualPsycho: {
                            ...prev.spiritualPsycho,
                            yinPercent: yin,
                            yangPercent: 100 - yin,
                          },
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#64748B] mb-1">{t.sintonia.block2.yangLabel}</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={sheet.spiritualPsycho.yangPercent}
                      onChange={(e) => {
                        const yang = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                        updateSheetAndSync((prev) => ({
                          ...prev,
                          spiritualPsycho: {
                            ...prev.spiritualPsycho,
                            yangPercent: yang,
                            yinPercent: 100 - yang,
                          },
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Mesa Radiônica Indicada */}
              <div className="space-y-1.5 pt-3 border-t border-[#E2E8F0]">
                <label htmlFor="radionicBoard" className="block text-xs font-semibold text-[#0F172A]">
                  {t.sintonia.block2.radionicBoardLabel}
                </label>
                <select
                  id="radionicBoard"
                  value={sheet.spiritualPsycho.recommendedRadionicBoard}
                  onChange={(e) =>
                    updateSheetAndSync((prev) => ({
                      ...prev,
                      spiritualPsycho: {
                        ...prev.spiritualPsycho,
                        recommendedRadionicBoard: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                >
                  {getRadionicBoardOptions(language).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {isRadionicBoardNone(sheet.spiritualPsycho.recommendedRadionicBoard) && (
                  <div className="mt-2 p-2.5 rounded-lg bg-[#FAF8F5] border border-[#CBD5E1] text-[11px] text-[#45464D] italic flex items-center gap-2">
                    <span className="text-amber-600">ℹ️</span>
                    <span>
                      {language === 'pt'
                        ? 'Nenhuma mesa radiônica indicada para este protocolo (protocolo baseado apenas em gráficos e comandos cinéticos).'
                        : language === 'en'
                        ? 'No radionic board indicated for this protocol (protocol based on charts and kinetic commands only).'
                        : 'Ninguna mesa radiónica indicada para este protocolo (protocolo basado solo en gráficos y comandos cinéticos).'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </AccordionSection>

        {/* Bloco 3: Áreas da Vida / 5 Pilares de Bem-Estar Animal */}
        <AccordionSection
          number={3}
          subtitle={isPet ? (language === 'pt' ? '5 PILARES DE BEM-ESTAR ANIMAL (RHEN)' : language === 'en' ? '5 ANIMAL WELFARE PILLARS (RHEN)' : '5 PILARES DE BIENESTAR ANIMAL (RHEN)') : t.sintonia.block3Sub}
          title={isPet ? (language === 'pt' ? '5 Pilares de Bem-Estar Animal' : language === 'en' ? '5 Animal Welfare Pillars' : '5 Pilares de Bienestar Animal') : t.sintonia.block3Title}
          badgeText={getSectionBadge(3)}
          isOpen={accordionOpen[3]}
          onToggle={() => toggleAccordion(3)}
          activeContextCheck={activeDockContext === 'causes_triage'}
          onActivateContext={() => activateDockContext('causes_triage')}
        >
          <div className="space-y-4">
            <div className="space-y-3">
              {(isPet ? [
                { key: 'familiar' as const, label: language === 'pt' ? '1. Território & Segurança' : language === 'en' ? '1. Territory & Safety' : '1. Territorio y Seguridad' },
                { key: 'relacionamentoAfetivo' as const, label: language === 'pt' ? '2. Vínculo & Convivência' : language === 'en' ? '2. Bond & Coexistence' : '2. Vínculo y Convivencia' },
                { key: 'profissional' as const, label: language === 'pt' ? '3. Rotina & Alimentação' : language === 'en' ? '3. Routine & Nutrition' : '3. Rutina y Alimentación' },
                { key: 'financeiro' as const, label: language === 'pt' ? '4. Vigor Físico & Mobilidade' : language === 'en' ? '4. Physical Vigor & Mobility' : '4. Vigor Físico y Movilidad' },
                { key: 'missaoDeVida' as const, label: language === 'pt' ? '5. Missão / Propósito com a Família' : language === 'en' ? '5. Mission / Purpose with Family' : '5. Misión / Propósito con la Familia' },
              ] : [
                { key: 'familiar' as const, label: t.sintonia.block3.familiar },
                { key: 'relacionamentoAfetivo' as const, label: t.sintonia.block3.affective },
                { key: 'profissional' as const, label: t.sintonia.block3.professional },
                { key: 'financeiro' as const, label: t.sintonia.block3.financial },
                { key: 'missaoDeVida' as const, label: t.sintonia.block3.lifeMission },
              ]).map((area) => {
                const current = sheet.lifeAreas[area.key];
                const getRatingLabel = (rat: LifeAreaRating) => {
                  if (rat === 'Péssimo') return t.sintonia.block3.terrible;
                  if (rat === 'Ruim') return t.sintonia.block3.poor;
                  if (rat === 'Bom') return t.sintonia.block3.good;
                  if (rat === 'Excelente') return t.sintonia.block3.excellent;
                  return rat;
                };
                return (
                  <div key={area.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">{area.label}</span>
                      <span
                        className={`font-medium ${
                          current === 'Péssimo' || current === 'Ruim'
                            ? 'text-[#BA1A1A]'
                            : 'text-[#B45309]'
                        }`}
                      >
                        {getRatingLabel(current)}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['Péssimo', 'Ruim', 'Bom', 'Excelente'] as LifeAreaRating[]).map((rating) => {
                        const active = current === rating;
                        return (
                          <button
                            key={rating}
                            type="button"
                            onClick={() =>
                              updateSheetAndSync((prev) => ({
                                ...prev,
                                lifeAreas: {
                                  ...prev.lifeAreas,
                                  [area.key]: rating,
                                },
                              }))
                            }
                            className={`py-1.5 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                              active
                                ? rating === 'Péssimo' || rating === 'Ruim'
                                  ? 'bg-[#BA1A1A] text-white border-[#BA1A1A]'
                                  : 'bg-[#0F172A] text-white border-[#0F172A]'
                                : 'bg-[#FAF8F5] text-[#45464D] border-[#E2E8F0] hover:border-[#CBD5E1]'
                            }`}
                          >
                            {getRatingLabel(rating)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sub-bloco Exclusivo PET: Vínculo com o Tutor & Geobiologia do Local de Descanso */}
            {isPet && (
              <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                <div className="flex items-center gap-2">
                  <PawPrint className="w-4 h-4 text-[#B45309]" />
                  <h4 className="font-serif text-sm font-bold text-[#0F172A]">
                    {language === 'pt' ? 'Vínculo com o Tutor & Geobiologia do Local de Descanso (PET)' : language === 'en' ? 'Tutor Mirroring & Rest Location Geobiology (PET)' : 'Vínculo con el Tutor y Geobiología del Descanso (PET)'}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Espelhamento com o Tutor */}
                  <div className="p-3.5 bg-[#FAF8F5] border border-[#CBD5E1] rounded-xl space-y-3">
                    <p className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                      {language === 'pt' ? '1. Espelhamento com o Tutor' : language === 'en' ? '1. Tutor Mirroring & Bond' : '1. Espejado y Vínculo con el Tutor'}
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        {language === 'pt' ? 'Origem do Desequilíbrio' : language === 'en' ? 'Origin of Imbalance' : 'Origen del Desequilibrio'}
                      </label>
                      <select
                        value={sheet.petMirroring?.origin || 'Próprio'}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          updateSheetAndSync((prev) => ({
                            ...prev,
                            petMirroring: {
                              origin: val,
                              percentAbsorbed: prev.petMirroring?.percentAbsorbed ?? 0,
                              tutorConnectedName: prev.petMirroring?.tutorConnectedName || anamnesis.tutorName || '',
                            },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                      >
                        <option value="Próprio">{language === 'pt' ? 'Próprio do Animal' : language === 'en' ? 'Animal\'s Own' : 'Propio del Animal'}</option>
                        <option value="Espelhado do Tutor">{language === 'pt' ? 'Espelhado do Tutor' : language === 'en' ? 'Mirrored from Tutor' : 'Espejado del Tutor'}</option>
                        <option value="Misto">{language === 'pt' ? 'Misto (Próprio + Espelhado)' : language === 'en' ? 'Mixed (Own + Mirrored)' : 'Mixto (Propio + Espejado)'}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        {language === 'pt' ? '% do Desequilíbrio Absorvido do Campo do Tutor (0%–100%)' : language === 'en' ? '% Absorbed from Guardian\'s Field' : '% Absorbido del Campo del Tutor'}
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={sheet.petMirroring?.percentAbsorbed ?? 0}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            updateSheetAndSync((prev) => ({
                              ...prev,
                              petMirroring: {
                                origin: prev.petMirroring?.origin || 'Próprio',
                                percentAbsorbed: val,
                                tutorConnectedName: prev.petMirroring?.tutorConnectedName || anamnesis.tutorName || '',
                              },
                            }));
                          }}
                          className="flex-1 clinical-slider"
                        />
                        <span className="font-mono text-xs font-bold text-[#B45309] w-12 text-right">
                          {sheet.petMirroring?.percentAbsorbed ?? 0}%
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        {language === 'pt' ? 'Tutor / Morador Mais Conectado' : language === 'en' ? 'Connected Guardian / Resident' : 'Tutor / Residente Más Conectado'}
                      </label>
                      <input
                        type="text"
                        value={sheet.petMirroring?.tutorConnectedName || anamnesis.tutorName || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateSheetAndSync((prev) => ({
                            ...prev,
                            petMirroring: {
                              origin: prev.petMirroring?.origin || 'Próprio',
                              percentAbsorbed: prev.petMirroring?.percentAbsorbed ?? 0,
                              tutorConnectedName: val,
                            },
                          }));
                        }}
                        placeholder="Ex.: Ana Paula (Mãe pet)"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                      />
                    </div>

                    {((sheet.petMirroring?.origin === 'Espelhado do Tutor' || sheet.petMirroring?.origin === 'Misto') && (sheet.petMirroring?.percentAbsorbed ?? 0) === 0) && (
                      <div className="p-2.5 rounded-lg bg-[#FEF3C7] border border-[#D97706]/40 text-[11px] text-[#92400E] space-y-1">
                        <p className="font-semibold">
                          {language === 'pt' ? 'Aviso de Consistência:' : language === 'en' ? 'Consistency Notice:' : 'Aviso de Consistencia:'} {language === 'pt' ? 'Origem marcada como Espelhado/Misto mas absorção é 0%.' : language === 'en' ? 'Origin is Mirrored/Mixed but absorption is 0%.' : 'Origen marcado como Espejado/Mixto pero absorción es 0%.'}
                        </p>
                        <span className="inline-block px-2 py-0.5 rounded bg-white font-bold text-[#B45309] border border-[#D97706]/30">
                          {language === 'pt' ? 'Vínculo monitorado (0% absorção ativa)' : language === 'en' ? 'Monitored bond (0% active absorption)' : 'Vínculo monitoreado (0% absorción activa)'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Geobiologia Doméstica do Local de Descanso */}
                  <div className="p-3.5 bg-[#FAF8F5] border border-[#CBD5E1] rounded-xl space-y-3">
                    <p className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                      {language === 'pt' ? '2. Geobiologia do Local de Descanso' : language === 'en' ? '2. Rest Location Geobiology' : '2. Geobiología del Lugar de Descanso'}
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                        {language === 'pt' ? 'Há influência geobiológica onde o PET dorme/fica?' : language === 'en' ? 'Geobiological influence where PET sleeps/rests?' : '¿Influencia geobiológica donde duerme el PET?'}
                      </label>
                      <select
                        value={sheet.petGeobiology?.hasInfluence ? 'Sim' : 'Não'}
                        onChange={(e) => {
                          const val = e.target.value === 'Sim';
                          updateSheetAndSync((prev) => ({
                            ...prev,
                            petGeobiology: {
                              hasInfluence: val,
                              waveType: prev.petGeobiology?.waveType || 'Rede Hartmann/Curry',
                              bovisAngstroms: prev.petGeobiology?.bovisAngstroms ?? 6500,
                            },
                          }));
                        }}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                      >
                        <option value="Não">{language === 'pt' ? 'Não' : language === 'en' ? 'No' : 'No'}</option>
                        <option value="Sim">{language === 'pt' ? 'Sim' : language === 'en' ? 'Yes' : 'Sí'}</option>
                      </select>
                    </div>

                    {sheet.petGeobiology?.hasInfluence && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                            {language === 'pt' ? 'Tipo de Onda / Origem' : language === 'en' ? 'Wave Type / Origin' : 'Tipo de Onda / Origen'}
                          </label>
                          <select
                            value={sheet.petGeobiology?.waveType || 'Rede Hartmann/Curry'}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateSheetAndSync((prev) => ({
                                ...prev,
                                petGeobiology: {
                                  hasInfluence: true,
                                  waveType: val,
                                  bovisAngstroms: prev.petGeobiology?.bovisAngstroms ?? 6500,
                                },
                              }));
                            }}
                            className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                          >
                            <option value="Rede Hartmann/Curry">Rede Hartmann / Curry</option>
                            <option value="Wi-Fi / Eletromagnetismo">Wi-Fi / Eletromagnetismo</option>
                            <option value="Veio de Água">Veio de Água Subterrâneo</option>
                            <option value="Memória de Parede">Memória de Parede / Espacial</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                            {language === 'pt' ? 'Energia Bovis do Local de Descanso (Å)' : language === 'en' ? 'Rest Location Bovis Energy (Å)' : 'Energía Bovis del Lugar de Descanso (Å)'}
                          </label>
                          <input
                            type="number"
                            step={100}
                            value={sheet.petGeobiology?.bovisAngstroms ?? 6500}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              updateSheetAndSync((prev) => ({
                                ...prev,
                                petGeobiology: {
                                  hasInfluence: true,
                                  waveType: prev.petGeobiology?.waveType || 'Rede Hartmann/Curry',
                                  bovisAngstroms: val,
                                },
                              }));
                            }}
                            className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </AccordionSection>

        {/* Bloco 4: Campos Eletromagnéticos */}
        {(isDomainVisible('Mental') ||
          isDomainVisible('Emocional') ||
          isDomainVisible('Espiritual') ||
          isDomainVisible('Físico')) && (
          <AccordionSection
            number={4}
            subtitle={isCompany ? t.sintonia.block4Sub : (language === 'pt' ? 'Campos Eletromagnéticos' : language === 'en' ? 'Electromagnetic Fields' : 'Campos Electromagnéticos')}
            title={isCompany ? t.sintonia.block4Title : (language === 'pt' ? 'Corpos Sutis & Chakras Afetados' : language === 'en' ? 'Subtle Bodies & Affected Chakras' : 'Cuerpos Sutiles y Chakras Afectados')}
            badgeText={getSectionBadge(4)}
            isOpen={accordionOpen[4]}
            onToggle={() => toggleAccordion(4)}
            activeContextCheck={activeDockContext === 'electromagnetic'}
            onActivateContext={() => activateDockContext('electromagnetic')}
          >
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1]">
                <div className="text-xs text-[#45464D]">
                  {t.sintonia.balancedHint}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateSheetAndSync((prev) => ({
                      ...prev,
                      subtleBodiesBalancedConfirmed: true,
                      electromagneticFields: prev.electromagneticFields.map((f) => ({
                        ...f,
                        imbalancePercent: 0,
                        affectedChakras: [],
                      })),
                    }));
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    sheet.subtleBodiesBalancedConfirmed
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white text-[#0F172A] border border-[#CBD5E1] hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  {t.sintonia.confirmBalancedBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sheet.electromagneticFields.map((field) => {
                const corporateLabelMap: Record<string, string> = {
                  mental: t.sintonia.block4.corpEgregore,
                  emocional: t.sintonia.block4.corpCash,
                  espiritual: t.sintonia.block4.corpCommercial,
                  fisico: t.sintonia.block4.corpGeobiology,
                };
                const humanLabelMap: Record<string, string> = {
                  mental: t.sintonia.block4.bodyMental,
                  emocional: t.sintonia.block4.bodyEmotional,
                  espiritual: t.sintonia.block4.bodyEtheric,
                  fisico: t.sintonia.block4.bodyPhysical,
                };
                const fieldLabel = isCompany ? (corporateLabelMap[field.id] || field.label) : (humanLabelMap[field.id] || field.label);
                return (
                  <div
                    key={field.id}
                    className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A]">{fieldLabel}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label={`Desequilíbrio % ${fieldLabel}`}
                          type="number"
                          min={0}
                          max={100}
                          value={field.imbalancePercent}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                            updateSheetAndSync((prev) => ({
                              ...prev,
                              subtleBodiesBalancedConfirmed: false,
                              electromagneticFields: prev.electromagneticFields.map((f) =>
                                f.id === field.id ? { ...f, imbalancePercent: val } : f
                              ),
                            }));
                          }}
                          className="w-16 px-2 py-1 text-xs font-mono text-right bg-white border border-[#CBD5E1] rounded-md"
                        />
                        <span className="text-xs font-mono text-[#64748B]">%</span>
                      </div>
                    </div>

                    <input
                      aria-label={`Barra de desequilíbrio ${fieldLabel}`}
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={field.imbalancePercent}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateSheetAndSync((prev) => ({
                          ...prev,
                          subtleBodiesBalancedConfirmed: false,
                          electromagneticFields: prev.electromagneticFields.map((f) =>
                            f.id === field.id ? { ...f, imbalancePercent: val } : f
                          ),
                        }));
                      }}
                      className="w-full clinical-slider"
                    />

                    <div>
                      <p className="text-[11px] font-medium text-[#64748B] mb-1.5">
                        {t.sintonia.block4.affectedChakras}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {CHAKRA_SHORT_NAMES.map((ch) => {
                          const checked = field.affectedChakras.includes(ch);
                          const chakraColor = getChakraColor(ch);
                          return (
                            <button
                              key={ch}
                              type="button"
                              aria-pressed={checked}
                              onClick={() =>
                                updateSheetAndSync((prev) => ({
                                  ...prev,
                                  subtleBodiesBalancedConfirmed: false,
                                  electromagneticFields: prev.electromagneticFields.map((f) => {
                                    if (f.id !== field.id) return f;
                                    const next = f.affectedChakras.includes(ch)
                                      ? f.affectedChakras.filter((x) => x !== ch)
                                      : [...f.affectedChakras, ch];
                                    return { ...f, affectedChakras: next };
                                  }),
                                }))
                              }
                              style={
                                checked
                                  ? {
                                      backgroundColor: chakraColor.bg,
                                      color: chakraColor.text,
                                      borderColor: chakraColor.border,
                                    }
                                  : {
                                      backgroundColor: '#FFFFFF',
                                      color: '#334155',
                                      borderColor: '#CBD5E1',
                                    }
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all duration-150 cursor-pointer ${
                                checked
                                  ? 'shadow-sm ring-1 ring-black/5'
                                  : 'hover:bg-[#F8FAFC]'
                              }`}
                            >
                              {checked ? (
                                <Check className="w-3 h-3 shrink-0" strokeWidth={2.75} />
                              ) : (
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: chakraColor.bg }}
                                />
                              )}
                              <span>{translateChakraShortName(ch, language)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AccordionSection>
        )}

        {/* Bloco 5: 7 Chakras / Centros Operacionais */}
        <AccordionSection
          number={5}
          subtitle={isCompany ? t.sintonia.block5Sub : t.sintonia.block5.systemSub}
          title={isCompany ? t.sintonia.block5Title : t.sintonia.block5.systemTitle}
          badgeText={getSectionBadge(5)}
          isOpen={accordionOpen[5]}
          onToggle={() => toggleAccordion(5)}
          activeContextCheck={activeDockContext === 'chakras'}
          onActivateContext={() => activateDockContext('chakras')}
        >
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1]">
              <div className="text-xs text-[#45464D]">
                {t.sintonia.chakrasBalancedHint}
              </div>
              <button
                type="button"
                onClick={() => {
                  updateSheetAndSync(
                    (prev) => ({
                      ...prev,
                      chakrasBalancedConfirmed: true,
                      chakras: prev.chakras.map((c) => ({
                        ...c,
                        status: 'Normal',
                        imbalancePercent: 0,
                      })),
                    }),
                    false,
                    true
                  );
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  sheet.chakrasBalancedConfirmed
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white text-[#0F172A] border border-[#CBD5E1] hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                {t.sintonia.confirmChakrasBalancedBtn}
              </button>
            </div>

            <div className="space-y-3">
              {sheet.chakras.map((ch) => {
              const corporateChakraMap: Record<string, { name: string; sanskrit: string; gland: string }> = {
                coronario: t.sintonia.block5.corpCoronario,
                frontal: t.sintonia.block5.corpFrontal,
                laringeo: t.sintonia.block5.corpLaringeo,
                cardiaco: t.sintonia.block5.corpCardiaco,
                plexo: t.sintonia.block5.corpPlexo,
                sacro: t.sintonia.block5.corpSacro,
                basico: t.sintonia.block5.corpBasico,
              };
              const humanChakraMap: Record<string, { name: string; sanskrit: string; gland: string }> = {
                coronario: t.sintonia.block5.humCoronario,
                frontal: t.sintonia.block5.humFrontal,
                laringeo: t.sintonia.block5.humLaringeo,
                cardiaco: t.sintonia.block5.humCardiaco,
                plexo: t.sintonia.block5.humPlexo,
                sacro: t.sintonia.block5.humSacro,
                basico: t.sintonia.block5.humBasico,
              };
              const chInfo = (isCompany ? corporateChakraMap[ch?.id] : humanChakraMap[ch?.id]) || { name: ch?.name || 'Centro', sanskrit: ch?.sanskrit || '', gland: ch?.gland || '' };
              const chakraColor = CHAKRA_COLORS[ch?.id as keyof typeof CHAKRA_COLORS] ?? getChakraColor(ch?.id || ch?.name || 'basico');
              const stateLabelMap: Record<ChakraPolarityStatus, string> = {
                Hipo: t.sintonia.block5.stateHypo,
                Normal: t.sintonia.block5.stateNormal,
                Hiper: t.sintonia.block5.stateHyper,
                Nulo: t.sintonia.block5.stateNull,
              };
              return (
                <div
                  key={ch.id}
                  style={{ borderLeftWidth: '5px', borderLeftColor: chakraColor.bg }}
                  className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 transition-colors"
                >
                  {/* 1. Identificação do Centro / Chakra */}
                  <div className="min-w-[200px] flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: chakraColor.bg }}
                        title={`${chInfo.name} — ${chakraColor.colorName}`}
                      />
                      <p className="text-xs font-bold text-[#0F172A]">
                        {chInfo.name}
                      </p>
                      <span
                        style={{
                          backgroundColor: chakraColor.softBg,
                          color: chakraColor.accentText,
                          borderColor: chakraColor.border,
                        }}
                        className="px-1.5 py-0.5 text-[10px] font-semibold rounded border leading-none"
                      >
                        {chInfo.sanskrit}
                      </span>
                      {isHighlightedByAnamnesis([chInfo.name, chInfo.sanskrit]) && (
                        <span className="px-1.5 py-0.5 text-[10px] font-medium bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40 rounded inline-flex items-center gap-1">
                          {t.sintonia.block5.signaledInAnamnesis}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#B45309] pl-4">
                      {isCompany ? (language === 'pt' ? 'Setor / Foco: ' : language === 'en' ? 'Sector / Focus: ' : 'Sector / Enfoque: ') : (language === 'pt' ? 'Glândula: ' : language === 'en' ? 'Gland: ' : 'Glándula: ')} {chInfo.gland}
                    </p>
                  </div>

                  {/* 2. Botões de Polaridade */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(['Hipo', 'Normal', 'Hiper', 'Nulo'] as ChakraPolarityStatus[]).map((st) => {
                      const active = ch.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            updateSheetAndSync(
                              (prev) => ({
                                ...prev,
                                chakrasBalancedConfirmed: false,
                                chakras: prev.chakras.map((item) =>
                                  item.id === ch.id ? { ...item, status: st } : item
                                ),
                              }),
                              false,
                              true
                            )
                          }
                          className={`px-2.5 py-1 text-[10px] font-semibold rounded border cursor-pointer whitespace-nowrap ${
                            active
                              ? st === 'Normal'
                                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                : 'bg-[#B45309] text-white border-[#B45309]'
                              : 'bg-white text-[#45464D] border-[#CBD5E1] hover:border-[#94A3B8]'
                          }`}
                        >
                          {stateLabelMap[st]}
                        </button>
                      );
                    })}
                  </div>

                  {/* 3. Controle de % de Desequilíbrio */}
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      aria-label={`Desequilíbrio % ${chInfo.name}`}
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={ch.imbalancePercent}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateSheetAndSync(
                          (prev) => ({
                            ...prev,
                            chakrasBalancedConfirmed: false,
                            chakras: prev.chakras.map((item) =>
                              item.id === ch.id ? { ...item, imbalancePercent: val } : item
                            ),
                          }),
                          false,
                          true
                        );
                      }}
                      className="w-28 sm:w-36 min-w-0 clinical-slider"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        aria-label={`Número % desequilíbrio ${chInfo.name}`}
                        type="number"
                        min={0}
                        max={100}
                        value={ch.imbalancePercent}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          updateSheetAndSync(
                            (prev) => ({
                              ...prev,
                              chakrasBalancedConfirmed: false,
                              chakras: prev.chakras.map((item) =>
                                item.id === ch.id ? { ...item, imbalancePercent: val } : item
                              ),
                            }),
                            false,
                            true
                          );
                        }}
                        className="w-16 px-2 py-1 pr-1 text-xs font-mono tabular-nums text-right bg-white border border-[#CBD5E1] rounded"
                      />
                      <span className="text-[11px] font-mono text-[#64748B] select-none">%</span>
                    </div>
                  </div>

                  {/* 4. Checkbox Afeta o corpo físico */}
                  <label className="flex items-center gap-2 pl-2 border-l border-slate-200 text-[11px] font-medium text-[#0F172A] shrink-0 cursor-pointer select-none whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={ch.affectsPhysicalBody}
                      onChange={(e) =>
                        updateSheetAndSync((prev) => ({
                          ...prev,
                          chakrasBalancedConfirmed: false,
                          chakras: prev.chakras.map((item) =>
                            item.id === ch.id
                              ? { ...item, affectsPhysicalBody: e.target.checked }
                              : item
                          ),
                        }))
                      }
                      className="w-4 h-4 accent-[#0F172A] cursor-pointer shrink-0"
                    />
                    <span>{t.sintonia.block5.affectsPhysical}</span>
                  </label>
                </div>
              );
            })}
          </div>
        </div>
        </AccordionSection>

        {/* Bloco 6: Campo Áurico & Cromoterapia */}
        {isDomainVisible('Aura') && (
          <AccordionSection
            number={6}
            subtitle={t.sintonia.block6Sub}
            title={t.sintonia.block6Title}
            badgeText={getSectionBadge(6)}
            isOpen={accordionOpen[6]}
            onToggle={() => toggleAccordion(6)}
            activeContextCheck={activeDockContext === 'aura_bovis'}
            onActivateContext={() => activateDockContext('aura_bovis')}
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Proteção */}
                <div className="space-y-2.5 p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{t.sintonia.block6.auraProtection}</span>
                    <div className="flex items-center gap-1">
                      <input
                        aria-label="Porcentagem de proteção áurica"
                        type="number"
                        min={0}
                        max={100}
                        value={sheet.auricField.protectionPercent}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          const label: AuraProtectionLevel =
                            val < 35 ? 'Aberta 0%' : val < 75 ? 'Média 50%' : 'Fechada 100%';
                          updateSheetAndSync((prev) => ({
                            ...prev,
                            auricField: {
                              ...prev.auricField,
                              protectionPercent: val,
                              protectionLabel: label,
                            },
                          }));
                        }}
                        className="w-16 px-2 py-1 text-xs font-mono text-right bg-white border border-[#CBD5E1] rounded"
                      />
                      <span className="text-xs font-mono text-[#64748B]">%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Aberta 0%', 'Média 50%', 'Fechada 100%'] as AuraProtectionLevel[]).map(
                      (lvl) => {
                        const selected = sheet.auricField.protectionLabel === lvl;
                        const pLabelMap: Record<AuraProtectionLevel, string> = {
                          'Aberta 0%': t.sintonia.block6.open0,
                          'Média 50%': t.sintonia.block6.medium50,
                          'Fechada 100%': t.sintonia.block6.closed100,
                        };
                        return (
                          <button
                            key={lvl}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setAuraProtectionPreset(lvl)}
                            className={`py-1.5 text-[11px] font-semibold rounded border transition-all duration-150 cursor-pointer ${
                              selected
                                ? AURA_PROTECTION_ACTIVE_CLASSES[lvl]
                                : NEUTRAL_AURIC_BUTTON_CLASSES
                            }`}
                          >
                            {pLabelMap[lvl]}
                          </button>
                        );
                      }
                    )}
                  </div>
                  <input
                    aria-label="Slider proteção áurica"
                    type="range"
                    min={0}
                    max={100}
                    value={sheet.auricField.protectionPercent}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const label: AuraProtectionLevel =
                        val < 35 ? 'Aberta 0%' : val < 75 ? 'Média 50%' : 'Fechada 100%';
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        auricField: {
                          ...prev.auricField,
                          protectionPercent: val,
                          protectionLabel: label,
                        },
                      }));
                    }}
                    className="w-full clinical-slider"
                  />
                </div>

                {/* Tamanho */}
                <div className="space-y-2.5 p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{t.sintonia.block6.auraSize}</span>
                    <div className="flex items-center gap-1">
                      <input
                        aria-label="Porcentagem do tamanho da aura"
                        type="number"
                        min={0}
                        max={100}
                        value={Math.min(100, Math.max(0, sheet.auricField.sizePercent))}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          const label = getAuraSizeLabelFromPercent(val);
                          updateSheetAndSync((prev) => ({
                            ...prev,
                            auricField: {
                              ...prev.auricField,
                              sizePercent: val,
                              sizeLabel: label,
                            },
                          }));
                        }}
                        className="w-16 px-2 py-1 text-xs font-mono text-right bg-white border border-[#CBD5E1] rounded"
                      />
                      <span className="text-xs font-mono text-[#64748B]">%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Encolhida', 'Regular', 'Expandida'] as AuraSizeLevel[]).map((sz) => {
                      const selected = sheet.auricField.sizeLabel === sz;
                      const sLabelMap: Record<AuraSizeLevel, string> = {
                        Encolhida: t.sintonia.block6.shrunken,
                        Regular: t.sintonia.block6.regular,
                        Expandida: t.sintonia.block6.expanded,
                      };
                      return (
                        <button
                          key={sz}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setAuraSizePreset(sz)}
                          className={`py-1.5 text-[11px] font-semibold rounded border transition-all duration-150 cursor-pointer ${
                            selected
                              ? AURA_SIZE_ACTIVE_CLASSES[sz]
                              : NEUTRAL_AURIC_BUTTON_CLASSES
                          }`}
                        >
                          {sLabelMap[sz]}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    aria-label="Slider tamanho da aura"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.min(100, Math.max(0, sheet.auricField.sizePercent))}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                      const label = getAuraSizeLabelFromPercent(val);
                      updateSheetAndSync((prev) => ({
                        ...prev,
                        auricField: {
                          ...prev.auricField,
                          sizePercent: val,
                          sizeLabel: label,
                        },
                      }));
                    }}
                    className="w-full clinical-slider"
                  />
                </div>
              </div>

                            {/* Cores em Falta & Cores em Excesso */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{t.sintonia.block6.missingColorsTitle}</span>
                    <span
                      className={`font-mono font-semibold ${
                        sheet.auricField.missingColors.length < 3 &&
                        !sheet.auricField.missingColors.includes('Nenhuma cor em falta')
                          ? 'text-[#BA1A1A]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {sheet.auricField.missingColors.includes('Nenhuma cor em falta')
                        ? t.sintonia.block6.noneMissingBadge
                        : `${sheet.auricField.missingColors.length}/3 mín.`}
                    </span>
                  </div>

                  <div className="pb-1">
                    <button
                      type="button"
                      onClick={() => toggleColorTag('missingColors', 'Nenhuma cor em falta')}
                      className={`w-full py-1.5 px-3 text-xs font-semibold rounded-lg border transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 ${
                        sheet.auricField.missingColors.includes('Nenhuma cor em falta')
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold shadow-xs'
                          : 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/60'
                      }`}
                    >
                      <span>{t.sintonia.block6.noMissingColors}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {PRIMARY_AURIC_COLORS.map((c) => {
                      const selected = sheet.auricField.missingColors.includes(c.name);
                      return (
                        <button
                          key={`missing-${c.name}`}
                          type="button"
                          aria-pressed={selected}
                          title={`${translateAuricColor(c.name, language)} — ${c.chakraLabel}`}
                          onClick={() => toggleColorTag('missingColors', c.name)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all duration-150 cursor-pointer ${
                            selected ? c.activeClasses : NEUTRAL_AURIC_BUTTON_CLASSES
                          }`}
                        >
                          {translateAuricColor(c.name, language)}
                        </button>
                      );
                    })}
                  </div>

                  {showExtraMissingColors && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#E2E8F0]/70">
                      {SECONDARY_AURIC_COLORS.map((c) => {
                        const selected = sheet.auricField.missingColors.includes(c.name);
                        return (
                          <button
                            key={`missing-extra-${c.name}`}
                            type="button"
                            aria-pressed={selected}
                            title={`${translateAuricColor(c.name, language)} — ${c.chakraLabel}`}
                            onClick={() => toggleColorTag('missingColors', c.name)}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all duration-150 cursor-pointer ${
                              selected ? c.activeClasses : NEUTRAL_AURIC_BUTTON_CLASSES
                            }`}
                          >
                            {translateAuricColor(c.name, language)}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowExtraMissingColors((v) => !v)}
                    className="text-[11px] font-medium text-[#64748B] hover:text-[#0F172A] underline-offset-2 hover:underline cursor-pointer"
                  >
                    {showExtraMissingColors
                      ? t.sintonia.block6.hideExtraColors
                      : t.sintonia.block6.showExtraColors}
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">{t.sintonia.block6.excessColorsTitle}</span>
                    <span
                      className={`font-mono font-semibold ${
                        sheet.auricField.excessColors.length < 3 &&
                        !sheet.auricField.excessColors.includes('Nenhuma cor em excesso')
                          ? 'text-[#BA1A1A]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {sheet.auricField.excessColors.includes('Nenhuma cor em excesso')
                        ? t.sintonia.block6.noneExcessBadge
                        : `${sheet.auricField.excessColors.length}/3 mín.`}
                    </span>
                  </div>

                  <div className="pb-1">
                    <button
                      type="button"
                      onClick={() => toggleColorTag('excessColors', 'Nenhuma cor em excesso')}
                      className={`w-full py-1.5 px-3 text-xs font-semibold rounded-lg border transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 ${
                        sheet.auricField.excessColors.includes('Nenhuma cor em excesso')
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold shadow-xs'
                          : 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/60'
                      }`}
                    >
                      <span>{t.sintonia.block6.noExcessColors}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {PRIMARY_AURIC_COLORS.map((c) => {
                      const selected = sheet.auricField.excessColors.includes(c.name);
                      return (
                        <button
                          key={`excess-${c.name}`}
                          type="button"
                          aria-pressed={selected}
                          title={`${translateAuricColor(c.name, language)} — ${c.chakraLabel}`}
                          onClick={() => toggleColorTag('excessColors', c.name)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all duration-150 cursor-pointer ${
                            selected ? c.activeClasses : NEUTRAL_AURIC_BUTTON_CLASSES
                          }`}
                        >
                          {translateAuricColor(c.name, language)}
                        </button>
                      );
                    })}
                  </div>

                  {showExtraExcessColors && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#E2E8F0]/70">
                      {SECONDARY_AURIC_COLORS.map((c) => {
                        const selected = sheet.auricField.excessColors.includes(c.name);
                        return (
                          <button
                            key={`excess-extra-${c.name}`}
                            type="button"
                            aria-pressed={selected}
                            title={`${translateAuricColor(c.name, language)} — ${c.chakraLabel}`}
                            onClick={() => toggleColorTag('excessColors', c.name)}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all duration-150 cursor-pointer ${
                              selected ? c.activeClasses : NEUTRAL_AURIC_BUTTON_CLASSES
                            }`}
                          >
                            {translateAuricColor(c.name, language)}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowExtraExcessColors((v) => !v)}
                    className="text-[11px] font-medium text-[#64748B] hover:text-[#0F172A] underline-offset-2 hover:underline cursor-pointer"
                  >
                    {showExtraExcessColors
                      ? t.sintonia.block6.hideExtraColors
                      : t.sintonia.block6.showExtraColors}
                  </button>
                </div>
              </div>

              {/* Cruzamento Automático */}
              {(() => {
                const correlation = analyzeAuricColorsChakraCorrelation(
                  sheet.auricField.missingColors,
                  sheet.auricField.excessColors
                );
                const translateMappingList = (mappings: string[]) =>
                  mappings.map((item) => {
                    const match = item.match(/^(.+?)\s*\((.+?)\)$/);
                    if (match) {
                      const col = translateAuricColor(match[1].trim(), language);
                      const chk = translateChakraShortName(match[2].trim(), language);
                      return `${col} (${chk})`;
                    }
                    return translateAuricColor(item, language);
                  });

                const translatedMissingMappings = translateMappingList(correlation.missingMappings);
                const translatedExcessMappings = translateMappingList(correlation.excessMappings);

                const getTranslatedSummary = (text: string) => {
                  if (language === 'pt') return text;
                  if (/harmonia cromática plena/i.test(text)) {
                    return language === 'en'
                      ? 'Full chromatic harmony (no missing or excess colors).'
                      : 'Armonía cromática plena (ningún color faltante o en exceso).';
                  }
                  if (/nenhuma cor em falta/i.test(text)) {
                    return language === 'en'
                      ? 'No missing colors (spectrum supplied).'
                      : 'Ningún color faltante (espectro abastecido).';
                  }
                  if (/nenhuma cor em excesso/i.test(text)) {
                    return language === 'en'
                      ? 'No excess colors (no chromatic overloads).'
                      : 'Ningún color en exceso (sin sobrecargas cromáticas).';
                  }
                  if (/sobrecarga nos chakras inferiores/i.test(text)) {
                    const mStr = translatedMissingMappings.join(', ');
                    const eStr = translatedExcessMappings.join(', ');
                    return language === 'en'
                      ? `Overload in lower/middle chakras (${eStr}) associated with deficiency in upper chakras (${mStr}).`
                      : `Sobrecarga en los chakras inferiores/medios (${eStr}) asociada con deficiencia en los chakras superiores (${mStr}).`;
                  }
                  if (/excesso de atividade mental/i.test(text)) {
                    const mStr = translatedMissingMappings.join(', ');
                    const eStr = translatedExcessMappings.join(', ');
                    return language === 'en'
                      ? `Excess superior mental/spiritual activity (${eStr}) with grounding deficiency in lower/middle chakras (${mStr}).`
                      : `Exceso de actividad mental/espiritual superior (${eStr}) con deficiencia de arraigo en los chakras inferiores/medios (${mStr}).`;
                  }
                  return text;
                };

                return (
                  <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                      {t.sintonia.block6.crossReading}
                    </p>
                    <p className="text-xs text-[#0F172A] leading-relaxed">
                      {getTranslatedSummary(correlation.summaryText)}
                    </p>
                    {(translatedMissingMappings.length > 0 ||
                      translatedExcessMappings.length > 0) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] text-[#45464D]">
                        {translatedMissingMappings.length > 0 && (
                          <span>
                            <strong className="text-[#0F172A]">{t.sintonia.block6.missingColorsLabel}</strong>{' '}
                            {translatedMissingMappings.join(' · ')}
                          </span>
                        )}
                        {translatedExcessMappings.length > 0 && (
                          <span>
                            <strong className="text-[#0F172A]">{t.sintonia.block6.excessColorsLabel}</strong>{' '}
                            {translatedExcessMappings.join(' · ')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </AccordionSection>
        )}

        {/* Bloco 7: Varredura Espiritual, Implantes, Carma & Virtudes */}
        {isDomainVisible('Espiritual') && (
          <AccordionSection
            number={7}
            subtitle={t.sintonia.block7Sub}
            title={t.sintonia.block7Title}
            badgeText={getSectionBadge(7)}
            isOpen={accordionOpen[7]}
            onToggle={() => toggleAccordion(7)}
            activeContextCheck={activeDockContext === 'causes_triage'}
            onActivateContext={() => activateDockContext('causes_triage')}
          >
            <div className="space-y-5">
              {/* Distúrbios Espirituais */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#0F172A]">
                  {t.sintonia.block7.spiritualDisturbancesTitle}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Array.from(
                    new Set([...INTERFERENCE_OPTIONS, ...(sheet.spiritualPsycho?.spiritualDisturbances || [])])
                  ).map((opt) => {
                    const checked = (sheet.spiritualPsycho?.spiritualDisturbances || []).includes(opt);
                    return (
                      <label
                        key={opt}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer ${
                          checked
                            ? 'bg-[#FAF8F5] border-[#D97706] text-[#0F172A] font-medium'
                            : 'bg-white border-[#E2E8F0] text-[#45464D]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleListValue('spiritualDisturbances', opt)}
                          className="w-4 h-4 accent-[#0F172A]"
                        />
                        <span>{translateInterference(opt, language)}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customDisturbance}
                    onChange={(e) => setCustomDisturbance(e.target.value)}
                    placeholder={language === 'pt' ? 'Adicionar outro distúrbio espiritual...' : language === 'en' ? 'Add another spiritual disturbance...' : 'Agregar otro disturbio espiritual...'}
                    className="flex-1 px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customDisturbance.trim()) return;
                      toggleListValue('spiritualDisturbances', customDisturbance.trim());
                      setCustomDisturbance('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#0F172A] text-white rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.sintonia.block7.addBtn}</span>
                  </button>
                </div>
              </div>

              {/* Implantes & Comprometimentos Cármicos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#E2E8F0]">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#0F172A]">{t.sintonia.block7.implantsTitle}</p>
                  <div className="space-y-1.5">
                    {Array.from(
                      new Set([...IMPLANT_OPTIONS, ...(sheet.spiritualPsycho?.implantsDetected || [])])
                    ).map((imp) => {
                      const checked = (sheet.spiritualPsycho?.implantsDetected || []).includes(imp);
                      return (
                        <label
                          key={imp}
                          className="flex items-center gap-2 text-xs text-[#0F172A] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleListValue('implantsDetected', imp)}
                            className="w-3.5 h-3.5 accent-[#0F172A]"
                          />
                          <span>{translateImplant(imp, language)}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={customImplant}
                      onChange={(e) => setCustomImplant(e.target.value)}
                      placeholder={language === 'pt' ? 'Outro implante...' : language === 'en' ? 'Other implant...' : 'Otro implante...'}
                      className="flex-1 px-2.5 py-1 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!customImplant.trim()) return;
                        toggleListValue('implantsDetected', customImplant.trim());
                        setCustomImplant('');
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-[#0F172A] text-white rounded cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#0F172A]">{t.sintonia.block7.karmicTitle}</p>
                  <div className="space-y-1.5">
                    {Array.from(
                      new Set([...KARMIC_OPTIONS, ...(sheet.spiritualPsycho?.karmicCommitments || [])])
                    ).map((k) => {
                      const checked = (sheet.spiritualPsycho?.karmicCommitments || []).includes(k);
                      return (
                        <label
                          key={k}
                          className="flex items-center gap-2 text-xs text-[#0F172A] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleListValue('karmicCommitments', k)}
                            className="w-3.5 h-3.5 accent-[#0F172A]"
                          />
                          <span>{translateKarmic(k, language)}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={customKarmic}
                      onChange={(e) => setCustomKarmic(e.target.value)}
                      placeholder={language === 'pt' ? 'Outro registro cármico...' : language === 'en' ? 'Other karmic record...' : 'Otro registro kármico...'}
                      className="flex-1 px-2.5 py-1 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!customKarmic.trim()) return;
                        toggleListValue('karmicCommitments', customKarmic.trim());
                        setCustomKarmic('');
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-[#0F172A] text-white rounded cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Virtudes & Aspectos a Aprimorar */}
              <div className="space-y-4 pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                  {t.sintonia.block7.virtuesTitle}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Subgrupo A — Virtudes Ativas do Consultado */}
                  <div className="space-y-2 p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0]">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {t.sintonia.block7.activeVirtuesSubtitle}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(
                        new Set([...ACTIVE_VIRTUE_OPTIONS, ...(sheet.spiritualPsycho.activeVirtues || [])])
                      ).map((v) => {
                        const selected = (sheet.spiritualPsycho.activeVirtues || []).includes(v);
                        return (
                          <button
                            key={`active-virtue-${v}`}
                            type="button"
                            onClick={() => toggleListValue('activeVirtues', v)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                              selected
                                ? 'bg-[#16A34A] text-white border-[#16A34A]'
                                : 'bg-white text-[#45464D] border-[#E2E8F0]'
                            }`}
                          >
                            {translateVirtue(v, language)}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customActiveVirtue}
                        onChange={(e) => setCustomActiveVirtue(e.target.value)}
                        placeholder={language === 'pt' ? 'Outra virtude ativa do consultado...' : language === 'en' ? 'Other client active virtue...' : 'Otra virtud activa del consultante...'}
                        className="flex-1 px-2.5 py-1 text-xs bg-white border border-[#CBD5E1] rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!customActiveVirtue.trim()) return;
                          toggleListValue('activeVirtues', customActiveVirtue.trim());
                          setCustomActiveVirtue('');
                        }}
                        className="px-2.5 py-1 text-xs font-semibold bg-[#0F172A] text-white rounded cursor-pointer"
                      >
                        {t.sintonia.block7.addBtn}
                      </button>
                    </div>
                  </div>

                  {/* Subgrupo B — Virtudes & Aspectos a Aprimorar */}
                  <div className="space-y-2 p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0]">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {t.sintonia.block7.anchorVirtuesSubtitle}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(
                        new Set([...ANCHOR_VIRTUE_OPTIONS, ...(sheet.spiritualPsycho.virtuesToAnchor || [])])
                      ).map((v) => {
                        const selected = (sheet.spiritualPsycho.virtuesToAnchor || []).includes(v);
                        return (
                          <button
                            key={`anchor-virtue-${v}`}
                            type="button"
                            onClick={() => toggleListValue('virtuesToAnchor', v)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                              selected
                                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                : 'bg-white text-[#45464D] border-[#E2E8F0]'
                            }`}
                          >
                            {translateVirtue(v, language)}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customAnchorVirtue}
                        onChange={(e) => setCustomAnchorVirtue(e.target.value)}
                        placeholder={language === 'pt' ? 'Outra virtude ou aspecto a aprimorar...' : language === 'en' ? 'Other virtue or aspect to improve...' : 'Otra virtud o aspecto a mejorar...'}
                        className="flex-1 px-2.5 py-1 text-xs bg-white border border-[#CBD5E1] rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!customAnchorVirtue.trim()) return;
                          toggleListValue('virtuesToAnchor', customAnchorVirtue.trim());
                          setCustomAnchorVirtue('');
                        }}
                        className="px-2.5 py-1 text-xs font-semibold bg-[#0F172A] text-white rounded cursor-pointer"
                      >
                        {t.sintonia.block7.addBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </AccordionSection>
        )}

        {/* Bloco 8: 15 Sistemas Orgânicos e 38 Órgãos / Glândulas (ANSAE) */}
        {isDomainVisible('Órgãos') && (
          <AccordionSection
            number={8}
            subtitle={t.sintonia.block8Sub}
            title={t.sintonia.block8Title}
            badgeText={getSectionBadge(8)}
            isOpen={accordionOpen[8]}
            onToggle={() => toggleAccordion(8)}
            activeContextCheck={activeDockContext === 'ansae_organs'}
            onActivateContext={() => activateDockContext('ansae_organs')}
            helpTopicId="ansae-sistemica"
          >
            <div className="space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="flex items-center gap-2.5">
                  <Activity className="w-5 h-5 text-[#B45309]" />
                  <div>
                    <p className="text-xs text-[#64748B]">
                      {t.sintonia.block8.instructionNote}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleFillHealthyDefaults}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#166534] bg-[#DCFCE7] border border-[#16A34A]/40 rounded-lg hover:bg-[#BBF7D0] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.sintonia.block8.fillHealthyDefaults}
                  </button>
                  <span
                    className={`font-mono tabular-nums text-xs font-semibold ${
                      affectedSystemsCount >= 3 || previewProtocol.riskTriggered
                        ? 'text-[#BA1A1A]'
                        : 'text-[#0F172A]'
                    }`}
                  >
                    {t.sintonia.block8.organsSystemsAttention.replace('{organsCount}', String(imbalancedOrgansCount)).replace('{systemsCount}', String(affectedSystemsCount))}
                  </span>
                </div>
              </div>

              {/* Legenda Faixas de Bovis */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-semibold text-[#64748B]">{t.sintonia.block8.bovisIndicatorLabel}</span>
                <span className="px-2 py-0.5 rounded border bg-[#BA1A1A]/10 text-[#93000A] border-[#BA1A1A]/40 font-medium">
                  {t.sintonia.block8.criticalAlert}
                </span>
                <span className="px-2 py-0.5 rounded border bg-[#FEF3C7] text-[#92400E] border-[#D97706]/50 font-medium">
                  {t.sintonia.block8.minThreshold}
                </span>
                <span className="px-2 py-0.5 rounded border bg-[#DCFCE7] text-[#166534] border-[#16A34A]/40 font-medium">
                  {t.sintonia.block8.balance}
                </span>
              </div>

              {/* Filter by System Sigla */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSystemTab('ALL')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    activeSystemTab === 'ALL'
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-[#FAF8F5] text-[#45464D] border-[#E2E8F0]'
                  }`}
                >
                  {t.sintonia.block8.systemsTabAll}
                </button>
                {SYSTEM_CODES_ORDER.map((code) => {
                  const countInSys = sheet.organs.filter(
                    (o) =>
                      o.systemCode === code &&
                      (o.isImbalanced ||
                        (typeof o.healthEnergyAngstroms === 'number' && o.healthEnergyAngstroms < 6500))
                  ).length;
                  const sysEntry = allSystems.find((s) => s.systemCode === code);
                  const sysAlert =
                    Boolean(sysEntry?.isImbalanced) ||
                    (typeof sysEntry?.healthEnergyAngstroms === 'number' &&
                      sysEntry.healthEnergyAngstroms < 6500);
                  const active = activeSystemTab === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setActiveSystemTab(code)}
                      title={t.systemsMap[code] || ANSAE_SYSTEMS_META[code]}
                      className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border cursor-pointer ${
                        active
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : countInSys > 0 || sysAlert
                          ? 'bg-[#BA1A1A]/8 text-[#BA1A1A] border-[#BA1A1A]/40'
                          : 'bg-white text-[#45464D] border-[#E2E8F0] hover:border-[#D97706]'
                      }`}
                    >
                      {code}
                      {countInSys > 0 ? ` (${countInSys})` : ''}
                    </button>
                  );
                })}
              </div>

              {/* 15 Sistemas Orgânicos (Aferição Sistêmica) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                    {t.sintonia.block8.blockASystems}
                  </h3>
                  <span className="text-[11px] text-[#64748B]">
                    {t.sintonia.block8.blockASub}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {filteredSystems.map((sys) => {
                    const band = getEnergyBandMeta(sys.healthEnergyAngstroms);
                    const isAlert =
                      sys.isImbalanced ||
                      (typeof sys.healthEnergyAngstroms === 'number' &&
                        sys.healthEnergyAngstroms < 6500);

                    return (
                      <div
                        key={sys.systemCode}
                        className={`p-3.5 rounded-xl border transition-colors space-y-2.5 ${
                          band.cardBorderClass
                            ? band.cardBorderClass
                            : sys.isImbalanced
                            ? 'bg-[#BA1A1A]/5 border-[#BA1A1A]/40'
                            : 'bg-[#FAF8F5] border-[#E2E8F0]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sys.isImbalanced}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    systems: (prev.systems || []).map((s) =>
                                      s.systemCode === sys.systemCode
                                        ? {
                                            ...s,
                                            isImbalanced: checked,
                                            imbalancePercent:
                                              checked && s.imbalancePercent === 0
                                                ? 35
                                                : checked
                                                ? s.imbalancePercent
                                                : 0,
                                            durationValue:
                                              checked && s.durationValue === 0
                                                ? 7
                                                : checked
                                                ? s.durationValue
                                                : 0,
                                          }
                                        : s
                                    ),
                                  }),
                                  true,
                                  false
                                );
                              }}
                              className="w-4 h-4 mt-0.5 accent-[#0F172A] cursor-pointer"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs font-bold text-[#0F172A]">
                                  [{sys.systemCode}] {sys.systemName}
                                </p>
                                {isHighlightedByAnamnesis([sys.systemName, sys.systemCode]) && (
                                  <span className="px-1.5 py-0.5 text-[10px] font-medium bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40 rounded inline-flex items-center gap-1">
                                    {t.sintonia.block8.signaledAnamnesis}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded border ${band.badgeClass}`}
                                >
                                  {band.label}
                                </span>
                                {typeof sys.healthEnergyAngstroms === 'number' && (
                                  <span className="text-[10px] font-mono text-[#45464D]">
                                    {formatAngstromsBR(sys.healthEnergyAngstroms)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </label>
                          {isAlert ? (
                            <AlertTriangle className="w-4 h-4 text-[#BA1A1A] shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-[#94A3B8] shrink-0" />
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[#E2E8F0]/80">
                          <div>
                            <label className="block text-[10px] text-[#64748B] mb-0.5">
                              {t.sintonia.block8.imbalancePercentHeader}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={sys.imbalancePercent}
                              onChange={(e) => {
                                const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    systems: (prev.systems || []).map((s) =>
                                      s.systemCode === sys.systemCode
                                        ? {
                                            ...s,
                                            imbalancePercent: val,
                                            isImbalanced: val > 0 ? true : s.isImbalanced,
                                          }
                                        : s
                                    ),
                                  }),
                                  true,
                                  false
                                );
                              }}
                              className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#CBD5E1] rounded"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-semibold text-[#0F172A] mb-0.5">
                              {t.sintonia.block8.energyHeader}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={18000}
                              step={500}
                              placeholder={sys.isImbalanced ? '6500' : '9500'}
                              value={sys.healthEnergyAngstroms ?? ''}
                              onChange={(e) => {
                                const raw = e.target.value;
                                const parsed =
                                  raw === ''
                                    ? undefined
                                    : Math.max(0, Math.min(18000, Number(raw)));
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    systems: (prev.systems || []).map((s) =>
                                      s.systemCode === sys.systemCode
                                        ? {
                                            ...s,
                                            healthEnergyAngstroms: Number.isNaN(parsed)
                                              ? undefined
                                              : parsed,
                                          }
                                        : s
                                    ),
                                  }),
                                  true,
                                  false
                                );
                              }}
                              className={`w-full px-2 py-1 text-xs font-mono border rounded ${band.inputClass}`}
                            />
                          </div>
                        </div>

                        {sys.isImbalanced ? (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] text-[#64748B] mb-0.5">{t.sintonia.block8.timeLabel}</label>
                              <input
                                type="number"
                                min={0}
                                max={365}
                                value={sys.durationValue}
                                onChange={(e) => {
                                  const val = Math.max(0, Number(e.target.value) || 0);
                                  updateSheetAndSync(
                                    (prev) => ({
                                      ...prev,
                                      systems: (prev.systems || []).map((s) =>
                                        s.systemCode === sys.systemCode
                                          ? { ...s, durationValue: val }
                                          : s
                                      ),
                                    }),
                                    true,
                                    false
                                  );
                                }}
                                className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#CBD5E1] rounded"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#64748B] mb-0.5">{t.sintonia.block8.unitLabel}</label>
                              <select
                                value={sys.durationUnit}
                                onChange={(e) => {
                                  const unit = e.target.value as 'h' | 'd' | 'm';
                                  updateSheetAndSync(
                                    (prev) => ({
                                      ...prev,
                                      systems: (prev.systems || []).map((s) =>
                                        s.systemCode === sys.systemCode
                                          ? { ...s, durationUnit: unit }
                                          : s
                                      ),
                                    }),
                                    true,
                                    false
                                  );
                                }}
                                className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#CBD5E1] rounded"
                              >
                                <option value="h">{t.sintonia.block8.hoursUnit}</option>
                                <option value="d">{t.sintonia.block8.daysUnit}</option>
                                <option value="m">{t.sintonia.block8.monthsUnit}</option>
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    systems: (prev.systems || []).map((s) =>
                                      s.systemCode === sys.systemCode
                                        ? { ...s, healthEnergyAngstroms: 9500 }
                                        : s
                                    ),
                                  }),
                                  true,
                                  false
                                )
                              }
                              className="text-[10px] font-semibold text-[#166534] hover:underline cursor-pointer"
                            >
                              {t.sintonia.block8.fillHealthyDefaults}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 38 Órgãos e Glândulas Grid */}
              <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                    {t.sintonia.block8.blockBOrgans}
                  </h3>
                  <span className="text-[11px] text-[#64748B]">
                    {t.sintonia.block8.blockBSub}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {filteredOrgans.map((organ) => {
                    const isCastratedNa = Boolean(
                      organ.isNa ||
                      organ.organName.includes('N/A') ||
                      organ.organName.includes('Castrad')
                    );

                    const band = isCastratedNa
                      ? {
                          cardBorderClass: 'bg-[#FAF8F5] border-[#E2E8F0] text-[#64748B]',
                          badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
                          label: language === 'pt' ? 'Não aferido' : language === 'en' ? 'Not assessed' : 'No tasado',
                          inputClass: 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed',
                        }
                      : getEnergyBandMeta(organ.healthEnergyAngstroms);

                    const isAlert =
                      !isCastratedNa &&
                      (organ.isImbalanced ||
                        (typeof organ.healthEnergyAngstroms === 'number' &&
                          organ.healthEnergyAngstroms < 6500));

                    return (
                      <div
                        key={organ.id}
                        className={`p-3.5 rounded-xl border transition-colors space-y-2.5 ${
                          isCastratedNa
                            ? 'bg-[#FAF8F5] border-[#E2E8F0]'
                            : band.cardBorderClass
                            ? band.cardBorderClass
                            : organ.isImbalanced
                            ? 'bg-[#BA1A1A]/5 border-[#BA1A1A]/40'
                            : 'bg-[#FAF8F5] border-[#E2E8F0]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className={`flex items-start gap-2.5 ${isCastratedNa ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}>
                            <input
                              type="checkbox"
                              disabled={isCastratedNa}
                              checked={isCastratedNa ? false : organ.isImbalanced}
                              onChange={(e) => {
                                if (isCastratedNa) return;
                                const checked = e.target.checked;
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    organs: prev.organs.map((o) =>
                                      o.id === organ.id
                                        ? {
                                            ...o,
                                            isImbalanced: checked,
                                            imbalancePercent:
                                              checked && o.imbalancePercent === 0
                                                ? 35
                                                : checked
                                                ? o.imbalancePercent
                                                : 0,
                                            durationValue:
                                              checked && o.durationValue === 0
                                                ? 7
                                                : checked
                                                ? o.durationValue
                                                : 0,
                                          }
                                        : o
                                    ),
                                  }),
                                  true,
                                  false
                                );
                              }}
                              className="w-4 h-4 mt-0.5 accent-[#0F172A] cursor-pointer"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs font-bold text-[#0F172A]">{translateOrgan(organ.organName, language)}</p>
                                {isHighlightedByAnamnesis([organ.organName, organ.systemName, organ.systemCode]) && (
                                  <span className="px-1.5 py-0.5 text-[10px] font-medium bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40 rounded inline-flex items-center gap-1">
                                    {t.sintonia.block8.signaledAnamnesis}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-mono text-[#64748B]">
                                {organ.systemCode} · {t.systemsMap[organ.systemCode] || organ.systemName}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded border ${band.badgeClass}`}
                                >
                                  {isCastratedNa ? (language === 'pt' ? 'Não aferido' : language === 'en' ? 'Not assessed' : 'No tasado') : band.label}
                                </span>
                                {!isCastratedNa && typeof organ.healthEnergyAngstroms === 'number' && (
                                  <span className="text-[10px] font-mono text-[#45464D]">
                                    {formatAngstromsBR(organ.healthEnergyAngstroms)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </label>
                          {!isCastratedNa && (isAlert ? (
                            <AlertTriangle className="w-4 h-4 text-[#BA1A1A] shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-[#94A3B8] shrink-0" />
                          ))}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[#E2E8F0]/80">
                          <div>
                            <label className="block text-[10px] text-[#64748B] mb-0.5">
                              {t.sintonia.block8.imbalancePercentHeader}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              disabled={isCastratedNa}
                              value={isCastratedNa ? '' : organ.imbalancePercent}
                              onChange={(e) => {
                                if (isCastratedNa) return;
                                const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    organs: prev.organs.map((o) =>
                                      o.id === organ.id
                                        ? {
                                            ...o,
                                            imbalancePercent: val,
                                            isImbalanced: val > 0 ? true : o.isImbalanced,
                                          }
                                        : o
                                    ),
                                  }),
                                  true,
                                  false
                                );
                              }}
                              className={`w-full px-2 py-1 text-xs font-mono border rounded ${isCastratedNa ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' : 'bg-white border-[#CBD5E1]'}`}
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-semibold text-[#0F172A] mb-0.5">
                              {t.sintonia.block8.energyHeader}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={18000}
                              step={500}
                              disabled={isCastratedNa}
                              placeholder={isCastratedNa ? 'N/A' : (organ.isImbalanced ? '6500' : '9500')}
                              value={isCastratedNa ? '' : (organ.healthEnergyAngstroms ?? '')}
                              onChange={(e) => {
                                if (isCastratedNa) return;
                                const raw = e.target.value;
                                const parsed =
                                  raw === ''
                                    ? undefined
                                    : Math.max(0, Math.min(18000, Number(raw)));
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    organs: prev.organs.map((o) =>
                                      o.id === organ.id
                                        ? {
                                            ...o,
                                            healthEnergyAngstroms: Number.isNaN(parsed)
                                              ? undefined
                                              : parsed,
                                          }
                                        : o
                                    ),
                                  }),
                                  true,
                                  false
                                );
                              }}
                              className={`w-full px-2 py-1 text-xs font-mono border rounded ${band.inputClass}`}
                            />
                          </div>
                        </div>

                        {isCastratedNa ? (
                          <div className="flex justify-end pt-1">
                            <span className="text-[10px] font-semibold text-slate-400 italic">
                              {language === 'pt' ? 'Órgão ausente / castrado (N/A)' : language === 'en' ? 'Absent / castrated organ (N/A)' : 'Órgano ausente / castrado (N/A)'}
                            </span>
                          </div>
                        ) : organ.isImbalanced ? (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] text-[#64748B] mb-0.5">{t.sintonia.block8.timeLabel}</label>
                              <input
                                type="number"
                                min={0}
                                max={365}
                                value={organ.durationValue}
                                onChange={(e) => {
                                  const val = Math.max(0, Number(e.target.value) || 0);
                                  updateSheetAndSync(
                                    (prev) => ({
                                      ...prev,
                                      organs: prev.organs.map((o) =>
                                        o.id === organ.id ? { ...o, durationValue: val } : o
                                      ),
                                    }),
                                    true,
                                    false
                                  );
                                }}
                                className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#CBD5E1] rounded"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#64748B] mb-0.5">{t.sintonia.block8.unitLabel}</label>
                              <select
                                value={organ.durationUnit}
                                onChange={(e) => {
                                  const unit = e.target.value as 'h' | 'd' | 'm';
                                  updateSheetAndSync(
                                    (prev) => ({
                                      ...prev,
                                      organs: prev.organs.map((o) =>
                                        o.id === organ.id ? { ...o, durationUnit: unit } : o
                                      ),
                                    }),
                                    true,
                                    false
                                  );
                                }}
                                className="w-full px-2 py-1 text-xs font-mono bg-white border border-[#CBD5E1] rounded"
                              >
                                <option value="h">{t.sintonia.block8.hoursUnit}</option>
                                <option value="d">{t.sintonia.block8.daysUnit}</option>
                                <option value="m">{t.sintonia.block8.monthsUnit}</option>
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                updateSheetAndSync(
                                  (prev) => ({
                                    ...prev,
                                    organs: prev.organs.map((o) =>
                                      o.id === organ.id ? { ...o, healthEnergyAngstroms: 9500 } : o
                                    ),
                                  }),
                                  true,
                                  false
                                )
                              }
                              className="text-[10px] font-semibold text-[#166534] hover:underline cursor-pointer"
                            >
                              {t.sintonia.block8.fillHealthyDefaults}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </AccordionSection>
        )}
      </div>

      {/* Escala Subjetiva de Percepção do Consulente (0 a 10) */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-start gap-2.5">
            <HeartHandshake className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif text-lg font-bold text-[#0F172A]">
                {t.sintonia.wellbeingTitle}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {t.sintonia.wellbeingDesc}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center p-1 bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg shrink-0">
            {[
              { id: 'antes' as const, label: t.sintonia.beforeCycleBtn },
              { id: 'pos' as const, label: t.sintonia.postCycleBtn },
            ].map((m) => {
              const currentMoment = sheet.spiritualPsycho.clientPerceptionMoment || 'antes';
              const active = currentMoment === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    updateSheetAndSync((prev) => ({
                      ...prev,
                      spiritualPsycho: {
                        ...prev.spiritualPsycho,
                        clientPerceptionMoment: m.id,
                      },
                    }))
                  }
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B]">{t.sintonia.scaleDesc}</span>
            <span className="font-mono tabular-nums font-bold text-[#0F172A]">
              {typeof sheet.spiritualPsycho.clientPerceptionScore === 'number'
                ? `Nota: ${sheet.spiritualPsycho.clientPerceptionScore} / 10`
                : t.sintonia.notAssessedStatus}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Nota de percepção de bem-estar de 0 a 10"
            className="grid grid-cols-6 sm:grid-cols-11 gap-1.5"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
              const selected = sheet.spiritualPsycho.clientPerceptionScore === score;
              const selectedStyle =
                score <= 3
                  ? 'bg-[#BA1A1A] text-white border-[#93000A]'
                  : score <= 6
                  ? 'bg-[#D97706] text-white border-[#B45309]'
                  : 'bg-[#16A34A] text-white border-[#15803D]';
              return (
                <button
                  key={score}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    updateSheetAndSync((prev) => ({
                      ...prev,
                      spiritualPsycho: {
                        ...prev.spiritualPsycho,
                        clientPerceptionScore: score,
                        clientPerceptionMoment:
                          prev.spiritualPsycho.clientPerceptionMoment || 'antes',
                      },
                    }))
                  }
                  className={`py-2 rounded-lg border font-mono tabular-nums text-xs font-bold transition-colors cursor-pointer ${
                    selected
                      ? selectedStyle
                      : 'bg-[#FAF8F5] text-[#0F172A] border-[#CBD5E1] hover:border-[#B45309]'
                  }`}
                >
                  {score}
                </button>
              );
            })}
          </div>

          <div className="pt-1">
            <label
              htmlFor="clientPerceptionNoteInput"
              className="block text-[11px] font-semibold text-[#45464D] mb-1"
            >
              {language === 'pt' ? 'Breve relato subjetivo do consulente (opcional)' : language === 'en' ? 'Brief subjective client report (optional)' : 'Breve reporte subjetivo del consulente (opcional)'}
            </label>
            <input
              id="clientPerceptionNoteInput"
              type="text"
              value={sheet.spiritualPsycho.clientPerceptionNote || ''}
              onChange={(e) =>
                updateSheetAndSync((prev) => ({
                  ...prev,
                  spiritualPsycho: {
                    ...prev.spiritualPsycho,
                    clientPerceptionNote: e.target.value,
                  },
                }))
              }
              placeholder={language === 'pt' ? 'Ex.: Dormiu melhor após a desimpregnação, redução da pressão no peito, mais disposição...' : language === 'en' ? 'Ex.: Slept better after clearing, chest pressure reduction, more energy...' : 'Ej.: Durmió mejor tras la desimpregnación, reducción de la presión en el pecho, más energía...'}
              className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
            />
          </div>
        </div>
      </section>

      {/* Botão de Avanço Inferior */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => {
            if (dockSelectedSectorIndices.length > 0 && activeDockBiometer) {
              const ov = biometerOverrides[activeDockBiometer.id];
              const items = ov?.items && ov.items.length > 0 ? ov.items : activeDockBiometer.items;
              const names = dockSelectedSectorIndices.map((i) => items[i]).filter(Boolean);
              let combined = names.join(', ');
              if (dockCustomComplement.trim()) {
                combined = combined ? `${combined} | Obs: ${dockCustomComplement.trim()}` : dockCustomComplement.trim();
              }
              if (combined) {
                handleRecordBiometerReading(activeDockBiometer, combined);
                setDockSelectedSectorIndices([]);
                setDockCustomComplement('');
              }
            }
            onProcessProtocol();
          }}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl shadow-md transition-all cursor-pointer border border-white/10"
        >
          <span>{t.sintonia.saveAndAdvanceBtn}</span>
        </button>
      </div>

      {/* Dock Contextual Fixo de Biômetro Integrado */}
      {!isBiometersOpen && activeDockBiometer && (
        isExpanded ? (
          isLandscapeMobile ? (
            /* Modo Paisagem / Horizontal Smartphone Fullscreen (ocultando barras extras) */
            <div
              onDoubleClick={() => toggleExpandedSafe(false)}
              onTouchEnd={(e) => handlePranchaTouchEnd(e, false)}
              className="fixed inset-0 w-screen h-[100dvh] z-50 bg-slate-950/95 flex items-center justify-center p-2 overflow-hidden select-none cursor-zoom-out"
              role="region"
              aria-label="Biômetro Contextual em Tela Cheia Horizontal"
              title="Dê 2 toques rápidos para retornar ao dock inferior"
            >
              {activeDockResolvedImgUrl && !dockImgError ? (
                <img
                  key={`ls-img-${activeDockBiometer.id}`}
                  src={activeDockResolvedImgUrl}
                  alt={activeDockBiometer.name}
                  onError={() => {
                    if (!dockImgFallbackTried) {
                      setDockImgFallbackTried(true);
                    } else {
                      setDockImgError(true);
                    }
                  }}
                  className="max-w-[96vw] max-h-[88dvh] w-auto h-auto object-contain mx-auto block select-none pointer-events-none bg-[#FAF8F5] rounded-lg shadow-2xl"
                />
              ) : (
                <div className="text-center space-y-2 p-6 text-white">
                  <Compass className="w-8 h-8 text-[#F59E0B] mx-auto" />
                  <p className="text-xs font-medium">
                    {activeDockBiometer.name} ({activeDockBiometer.items.length} setores disponíveis)
                  </p>
                </div>
              )}

              {/* Indicador discreto de Testemunho & Botão de retorno sem bloquear a prancha */}
              <div className="absolute top-2 right-2 z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpandedSafe(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#0F172A]/85 hover:bg-[#D97706] text-white border border-white/20 rounded-md shadow cursor-pointer"
                >
                  <Minimize2 className="w-3 h-3" />
                  Voltar
                </button>
              </div>
              <div className="absolute bottom-1.5 inset-x-3 flex items-center justify-between gap-2 text-[10px] text-slate-200 pointer-events-none">
                <span className="px-2 py-0.5 rounded bg-[#0F172A]/80 border border-white/10 truncate">
                  <strong className="text-[#F59E0B]">Testemunho:</strong> {witnessNameDisplay}
                  {witnessBirthDisplay ? ` (${witnessBirthDisplay})` : ''}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#0F172A]/80 border border-white/10 shrink-0">
                  2× toque para voltar
                </span>
              </div>
            </div>
          ) : (
            /* Modo Ampliado Contido (Duplo Toque ou Botão Expandir) */
            <div
              className="fixed inset-0 w-screen h-[100dvh] z-50 bg-slate-950/95 flex flex-col items-center justify-center p-2 overflow-hidden"
              role="region"
              aria-label="Biômetro Contextual Ampliado"
            >
              {/* Barra Superior Compacta */}
              <div className="w-full max-w-6xl px-2 py-1.5 bg-[#0F172A]/90 text-white rounded-lg border border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#D97706]/25 text-[#F59E0B] border border-[#D97706]/50 rounded shrink-0">
                    {activeContextConfig.shortLabel}
                  </span>
                  <h3 className="font-serif text-xs sm:text-sm font-bold text-white truncate">
                    {String(activeDockBiometer.number).padStart(2, '0')}. {activeDockBiometer.name}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="hidden md:flex items-center gap-1">
                    {shortcutBiometers.map(({ label, bio }) => {
                      const active = bio.id === activeDockBiometer.id;
                      return (
                        <button
                          key={`fs-sc-${bio.id}`}
                          type="button"
                          onClick={() => setSelectedDockBiometerId(bio.id)}
                          className={`px-2 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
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

                  <select
                    aria-label="Selecionar biômetro no modo ampliado"
                    value={activeDockBiometer.id}
                    onChange={(e) => setSelectedDockBiometerId(e.target.value)}
                    className="max-w-[170px] sm:max-w-[210px] px-2 py-1 text-[11px] bg-[#1E293B] text-white border border-white/20 rounded-md focus:outline-none focus:border-[#F59E0B]"
                  >
                    {petsBiometers.length > 0 && (
                      <optgroup label="Saúde Animal / PETS">
                        {petsBiometers.map((b) => (
                          <option key={`fs-pet-${b.id}`} value={b.id}>
                            {String(b.number).padStart(2, '0')}. {b.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label={petsBiometers.length > 0 ? 'Demais Biômetros' : 'Catálogo Geral'}>
                      {nonPetsBiometers.map((b) => (
                        <option key={`fs-opt-${b.id}`} value={b.id}>
                          {String(b.number).padStart(2, '0')}. {b.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      activateDockContext(
                        activeDockContext === 'pets_animal' ? 'causes_triage' : 'pets_animal'
                      )
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      activeDockContext === 'pets_animal'
                        ? 'bg-[#D97706] text-white border-[#F59E0B]'
                        : 'bg-white/10 text-[#F59E0B] border-[#D97706]/40 hover:bg-white/20'
                    }`}
                  >
                    <PawPrint className="w-3 h-3" />
                    PETS
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleExpandedSafe(false)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#D97706] text-white rounded-md hover:bg-[#B45309] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    Voltar ao Dock
                  </button>
                </div>
              </div>

              {/* Prancha Ampliada Centralizada e Contida (Sem transform: scale) */}
              <div
                onDoubleClick={() => toggleExpandedSafe(false)}
                onTouchEnd={(e) => handlePranchaTouchEnd(e, false)}
                className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden select-none cursor-zoom-out"
                title="Dê 2 toques rápidos ou duplo clique para retornar ao dock inferior"
              >
                {activeDockResolvedImgUrl && !dockImgError ? (
                  <img
                    key={`fs-img-${activeDockBiometer.id}`}
                    src={activeDockResolvedImgUrl}
                    alt={activeDockBiometer.name}
                    onError={() => {
                      if (!dockImgFallbackTried) {
                        setDockImgFallbackTried(true);
                      } else {
                        setDockImgError(true);
                      }
                    }}
                    className="w-full h-full max-w-[98vw] max-h-[86dvh] object-contain mx-auto block select-none pointer-events-none bg-[#FAF8F5] rounded-lg shadow-2xl"
                  />
                ) : (
                  <div className="text-center space-y-2 p-6 text-white">
                    <Compass className="w-8 h-8 text-[#F59E0B] mx-auto" />
                    <p className="text-xs font-medium">
                      {activeDockBiometer.name} ({activeDockBiometer.items.length} setores disponíveis)
                    </p>
                  </div>
                )}
              </div>

              {/* Barra Inferior de Testemunho Quântico Ativo */}
              <div className="w-full max-w-6xl px-3 py-1.5 mt-1.5 bg-[#0F172A]/90 text-white rounded-lg border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[#F59E0B] shrink-0">
                    Testemunho Quântico Ativo:
                  </span>
                  <span className="font-serif font-bold text-white truncate">{witnessNameDisplay}</span>
                  {witnessBirthDisplay && (
                    <span className="font-mono text-[10px] text-[#CBD5E1] shrink-0">
                      ({witnessBirthDisplay})
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#CBD5E1] shrink-0">
                  Toque 2× na prancha para retornar
                </span>
              </div>
            </div>
          )
        ) : (
          <section className={`fixed bottom-0 left-0 right-0 z-50 border-t-2 border-[#D97706] shadow-[0_-12px_36px_rgba(15,23,42,0.3)] transition-all duration-300 ${!isDockMinimized ? 'max-h-[72vh] overflow-y-auto bg-white text-[#0F172A]' : 'bg-[#0F172A] text-white'}`}>
            {isDockMinimized ? (
              <div className="px-4 py-2.5 max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Compass className="w-5 h-5 text-[#F59E0B] shrink-0 animate-pulse" />
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-[#F59E0B]">
                      Dock de Biômetros Interativo · Sintonia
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
                  aria-label="Seção contextual da Sintonia"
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
                {/* Quick shortcuts for related biometers in current section */}
                <div className="hidden lg:flex items-center gap-1">
                  {shortcutBiometers.map(({ label, bio }) => {
                    const active = bio.id === activeDockBiometer.id;
                    return (
                      <button
                        key={`dock-sc-${bio.id}`}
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

                {/* Quick PETS filter toggle in Contextual Dock */}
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

                {/* Quick selector across all catalog biometers (with PETS grouped) */}
                <select
                  aria-label="Trocar biômetro no dock contextual"
                  value={activeDockBiometer.id}
                  onChange={(e) => setSelectedDockBiometerId(e.target.value)}
                  className="max-w-[140px] sm:max-w-[205px] px-2 py-1 text-[11px] bg-[#1E293B] text-white border border-white/20 rounded focus:outline-none focus:border-[#F59E0B] cursor-pointer"
                >
                  {petsBiometers.length > 0 && (
                    <optgroup label="Saúde Animal / PETS">
                      {petsBiometers.map((b) => (
                        <option key={`dock-pet-${b.id}`} value={b.id}>
                          {String(b.number).padStart(2, '0')}. {b.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label={petsBiometers.length > 0 ? 'Demais Biômetros' : 'Catálogo Geral'}>
                    {nonPetsBiometers.map((b) => (
                      <option key={`dock-opt-${b.id}`} value={b.id}>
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
                  aria-label="Expandir biômetro na tela"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#D97706] hover:bg-[#B45309] text-white rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Expandir</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDockMinimized(true)}
                  title="Minimizar dock do biômetro"
                  aria-label="Minimizar dock do biômetro"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-[#CBD5E1] hover:text-white rounded border border-white/15 cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Minimizar</span>
                </button>
              </div>
            </div>

            {/* Collapsible Dock Sectors Selection Drawer */}
            {isDockSectorsDrawerOpen && (
              <div className="bg-[#FAF8F5] border-b border-[#E2E8F0] p-3 sm:p-4 space-y-3 shrink-0 shadow-inner">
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

                {/* Quick Search */}
                <div>
                  <input
                    type="text"
                    value={dockSectorSearchQuery}
                    onChange={(e) => setDockSectorSearchQuery(e.target.value)}
                    placeholder="Filtrar setores..."
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                  />
                </div>

                {/* Pill Buttons Grid */}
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
                          key={`dock-sec-${idx}-${item}`}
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

                {/* Custom Complement Input */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={dockCustomComplement}
                    onChange={(e) => setDockCustomComplement(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const ov = biometerOverrides[activeDockBiometer.id];
                        const items = ov?.items && ov.items.length > 0 ? ov.items : activeDockBiometer.items;
                        const names = dockSelectedSectorIndices.map((i) => items[i]).filter(Boolean);
                        let combined = names.join(', ');
                        if (dockCustomComplement.trim()) {
                          combined = combined ? `${combined} | Obs: ${dockCustomComplement.trim()}` : dockCustomComplement.trim();
                        }
                        if (!combined) return;
                        handleRecordBiometerReading(activeDockBiometer, combined);
                        setDockRecordedNotice(`✓ Registrado: "${combined}"`);
                        setDockSelectedSectorIndices([]);
                        setDockCustomComplement('');
                        setIsDockSectorsDrawerOpen(false);
                        setTimeout(() => setDockRecordedNotice(null), 3500);
                      }
                    }}
                    placeholder="Outro achado nesta prancha..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg"
                  />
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
                      setDockRecordedNotice(`✓ Registrado: "${combined}"`);
                      setDockSelectedSectorIndices([]);
                      setDockCustomComplement('');
                      setIsDockSectorsDrawerOpen(false);
                      setTimeout(() => setDockRecordedNotice(null), 3500);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#0F172A] text-white rounded-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Summary & Confirmation Button */}
                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                  <div>
                    <p className="text-[10px] text-[#64748B]">Itens selecionados:</p>
                    <p className="text-xs font-bold text-[#0F172A] max-w-[240px] sm:max-w-md truncate">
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
                      setDockRecordedNotice(`✓ Registrado com sucesso: "${combined}"`);
                      setDockSelectedSectorIndices([]);
                      setDockCustomComplement('');
                      setIsDockSectorsDrawerOpen(false);
                      setTimeout(() => setDockRecordedNotice(null), 3500);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Check className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {t.sintonia.registerReadingInRecord || '✅ Registrar Leitura no Prontuário'} ({dockSelectedSectorIndices.length})
                  </button>
                </div>
              </div>
            )}

            {dockRecordedNotice && (
              <div className="px-3 py-1 bg-[#FEF3C7] border-b border-[#F59E0B]/40 text-[#B45309] text-xs font-semibold text-center shrink-0">
                {dockRecordedNotice}
              </div>
            )}

            {/* Mobile/Tablet Horizontal Related Shortcuts Strip */}
            {shortcutBiometers.length > 1 && (
              <div className="lg:hidden px-3 py-1 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center gap-1.5 overflow-x-auto shrink-0">
                <span className="text-[10px] font-semibold text-[#64748B] shrink-0">Atalhos:</span>
                {shortcutBiometers.map(({ label, bio }) => {
                  const active = bio.id === activeDockBiometer.id;
                  return (
                    <button
                      key={`dock-m-sc-${bio.id}`}
                      type="button"
                      onClick={() => setSelectedDockBiometerId(bio.id)}
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#45464D] border-[#CBD5E1]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Half-Scan Mode Controls & Prancha Display */}
            {activeDockResolvedImgUrl && !dockImgError && (
              <div className="px-3 py-2 bg-[#FAF8F5] border-b border-[#E2E8F0] space-y-2.5 shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  {/* View Mode Pills */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div
                      role="group"
                      aria-label="Modo de visualização da prancha no dock"
                      className="inline-flex items-center bg-white border border-[#CBD5E1] rounded-lg p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setDockViewMode('full')}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          dockViewMode === 'full'
                            ? 'bg-[#0F172A] text-white'
                            : 'text-[#64748B] hover:text-[#0F172A]'
                        }`}
                      >
                        {t.sintonia.fullMode}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDockViewMode('half-1')}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          dockViewMode === 'half-1'
                            ? 'bg-[#B45309] text-white'
                            : 'text-[#64748B] hover:text-[#0F172A]'
                        }`}
                      >
                        {t.sintonia.half1Mode}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDockViewMode('half-2')}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          dockViewMode === 'half-2'
                            ? 'bg-[#B45309] text-white'
                            : 'text-[#64748B] hover:text-[#0F172A]'
                        }`}
                      >
                        {t.sintonia.half2Mode}
                      </button>
                    </div>

                    {dockIsCircularImage && dockViewMode === 'full' && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-semibold text-[#92400E]">
                        Circular 1:1
                      </span>
                    )}
                  </div>

                  {/* Split Orientation Toggle */}
                  <div
                    role="group"
                    aria-label="Orientação do corte em metades"
                    className="inline-flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-lg p-0.5 self-start sm:self-auto"
                  >
                    <button
                      type="button"
                      onClick={() => setDockSplitOrientation('lr')}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md transition-colors cursor-pointer ${
                        dockSplitOrientation === 'lr'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Columns2 className="w-3 h-3 shrink-0" />
                      Esquerda / Direita
                    </button>
                    <button
                      type="button"
                      onClick={() => setDockSplitOrientation('tb')}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-md transition-colors cursor-pointer ${
                        dockSplitOrientation === 'tb'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      <Rows2 className="w-3 h-3 shrink-0" />
                      Superior / Inferior
                    </button>
                  </div>
                </div>

                {dockViewMode !== 'full' && (
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/95 border border-[#D97706]/30 text-[11px] font-semibold text-[#92400E] shadow-xs">
                    <span>
                      {dockViewMode === 'half-1'
                        ? dockSplitOrientation === 'lr'
                          ? 'Varredura Ampliada · Metade 1/2 (Esquerda)'
                          : 'Varredura Ampliada · Metade 1/2 (Superior)'
                        : dockSplitOrientation === 'lr'
                        ? 'Varredura Ampliada · Metade 2/2 (Direita)'
                        : 'Varredura Ampliada · Metade 2/2 (Inferior)'}
                    </span>
                    <span className="font-mono text-[10px] text-[#64748B]">185% · +10% margem</span>
                  </div>
                )}
              </div>
            )}

            {/* HD Biometer Prancha Display */}
            <div
              ref={dockStageRef}
              onDoubleClick={() => toggleExpandedSafe(true)}
              onTouchEnd={(e) => handlePranchaTouchEnd(e, true)}
              className={`w-full flex items-center justify-center overflow-hidden px-2 py-1.5 bg-[#FAF8F5] cursor-zoom-in select-none ${
                dockViewMode !== 'full'
                  ? dockSplitOrientation === 'tb'
                    ? 'overflow-x-auto overflow-y-hidden'
                    : 'overflow-hidden'
                  : 'overflow-hidden max-h-[34dvh]'
              }`}
              title="Duplo toque ou duplo clique para ampliar na tela"
            >
              {activeDockResolvedImgUrl && !dockImgError ? (
                dockViewMode === 'full' ? (
                  <img
                    key={`dock-img-${activeDockBiometer.id}`}
                    src={activeDockResolvedImgUrl}
                    alt={activeDockBiometer.name}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                        setDockNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
                      }
                    }}
                    onError={() => {
                      if (!dockImgFallbackTried) {
                        setDockImgFallbackTried(true);
                      } else {
                        setDockImgError(true);
                      }
                    }}
                    className="w-full max-w-[96vw] h-auto max-h-[32dvh] object-contain mx-auto block select-none pointer-events-none drop-shadow-sm rounded"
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
                        key={`${activeDockBiometer.id}-half`}
                        src={activeDockResolvedImgUrl}
                        alt={activeDockBiometer.name}
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                            setDockNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
                          }
                        }}
                        className="w-full h-full object-contain select-none"
                      />
                    </div>
                  </div>
                )
              ) : (
                <div className="text-center space-y-1 px-4 py-6">
                  <p className="text-xs font-semibold text-[#0F172A]">{activeDockBiometer.name}</p>
                  <p className="text-[11px] text-[#64748B]">
                    Clique em &quot;Abrir {totalBiometers} Biômetros Virtuais&quot; para consultar o Dial SVG deste item.
                  </p>
                </div>
              )}
            </div>

            {/* Quick-Cycle Action Button Directly Below Board */}
            {activeDockResolvedImgUrl && !dockImgError && (
              <div className="px-3 py-2 bg-[#FAF8F5] border-t border-[#E2E8F0] shrink-0">
                <button
                  type="button"
                  onClick={handleCycleDockViewMode}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-all duration-200 cursor-pointer ${
                    dockViewMode === 'full'
                      ? dockIsCircularImage
                        ? 'bg-[#B45309] text-white border-[#B45309] ring-2 ring-[#F59E0B]/35 shadow-sm hover:bg-[#92400E]'
                        : 'bg-[#0F172A] text-white border-[#0F172A] hover:bg-[#1E293B]'
                      : dockViewMode === 'half-1'
                      ? 'bg-[#B45309] text-white border-[#B45309] shadow-sm hover:bg-[#92400E]'
                      : 'bg-[#0F172A] text-white border-[#0F172A] hover:bg-[#1E293B]'
                  }`}
                >
                  {dockViewMode === 'full' && (
                    <>
                      <Maximize2 className="w-4 h-4 shrink-0" />
                      <span>Ampliar Metade 1/2 para Pendular</span>
                    </>
                  )}
                  {dockViewMode === 'half-1' && (
                    <>
                      <span>Próxima Metade (2/2)</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  )}
                  {dockViewMode === 'half-2' && (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
                      <span>Concluir Varredura (Visão Completa)</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Active Quantum Witness Footer at the base of the biometer board */}
            <div className="px-3 sm:px-5 py-1.5 bg-[#0F172A]/95 text-white border-t border-[#D97706]/40 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-[#F59E0B] shrink-0">
                  Testemunho Quântico Ativo:
                </span>
                <span className="font-serif font-bold text-white truncate">
                  {witnessNameDisplay}
                </span>
                {witnessBirthDisplay && (
                  <span className="font-mono text-[10px] text-[#CBD5E1] shrink-0">
                    ({witnessBirthDisplay})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0 text-[10px] text-[#CBD5E1]">
                <span className="hidden sm:inline">2× toque para ampliar</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    setBiometersInitialCategory('Saúde Animal / PETS');
                    setIsBiometersOpen(true);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#F59E0B] cursor-pointer"
                >
                  <PawPrint className="w-3 h-3 text-[#F59E0B]" />
                  Biômetros PETS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    setBiometersInitialCategory(
                      activeDockContext === 'pets_animal' ? 'Saúde Animal / PETS' : 'Todos'
                    );
                    setIsBiometersOpen(true);
                  }}
                  className="font-semibold text-[#F59E0B] hover:underline cursor-pointer"
                >
                  Biblioteca ({totalBiometers})
                </button>
              </div>
            </div>
          </div>
            )}
          </section>
        )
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
          onSaveCustomBiometer={handleSaveCustomBiometer}
          onDeleteCustomBiometer={handleDeleteCustomBiometer}
          onHideOfficialBiometer={handleHideOfficialBiometer}
          onRestoreAllOfficialBiometers={handleRestoreAllOfficialBiometers}
          onRecordReading={handleRecordBiometerReading}
          currentHawkinsHz={sheet.spiritualPsycho.hawkinsAgathaHz}
          onSelectHawkinsHz={updateHawkinsFrequency}
          totalBiometersCount={totalBiometers}
          initialCategoryFilter={biometersInitialCategory}
        />
      )}
    </div>
  );
};
