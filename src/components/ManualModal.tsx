/**
 * MANUAL DO USUÁRIO VIVO, INTERATIVO E AUTO-ATUALIZÁVEL (MAESTRO QUÂNTICO)
 * REGRA PERMANENTE DE PROJETO: Sempre que qualquer novo recurso, biômetro,
 * gráfico, protocolo ou ajuste de interface for adicionado ao aplicativo,
 * atualize automaticamente o capítulo correspondente e o Changelog deste arquivo.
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
} from 'lucide-react';
import { BUILTIN_32_BIOMETERS } from '../data/biometrosData';
import { BUILTIN_PRINTABLE_GRAPHICS } from '../data/printableGraphicsData';
import { BUILTIN_THERAPEUTIC_KITS } from '../data/therapeuticKits';
import {
  loadCustomBiometers,
  loadCustomPrintableGraphics,
} from '../utils/storage';

interface ManualModalProps {
  onClose: () => void;
}

type ManualTab = 'fluxo' | 'biometros' | 'graficos' | 'praticas' | 'changelog';

export const ManualModal: React.FC<ManualModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<ManualTab>('fluxo');
  const [searchQuery, setSearchQuery] = useState('');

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

  const therapeuticKits = useMemo(() => BUILTIN_THERAPEUTIC_KITS, []);

  const query = searchQuery.toLowerCase().trim();

  const isMatched = (text: string) => {
    if (!query) return true;
    return text.toLowerCase().includes(query);
  };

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
                    A Mesa Radiônica segue a sequência clínica de montagem: Posição 1 com o painel <strong>+ Incluir Gráfico Pendulado pelo Terapeuta</strong> (campos numerados 1. Gráfico Radiônico, 2. Cristal Potencializador, 3. Etapa de Ativação, 4. Foco Específico e o novo campo de <strong>Tempo Pendulado Individual (Horas / Dias)</strong> com atalhos em pílula <code>48h</code>, <code>72h</code>, <code>5d</code>, <code>7d</code>, <code>10d</code>); Posição 2 com a <strong>Arquitetura de Geometrias Sagradas</strong> e Kits Terapêuticos Prontos (com edição rápida de permanência por placa); e Posição 3 com o <strong>Diagnóstico &amp; Protocolo Anti-Catarse</strong>.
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
                <h4 className="font-serif text-sm font-bold text-[#0F172A]">Kits Terapêuticos Salvos ({therapeuticKits.length})</h4>
                {therapeuticKits.length === 0 ? (
                  <p className="text-xs text-[#64748B]">Nenhum kit terapêutico salvo no momento. Crie kits na aba Mesa Radiônica.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {therapeuticKits
                      .filter((k) => isMatched(k.name) || isMatched(k.description))
                      .map((kit) => (
                        <div key={kit.id} className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
                          <p className="font-serif text-xs font-bold text-[#0F172A]">{kit.name}</p>
                          <p className="text-xs text-[#45464D]">{kit.description}</p>
                          <p className="text-[10px] font-mono text-[#B45309]">
                            {kit.charts.length} gráfico(s) associado(s)
                          </p>
                        </div>
                      ))}
                  </div>
                )}

                <h4 className="font-serif text-sm font-bold text-[#0F172A] pt-2">Gráficos Radiônicos Oficiais ({allGraphics.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {allGraphics
                    .filter((g) => isMatched(g.title) || isMatched(g.category) || isMatched(g.presentation))
                    .map((g) => (
                      <div key={g.id} className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-xs font-bold text-[#0F172A]">{g.title}</span>
                          <span className="text-[10px] font-semibold text-[#64748B]">{g.category}</span>
                        </div>
                        <p className="text-xs text-[#45464D]">{g.presentation}</p>
                      </div>
                    ))}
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
                    <li>Implementação do Emissor Quântico Ativo (Ressonador Digital &amp; Ondulatória das Formas) com Duplo Decágono SVG rotativo, índice radiônico hash e sintetizador WebAudio API.</li>
                    <li>Implementação do Manual do Usuário Vivo, Interativo e Auto-Atualizável (`ManualModal.tsx`).</li>
                    <li>Sistema completo de Acompanhamento Longitudinal, Pós-Tratamento e Análise Comparativa (Antes × Depois) com IA.</li>
                    <li>Reogarnização do Protocolo Anti-Catarse: remoção do card e botão da aba Sintonia e exclusividade na aba Mesa Radiônica, com avaliação combinada da sensibilidade do consulente e carga de gráficos ativos na mesa (incluindo detecção de aceleradores agressivos como Turbilhão, Anti-Magia, Triturador e Iavé).</li>
                    <li>Gavetas Retráteis (8 blocos) na Ficha ANSAE &amp; RHEN para evitar rolagem excessiva.</li>
                    <li>Emissão robusta de relatórios em Word (.docx) e PDF com suporte a logotipo personalizado.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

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
