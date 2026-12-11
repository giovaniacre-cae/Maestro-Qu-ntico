/**
 * MANUAL DO USUÁRIO VIVO, INTERATIVO E AUTO-ATUALIZÁVEL (MAESTRO QUÂNTICO)
 * REGRA PERMANENTE DE PROJETO: Sempre que qualquer novo recurso, sigla, biômetro,
 * gráfico, protocolo ou ajuste de interface for adicionado ao aplicativo,
 * atualize automaticamente o capítulo correspondente, o Glossário A–Z e o Changelog deste arquivo.
 */

import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Compass,
  FileText,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
  X,
  CheckCircle2,
  ShieldAlert,
  Activity,
  Award,
  Gem,
} from 'lucide-react';
import { BUILTIN_32_BIOMETERS } from '../data/biometrosData';
import { BUILTIN_PRINTABLE_GRAPHICS, resolveGraphicImageUrl, PrintableGraphic } from '../data/printableGraphicsData';
import { BUILTIN_THERAPEUTIC_KITS } from '../data/therapeuticKits';
import {
  loadCustomBiometers,
  loadCustomPrintableGraphics,
  loadCustomTherapeuticKits,
} from '../utils/storage';

interface ManualModalProps {
  onClose: () => void;
}

type ManualTab = 'fluxo' | 'biometros' | 'graficos' | 'praticas' | 'changelog' | 'glossario';

interface GlossaryTerm {
  term: string;
  category: 'Siglas & Protocolos Maestro' | 'Escalas & Métricas' | 'Radiestesia & Radiônica' | 'Física Quântica Aplicada';
  definition: string;
  details: string;
}

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'RHEN (Relatório de Harmonização Energética)',
    category: 'Siglas & Protocolos Maestro',
    definition: 'Relatório clínico completo de varredura bioenergética e vibracional.',
    details: 'Abrange a varredura detalhada dos corpos sutis, chakras, campo áurico, vitalidade em Bovis, nível de consciência (Hawkins), interferências sutis e áreas da vida do interagente.'
  },
  {
    term: 'ANSAE / ANMSAU (Anamnese de Saúde Energética)',
    category: 'Siglas & Protocolos Maestro',
    definition: 'Mapeamento sistêmico e orgânico do consulente ou pet.',
    details: 'Avalia 15 sistemas e 38 órgãos/glândulas em Angstroms (Å) e percentual de desequilíbrio, localizando a raiz do sofrimento psicossomático e integrando significados emocionais.'
  },
  {
    term: 'Padrão Maestro Vibracional',
    category: 'Siglas & Protocolos Maestro',
    definition: 'Arquitetura editorial e clínica de excelência terapêutica.',
    details: 'Produz dois entregáveis complementares: o Relatório Técnico detalhado para o terapeuta e o Guia de Orientação humanizado para o consulente ou tutor.'
  },
  {
    term: 'Motor Anti-Catarse (Escalonamento em 2 Etapas)',
    category: 'Siglas & Protocolos Maestro',
    definition: 'Mecanismo inteligente de proteção contra crises de eliminação.',
    details: 'Detecta riscos clínicos (Bovis < 6.500 Å, estresse elevado ou gráficos densos) e impõe automaticamente a Etapa 1 (48h–72h de assepsia/blindagem) → Intervalo de Repouso de 12 horas → Etapa 2 (7–10 dias de regeneração).'
  },
  {
    term: 'Tempo Pendulado Soberano',
    category: 'Radiestesia & Radiônica',
    definition: 'Prerrogativa do tempo individual aferido no pêndulo pelo terapeuta.',
    details: 'Permite definir um tempo personalizado (em horas ou dias) para cada gráfico na Mesa Radiônica, que prevalece de forma soberana sobre os prazos padrão do protocolo.'
  },
  {
    term: 'Emissor Quântico Ativo & Índice Radiônico (Hash)',
    category: 'Física Quântica Aplicada',
    definition: 'Câmara digital vetorial para irradiação contínua a distância.',
    details: 'Utiliza Duplo Decágono SVG rotativo, cálculo de índice radiônico numérico único (hash gerado a partir do nome, nascimento e foco) e gerador de frequências WebAudio API (Solfeggio e Schumann).'
  },
  {
    term: 'Ciclos Evolutivos (PT1, PT2, PTn)',
    category: 'Siglas & Protocolos Maestro',
    definition: 'Acompanhamento longitudinal estruturado em etapas de pós-tratamento.',
    details: 'Permite comparar ciclos passados com análises automáticas (Antes × Depois) em deltas de Bovis, Hawkins e proteção áurica até a alta radiestésica.'
  },
  {
    term: 'Biômetro de Bovis (Å)',
    category: 'Escalas & Métricas',
    definition: 'Escala radiestésica em Angstroms para aferição da vitalidade vital.',
    details: 'Mede a energia de saúde e vitalidade do consulente (valores abaixo de 6.500 Å indicam depleção e ativam o Protocolo Anti-Catarse).'
  },
  {
    term: 'Escala de Hawkins (Hz)',
    category: 'Escalas & Métricas',
    definition: 'Tabela de níveis de consciência calibrados em Hertz.',
    details: 'Varia de 20 Hz (vergonha/contração) até 1.000 Hz (consciência crística/expansão), classificando o estado emocional e vibracional predominante.'
  },
  {
    term: 'Testemunho & Comando Cinético',
    category: 'Radiestesia & Radiônica',
    definition: 'Sintonia informacional e frase de ativação verbal da mesa.',
    details: 'Une os dados do interagente (nome, nascimento, foco) e cristais ancorados a um comando de ativação em ressonância harmônica que colapsa a intenção terapêutica.'
  },
  {
    term: 'Decágono Duplo',
    category: 'Radiestesia & Radiônica',
    definition: 'Gráfico radiônico consagrado para fabricação e dinamização de remédios.',
    details: 'Utilizado para potencializar florais, fitoterápicos e testemunhos informacionais sem interferência ou alteração da frequência original.'
  },
  {
    term: 'Catarse Terapêutica',
    category: 'Radiestesia & Radiônica',
    definition: 'Reação de eliminação física ou emocional intensa.',
    details: 'Ocorre quando o campo bioenergético é estimulado além de sua capacidade de suporte imediato, sendo prevenida pelo Motor Anti-Catarse.'
  },
  {
    term: 'Emaranhamento Quântico',
    category: 'Física Quântica Aplicada',
    definition: 'Princípio da não-localidade da física moderna.',
    details: 'Fundamenta o atendimento à distância: sistemas conectados por testemunho compartilham estados vibracionais instantaneamente, independentemente da distância física.'
  },
  {
    term: 'Colapso da Função de Onda',
    category: 'Física Quântica Aplicada',
    definition: 'Materialização da intenção vibracional no ponto zero.',
    details: 'Momento em que o foco consciente do operador, a geometria sagrada e o testemunho colapsam as probabilidades energéticas em realidade bioenergética mensurável.'
  },
  {
    term: 'Ressonadores Frequenciais (Hz) & Cromoterapia',
    category: 'Radiestesia & Radiônica',
    definition: 'Frequências Solfeggio, harmônicos e cores associadas a chakras para suporte terapêutico.',
    details: 'Utilizadas em ressonância na mesa e no sintetizador WebAudio para sintonizar o campo eletromagnético do interagente em faixas de coerência e regeneração.'
  },
  {
    term: 'Sequências Numéricas de Grabovoi',
    category: 'Física Quântica Aplicada',
    definition: 'Códigos numéricos de Grigori Grabovoi para harmonização e regeneração celular.',
    details: 'Sequências vibracionais codificadas que atuam no campo informativo para restaurar a norma criativa e a saúde perfeita.'
  }
];

export const ManualModal: React.FC<ManualModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<ManualTab>('fluxo');
  const [searchQuery, setSearchQuery] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('Todos');

  const customBiometers = useMemo(() => loadCustomBiometers(), []);
  const allBiometers = useMemo(
    () => [...BUILTIN_32_BIOMETERS, ...customBiometers],
    [customBiometers]
  );

  const customGraphics = useMemo(() => loadCustomPrintableGraphics(), []);
  const allGraphics = useMemo(
    () => [...BUILTIN_PRINTABLE_GRAPHICS, ...customGraphics],
    [customGraphics]
  );

  const therapeuticKits = useMemo(() => {
    const custom = loadCustomTherapeuticKits();
    return [...BUILTIN_THERAPEUTIC_KITS, ...custom];
  }, []);

  const [selectedGraphicCategory, setSelectedGraphicCategory] = useState<string>('Todos');
  const [zoomedGraphic, setZoomedGraphic] = useState<PrintableGraphic | null>(null);

  const GRAPHIC_CATEGORIES = useMemo(() => [
    'Todos',
    'Limpeza & Purificação',
    'Potencialização & Geometria Sagrada',
    'Proteção & Defesa Espiritual',
    'Saúde Física & Vitalidade',
    'Harmonização & Chakras',
    'Prosperidade & Materialização',
    'Relacionamentos & Afeição',
  ], []);

  const query = searchQuery.toLowerCase().trim();

  const isMatched = (text: string) => {
    if (!query) return true;
    return text.toLowerCase().includes(query);
  };

  const filteredGlossary = useMemo(() => {
    return GLOSSARY_TERMS.filter((item) => {
      const matchCat = glossaryCategory === 'Todos' || item.category === glossaryCategory;
      const matchQuery =
        !query ||
        item.term.toLowerCase().includes(query) ||
        item.definition.toLowerCase().includes(query) ||
        item.details.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });
  }, [glossaryCategory, query]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Manual do Usuário e Guia de Referência"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white border border-[#CBD5E1] rounded-2xl shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28)] w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#D97706]/20 border border-[#D97706]/40 text-[#F59E0B]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold truncate">
                Manual do Usuário &amp; Guia de Referência Vivo
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Maestro Quântico · Sistema Integrado de Radiestesia, Radiônica &amp; Fichas Clínicas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar manual"
            className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Navigation Tabs */}
        <div className="bg-[#FAF8F5] border-b border-[#E2E8F0] p-3 sm:p-4 space-y-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar recurso, gráfico, biômetro ou protocolo no manual..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-white border border-[#CBD5E1] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#D97706]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveTab('fluxo')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'fluxo'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              1. Fluxo Clínico Completo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('biometros')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'biometros'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              2. Guia de Biômetros ({allBiometers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('graficos')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'graficos'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              3. Gráficos &amp; Kits ({allGraphics.length} gráficos, {therapeuticKits.length} kits)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('praticas')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'praticas'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              4. Boas Práticas &amp; Padrão Maestro
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('changelog')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'changelog'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              5. Novidades &amp; Changelog
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('glossario')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'glossario'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              6. Glossário Maestro (A–Z)
            </button>
          </div>
        </div>

        {/* Modal Body / Chapter Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-sm text-[#334155] bg-white">
          {activeTab === 'fluxo' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  Capítulo 1: O Fluxo Clínico Completo no Maestro Quântico
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Guia passo a passo para conduzir atendimentos de excelência terapêutica integrativa.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">1</span>
                    Cadastro &amp; Acompanhamento Longitudinal Multi-Ciclo (com Suporte a Responsável Legal / Tutor)
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    Cadastre o consulente (humano ou pet) na tela inicial. O sistema calcula automaticamente a idade a partir da data de nascimento e exibe de forma condicional a seção de Responsável Legal / Tutor para menores de 18 anos e Pets (além de ativação manual para curatela), incorporando os dados de vínculo, telefone e autorização nos relatórios técnicos e guias documentais. O sistema também mantém um histórico ordenado de ciclos (Avaliação Inicial, Pós-Tratamento 1, Reavaliações).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">2</span>
                    Anamnese com Escuta Ativa &amp; Copilot IA
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    Preencha o foco terapêutico, histórico emocional e sintomas físicos. Você pode usar a Escuta Ativa por gravação de voz (com áudio transcrito e estruturado via Gemini AI) ou preenchimento livre. O sistema gera automaticamente as sugestões de foco e órgãos.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">3</span>
                    Sintonia: Ficha Completa ANSAE &amp; RHEN (8 Gavetas Retráteis)
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    A aba de Sintonia está organizada em 8 blocos retráteis (Accordions) para evitar rolagem excessiva: Varredura Inicial, Dimensão Espiritual/Psicoemocional, Áreas da Vida, Corpos Sutis, 7 Chakras &amp; Glândulas, Campo Áurico &amp; Cromoterapia, Varredura Espiritual/Implantes/Carma, e 15 Sistemas ANSAE com 38 Órgãos.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">4</span>
                    Mesa Radiônica &amp; Dock Interativo com Varredura por Metades
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    A Mesa Radiônica segue a sequência clínica de montagem: Posição 1 com o painel <strong>+ Incluir Gráfico Pendulado pelo Terapeuta</strong> (campos numerados 1. Gráfico Radiônico, 2. Cristal Potencializador, 3. Etapa de Ativação, 4. Foco Específico e <strong>Tempo Pendulado Individual</strong>); Posição 2 com a <strong>Arquitetura de Geometrias Sagradas</strong> e Kits Terapêuticos Prontos; Posição 3 com o <strong>Diagnóstico &amp; Protocolo Anti-Catarse</strong> e o <strong>Painel Unificado com Impressão de Bancada (Testemunhos Recortáveis &amp; Comandos Cinéticos)</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">5</span>
                    Central de Emissões Simultâneas Multi-Paciente &amp; Ressonador Digital
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    A pílula no topo do cabeçalho exibe <code>🟢 [N] Emissões Ativas</code> e alerta <code>🔔 Transição Pendente</code> quando um ciclo de 48h-72h for concluído. Ao clicar na pílula, abre-se a Central Multi-Paciente com filtros rápidos, busca por nome e cartões individuais com botões para Abrir Câmara, Avançar Etapa e Encerrar Ciclo.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center">6</span>
                    Geração de Documentos Profissionais (Padrão Maestro)
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    Exporte relatórios técnicos para terapeutas e guias humanizados para consulentes em formatos Word (.docx) ou PDF, personalizados com a identidade visual da sua clínica (white-label).
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'biometros' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                    Capítulo 2: Guia de Biômetros (Catálogo Oficial &amp; Customizados)
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    Total de {allBiometers.length} pranchas bioenergéticas disponíveis para consulta e pendular.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allBiometers
                  .filter((b) => isMatched(b.name) || isMatched(b.category) || isMatched(b.description))
                  .map((bio) => (
                    <div key={bio.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#D97706]/15 text-[#B45309] rounded">
                          #{String(bio.number).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                          {bio.category}
                        </span>
                      </div>
                      <h4 className="font-serif text-sm font-bold text-[#0F172A]">{bio.name}</h4>
                      <p className="text-xs text-[#45464D]">{bio.description}</p>
                      <p className="text-[11px] text-[#64748B]">
                        Itens na prancha: {bio.items.length} setores mapeados.
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'graficos' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  Capítulo 3: Biblioteca de Gráficos Radiônicos &amp; Kits Terapêuticos
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Gráficos impressos, emissores, cristais e kits salvos pelo terapeuta.
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="font-serif text-sm font-bold text-[#0F172A]">
                  Kits Terapêuticos Disponíveis &amp; Salvos ({therapeuticKits.length})
                </h4>
                {therapeuticKits.length === 0 ? (
                  <p className="text-xs text-[#64748B]">Nenhum kit terapêutico salvo no momento. Crie kits na aba Mesa Radiônica.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {therapeuticKits
                      .filter((k) => isMatched(k.name) || isMatched(k.description) || isMatched(k.focus) || k.charts.some(c => isMatched(c.name) || isMatched(c.role)))
                      .map((kit) => (
                        <div key={kit.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-3 shadow-sm">
                          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-serif text-sm font-bold text-[#0F172A] truncate">{kit.name}</span>
                              {kit.isCustom && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#D97706]/20 text-[#B45309] shrink-0">
                                  Personalizado
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-white border border-[#CBD5E1] rounded text-[#B45309] shrink-0">
                              {kit.charts.length} gráfico(s)
                            </span>
                          </div>

                          {(kit.focus || kit.description) && (
                            <p className="text-xs text-[#45464D] leading-relaxed">
                              {kit.focus || kit.description}
                            </p>
                          )}

                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                              Gráficos Associados &amp; Parâmetros de Ativação:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {kit.charts.map((chart, cIdx) => (
                                <span
                                  key={`${kit.id}-chart-${cIdx}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1] text-[11px] font-medium text-[#0F172A] shadow-xs"
                                >
                                  <Gem className="w-3 h-3 text-[#B45309] shrink-0" />
                                  <span>{chart.name}</span>
                                  <span className="text-[10px] font-mono text-[#64748B]">
                                    ({chart.durationHint || `${chart.defaultDurationValue} ${chart.defaultDurationUnit}`})
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A]">
                    Gráficos Radiônicos Oficiais ({allGraphics.length})
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {GRAPHIC_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedGraphicCategory(cat)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          selectedGraphicCategory === cat
                            ? 'bg-[#0F172A] text-white shadow-sm'
                            : 'bg-[#FAF8F5] text-[#64748B] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allGraphics
                    .filter((g) => {
                      const matchesCategory = selectedGraphicCategory === 'Todos' || g.category === selectedGraphicCategory;
                      const matchesSearch = isMatched(g.title) || isMatched(g.category) || isMatched(g.presentation);
                      return matchesCategory && matchesSearch;
                    })
                    .map((g) => {
                      const imgUrl = resolveGraphicImageUrl(g.imageUrl);
                      return (
                        <div
                          key={g.id}
                          className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-[#D97706] transition-colors"
                        >
                          <div className="space-y-3">
                            {/* Visual Thumbnail */}
                            <div
                              onClick={() => setZoomedGraphic(g)}
                              className="w-full h-40 bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg p-2 flex items-center justify-center cursor-zoom-in relative group overflow-hidden"
                              title="Clique para ampliar geometria"
                            >
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={g.title}
                                  loading="lazy"
                                  className="w-full h-full object-contain filter grayscale(100%) contrast(1.2) group-hover:grayscale-0 transition-all duration-300"
                                />
                              ) : (
                                <span className="text-xs text-[#64748B]">Geometria Vetorial</span>
                              )}
                              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="px-2 py-1 bg-white/95 text-[#0F172A] text-[10px] font-bold rounded shadow-sm">
                                  🔍 Ampliar Geometria
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <h5 className="font-serif text-sm font-bold text-[#0F172A] leading-tight">
                                  {g.title}
                                </h5>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FAF8F5] text-[#B45309] border border-[#E2E8F0] shrink-0">
                                  {g.category}
                                </span>
                              </div>
                              <p className="text-xs text-[#45464D] leading-relaxed line-clamp-3">
                                {g.presentation}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono text-[#64748B]">
                              {g.requiresNorthAlignment ? '🧭 Alinha Norte' : '🌐 Livre'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setZoomedGraphic(g)}
                              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] cursor-pointer"
                            >
                              Ampliar Geometria
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'praticas' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  Capítulo 4: Boas Práticas &amp; Padrão Maestro
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Diretrizes fundamentais para a prática segura da radiestesia e radiônica.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    Preparação em Grafite &amp; Decágono Duplo
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    Sempre limpo o testemunho no Decágono Duplo antes de iniciar as medições para eliminar resíduos mentais ou energias de exames anteriores. Use lápis grafite para registrar dados na testemunha se necessário.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    Alinhamento ao Norte Magnético &amp; Pêndulo
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    O operador deve estar confortavelmente sentado, com os pés apoiados no chão. O pêndulo deve girar em sentido horário para sintonização e emissão positiva.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <h4 className="font-serif text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#B45309]" />
                    Critérios de Escalonamento Anti-Catarse
                  </h4>
                  <p className="text-xs text-[#45464D] leading-relaxed">
                    O motor anti-catarse do Maestro Quântico ativa automaticamente o modo escalonado quando a vitalidade de Bovis for menor que 6.500 Å, o nível de estresse for 4 ou superior, ou quando mais de 5 gráficos forem ativados simultaneamente.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'changelog' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  Capítulo 5: Novidades &amp; Atualizações (Changelog)
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Histórico cronológico de melhorias e novas funcionalidades do Maestro Quântico.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm font-bold text-[#0F172A]">Versão Atual (Viva &amp; Auto-Atualizável)</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-[#D97706]/20 text-[#B45309] font-bold rounded">Recente</span>
                  </div>
                  <ul className="text-xs text-[#45464D] space-y-1 list-disc list-inside">
                    <li>Implementação da arquitetura de <strong>Internacionalização (Fase 1 — Sistema Multilíngue PT-BR, EN e ES)</strong> com seletor global no cabeçalho persistido no <code>localStorage</code> (<code>maestro_idioma</code>) e dicionário centralizado tipado em <code>src/i18n/translations.ts</code>.</li>
                    <li>Inclusão do perfil de atendimento <strong>🏢 Empresa / Negócio</strong> com cadastro corporativo, 4 dimensões organizacionais, 7 centros operacionais empresariais, 3 kits terapêuticos corporativos exclusivos e relatórios técnicos dedicados.</li>
                    <li>Inclusão do <strong>Acervo Visual Ilustrado dos 61 Gráficos Radiônicos Oficiais</strong> no Manual Vivo, com miniaturas vetoriais de alta nitidez, filtro por finalidade terapêutica, resumo de aplicação clínica e modal de ampliação geométrica para conferência rápida com o pêndulo.</li>
                    <li>Aprimoramento da seção <strong>"Kits Terapêuticos Disponíveis &amp; Salvos"</strong> no Manual Vivo, exibindo o detalhamento completo de todos os gráficos associados a cada kit (com pílulas visuais e parâmetros de ativação) e sincronização dinâmica com os kits personalizados criados pelo terapeuta.</li>
                    <li>Unificação definitiva do <strong>Dock de Biômetros Interativo</strong> na aba <strong>Sintonia</strong> com o mesmo comportamento da Mesa Radiônica (barra superior com deslize horizontal fluido no smartphone, botão de expandir e minimizar, e rodapé compacto com botão "Maximizar Biômetro").</li>
                    <li>Adição da <strong>Impressão de Bancada (Testemunhos Recortáveis &amp; Comandos Cinéticos de Ativação)</strong> no Painel Unificado da Mesa Radiônica, com grade A4 pontilhada para recorte e folha de comandos para leitura durante a radiação clássica.</li>
                    <li>Unificação dos <strong>Testemunhos Informacionais Calibrados</strong> e <strong>Comandos Quânticos de Ativação</strong> no mesmo cartão integrado por gráfico no Motor de Ressonância Harmônica.</li>
                    <li>Adição do <strong>Glossário Oficial do Maestro Quântico (A–Z)</strong> com verbetes técnicos, siglas, métricas e fundamentos quânticos interligados ao sistema de busca e filtros por categoria.</li>
                    <li>Implementação do Tempo Pendulado Individual (Horas / Dias) por gráfico na aba Mesa Radiônica, conciliando a radiestesia clássica com o Protocolo Anti-Catarse.</li>
                    <li>Implementação do Emissor Quântico Ativo (Ressonador Digital &amp; Ondulatória das Formas) com Duplo Decágono SVG rotativo, índice radiônico hash e sintetizador WebAudio API.</li>
                    <li>Sistema completo de Acompanhamento Longitudinal, Pós-Tratamento e Análise Comparativa (Antes × Depois) com IA.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'glossario' && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3 space-y-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                    Capítulo 6: Glossário Oficial do Maestro Quântico (A–Z)
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    Dicionário conceitual, termos técnicos, métricas, siglas proprietárias e fundamentos de física quântica aplicada.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {[
                    'Todos',
                    'Siglas & Protocolos Maestro',
                    'Escalas & Métricas',
                    'Radiestesia & Radiônica',
                    'Física Quântica Aplicada',
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGlossaryCategory(cat)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        glossaryCategory === cat
                          ? 'bg-[#B45309] text-white border-[#B45309]'
                          : 'bg-white text-[#45464D] border border-[#CBD5E1] hover:border-[#B45309]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredGlossary.length > 0 ? (
                  filteredGlossary.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-2.5 shadow-[0_4px_16px_-4px_rgba(15,23,42,0.04)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-serif text-sm font-bold text-[#0F172A]">
                          {item.term}
                        </h4>
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/30">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#B45309]">{item.definition}</p>
                      <p className="text-xs text-[#45464D] leading-relaxed">{item.details}</p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-xs text-[#64748B]">
                    Nenhum verbete encontrado para a busca ou categoria selecionada.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      {/* Zoomed Graphic Modal */}
      {zoomedGraphic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full flex flex-col shadow-2xl overflow-hidden border border-[#E2E8F0]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#FAF8F5]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  {zoomedGraphic.title}
                </h3>
                <p className="text-xs text-[#B45309] font-semibold">
                  {zoomedGraphic.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedGraphic(null)}
                className="px-3 py-1.5 text-xs font-bold text-[#64748B] hover:text-[#0F172A] rounded-lg border border-[#CBD5E1] bg-white cursor-pointer"
              >
                ✕ Fechar
              </button>
            </div>
            <div className="p-6 space-y-4 bg-white">
              <div className="w-full h-80 bg-[#FAF8F5] border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-center overflow-hidden shadow-inner">
                {resolveGraphicImageUrl(zoomedGraphic.imageUrl) ? (
                  <img
                    src={resolveGraphicImageUrl(zoomedGraphic.imageUrl)}
                    alt={zoomedGraphic.title}
                    className="w-full h-full object-contain drop-shadow-md"
                  />
                ) : (
                  <span className="text-sm text-[#64748B]">Visualização Indisponível</span>
                )}
              </div>
              <div className="space-y-2 text-xs text-[#45464D]">
                <p className="leading-relaxed font-serif">
                  {zoomedGraphic.presentation}
                </p>
                {zoomedGraphic.usageAspects && (
                  <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#E2E8F0] space-y-1">
                    <strong className="text-[#0F172A]">Aspectos de Uso &amp; Aplicação:</strong>
                    <p className="whitespace-pre-line text-[#45464D]">{zoomedGraphic.usageAspects}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-[#FAF8F5] border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-[#64748B]">
            Maestro Quântico · Tecnologia Terapêutica Vibracional
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
          >
            Fechar Manual
          </button>
        </div>
      </div>
    </div>
  );
};
