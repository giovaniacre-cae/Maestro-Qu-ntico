import React, { useState, useMemo } from 'react';
import { Search, X, BookOpen, Sparkles, HelpCircle, ChevronDown, ChevronUp, Layers, Activity } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { HELP_TOPICS, HelpTopic } from '../data/helpTopics';
import { ScreenId } from '../types/quantum';

interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen?: ScreenId;
  initialFilter?: string;
  initialSearch?: string;
  initialTopicId?: string | null;
}

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  isOpen,
  onClose,
  currentScreen = 'dashboard',
  initialFilter = 'all',
  initialSearch = '',
  initialTopicId = null,
}) => {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (initialTopicId) {
      const topic = HELP_TOPICS.find((t) => t.id === initialTopicId);
      if (topic) return topic.category;
    }
    if (initialFilter && initialFilter !== 'all') return initialFilter;
    // Map currentScreen to category if possible
    if (currentScreen === 'dashboard') return 'dashboard';
    if (currentScreen === 'anamnesis') return 'anamnesis';
    if (currentScreen === 'sensitivity') return 'sensitivity';
    if (currentScreen === 'quantum-table') return 'quantum-table';
    if (currentScreen === 'radionic-charts') return 'radionic-charts';
    if (currentScreen === 'documents') return 'documents';
    return 'all';
  });
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(initialTopicId);

  React.useEffect(() => {
    if (isOpen) {
      if (initialTopicId) {
        setExpandedTopicId(initialTopicId);
        const topic = HELP_TOPICS.find((t) => t.id === initialTopicId);
        if (topic) {
          setSelectedCategory(topic.category);
        }
        setTimeout(() => {
          const el = document.getElementById(`help-topic-${initialTopicId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 150);
      } else {
        if (initialFilter && initialFilter !== 'all') {
          setSelectedCategory(initialFilter);
        }
        if (initialSearch) {
          setSearchQuery(initialSearch);
        }
      }
    }
  }, [isOpen, initialTopicId, initialFilter, initialSearch]);


  const categories = [
    { id: 'all', label: language === 'en' ? 'All Topics' : language === 'es' ? 'Todos' : 'Todas' },
    { id: 'dashboard', label: language === 'en' ? 'Active Rooms & Flow' : language === 'es' ? 'Salas Activas' : 'Salas Ativas' },
    { id: 'anamnesis', label: language === 'en' ? 'Anamnesis & Profiles' : language === 'es' ? 'Anamnesis' : 'Anamnese' },
    { id: 'sensitivity', label: language === 'en' ? 'Tuning & Biometers' : language === 'es' ? 'Sintonía & Biómetros' : 'Sintonia & Biômetros' },
    { id: 'quantum-table', label: language === 'en' ? 'Radionic Board & Kits' : language === 'es' ? 'Mesa Radiónica & Kits' : 'Mesa Radiônica & Kits' },
    { id: 'radionic-charts', label: language === 'en' ? 'Charts & Physical Bench' : language === 'es' ? 'Gráficos & Banco Físico' : 'Gráficos & Bancada Física' },
    { id: 'documents', label: language === 'en' ? 'Documents & Reports' : language === 'es' ? 'Documentos & Informes' : 'Documentos & Relatórios' },
  ];

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HELP_TOPICS.filter((topic) => {
      const matchesCategory = selectedCategory === 'all' || topic.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!q) return true;

      const titleText = topic.title[language] || topic.title.pt;
      const explanationText = topic.explanation[language] || topic.explanation.pt;
      const stepsText = (topic.steps[language] || topic.steps.pt).join(' ');
      const keywordsText = topic.keywords.join(' ');

      const combined = `${titleText} ${explanationText} ${stepsText} ${keywordsText}`.toLowerCase();
      return combined.includes(q);
    });
  }, [searchQuery, selectedCategory, language]);

  // Highlight currentScreen related topics first if 'all' is selected
  const sortedTopics = useMemo(() => {
    if (selectedCategory !== 'all') return filteredTopics;
    // Map currentScreen to category
    let mappedCat = currentScreen;
    if (currentScreen === 'quantum-table') mappedCat = 'quantum-table' as any;
    
    const priority = filteredTopics.filter((t) => t.category === mappedCat);
    const rest = filteredTopics.filter((t) => t.category !== mappedCat);
    return [...priority, ...rest];
  }, [filteredTopics, selectedCategory, currentScreen]);

  if (!isOpen) return null;

  const searchPlaceholder =
    language === 'en'
      ? 'Search function, concept or doubt (e.g., Anti-Catharsis, Bovis, Kits, 357°, Physical Bench)...'
      : language === 'es'
      ? 'Buscar función, concepto o duda (ej.: Anti-Catarsis, Bovis, Kits, 357°, Banco Físico)...'
      : 'Buscar função, conceito ou dúvida (ex.: Anti-Catarse, Bovis, Kits, 357°, Bancada Física)...';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Central de Ajuda Contextual"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-[scaleIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 border border-amber-300">
              <HelpCircle className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-slate-900">
                {language === 'en' ? 'Maestro Quântico Help Center' : language === 'es' ? 'Central de Ayuda Maestro Quântico' : 'Central de Ajuda · Maestro Quântico'}
              </h2>
              <p className="text-xs text-slate-600">
                {language === 'en'
                  ? 'Knowledge base, clinical workflows, and instant guidance'
                  : language === 'es'
                  ? 'Base de conocimiento, flujos clínicos y orientación instantánea'
                  : 'Base de conhecimento completa, fluxos clínicos e orientação instantânea'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Central de Ajuda"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-white space-y-3.5">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Categories / Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 bg-slate-50/50">
          {sortedTopics.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                {language === 'en' ? 'No topics found for this search.' : language === 'es' ? 'No se encontraron temas para esta búsqueda.' : 'Nenhum tópico encontrado para esta busca.'}
              </p>
              <p className="text-xs text-slate-500">
                {language === 'en' ? 'Try searching for other keywords like Bovis, Anti-Catharsis, or Kits.' : language === 'es' ? 'Intente buscar con otras palabras clave como Bovis, Anti-Catarsis o Kits.' : 'Tente buscar com outras palavras-chave como Bovis, Anti-Catarse, Kits ou Bancada.'}
              </p>
            </div>
          ) : (
            sortedTopics.map((topic) => {
              const isExpanded = expandedTopicId === topic.id;
              const title = topic.title[language] || topic.title.pt;
              const explanation = topic.explanation[language] || topic.explanation.pt;
              const steps = topic.steps[language] || topic.steps.pt;

              return (
                <div
                  key={topic.id}
                  id={`help-topic-${topic.id}`}
                  className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden shadow-xs ${
                    isExpanded ? 'border-amber-600 ring-2 ring-amber-600/20 bg-amber-50/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer focus-visible:outline-none focus-visible:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 pr-3">
                      <span className="p-2 rounded-lg bg-amber-50 text-amber-800 shrink-0 border border-amber-200">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                      </span>
                      <span className="font-serif text-sm sm:text-base font-bold text-slate-900">
                        {title}
                      </span>
                    </div>
                    <div className="p-1 text-slate-400 hover:text-slate-700 shrink-0">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-5 pt-1 border-t border-slate-100 space-y-4 bg-slate-50/40 animate-[fadeIn_0.15s_ease-out]">
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                          {language === 'en' ? 'Explanation & Concept' : language === 'es' ? 'Explicación & Concepto' : 'Explicação & Conceito'}
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                          {explanation}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-200/60">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                          {language === 'en' ? 'Step-by-Step Practical Usage' : language === 'es' ? 'Paso a Paso Práctico' : 'Passo a Passo Prático de Uso'}
                        </h4>
                        <div className="space-y-1.5 bg-white p-3.5 rounded-lg border border-slate-200/80">
                          {steps.map((step, idx) => (
                            <p key={idx} className="text-xs sm:text-sm leading-relaxed text-slate-800">
                              {step}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-[#FAF8F5] flex items-center justify-between text-xs text-slate-500">
          <span>{language === 'en' ? 'Maestro Quântico Help & Knowledge Base v2.0' : language === 'es' ? 'Base de Conocimiento Maestro Quântico v2.0' : 'Base de Conhecimento Oficial · Maestro Quântico v2.0'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
          >
            {language === 'en' ? 'Close Help' : language === 'es' ? 'Cerrar Ayuda' : 'Fechar Ajuda'}
          </button>
        </div>
      </div>
    </div>
  );
};
