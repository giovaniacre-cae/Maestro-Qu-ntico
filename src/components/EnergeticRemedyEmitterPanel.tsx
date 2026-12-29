import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Edit3,
  FlaskConical,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { HelpButton } from './HelpButton';
import { ClinicalAnsaeRhenSheet } from '../types/clinical';
import {
  EnergeticRemedyCategory,
  EnergeticRemedyEmission,
  EnergeticRemedyEmitterGraph,
  PatientAnamnesis,
  QuantumGenerationResult,
} from '../types/quantum';
import {
  EMITTER_GRAPH_OPTIONS,
  ENERGETIC_REMEDY_CATEGORIES,
  REMEDY_CATALOG_BY_CATEGORY,
  REMEDY_DURATION_PRESETS,
  buildEnergeticRemedyCommand,
  buildEnergeticRemedyTestimony,
  formatRemedyDurationLabel,
} from '../utils/energeticRemedies';

interface EnergeticRemedyEmitterPanelProps {
  anamnesis: PatientAnamnesis;
  ansaeSheet?: ClinicalAnsaeRhenSheet;
  aiResult: QuantumGenerationResult | null;
  selectedFlorals?: string[];
  selectedHerbs?: string[];
  remedies: EnergeticRemedyEmission[];
  onAddRemedy: (remedy: EnergeticRemedyEmission) => void;
  onUpdateRemedy: (id: string, patch: Partial<EnergeticRemedyEmission>) => void;
  onRemoveRemedy: (id: string) => void;
}

function getBaseItemName(item: string): string {
  if (!item) return '';
  let base = item;
  if (base.includes(':')) {
    base = base.split(':')[0];
  }
  if (base.includes('(')) {
    base = base.split('(')[0];
  }
  return base.trim().toLowerCase();
}

function getShortRemedyTitle(rem: EnergeticRemedyEmission): string {
  if (!rem.items || rem.items.length === 0) {
    return `Fórmula — ${rem.category}`;
  }
  const names = rem.items.map((item) => {
    if (item.includes(':')) {
      return item.split(':')[0].trim();
    }
    return item.trim();
  });
  const joined = names.join(' + ');
  if (joined.length <= 60) {
    return joined;
  }
  return `${joined.slice(0, 57)}...`;
}

export const EnergeticRemedyEmitterPanel: React.FC<EnergeticRemedyEmitterPanelProps> = ({
  anamnesis,
  ansaeSheet,
  aiResult,
  selectedFlorals = [],
  selectedHerbs = [],
  remedies,
  onAddRemedy,
  onUpdateRemedy,
  onRemoveRemedy,
}) => {
  const [category, setCategory] = useState<EnergeticRemedyCategory>('Florais de Bach');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [customItemText, setCustomItemText] = useState<string>('');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [emitterGraph, setEmitterGraph] =
    useState<EnergeticRemedyEmitterGraph>('Decágono Duplo + SCAP');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('72h');
  const [customRegimeType, setCustomRegimeType] = useState<'continuous' | 'daily'>('continuous');
  const [customDurationValue, setCustomDurationValue] = useState<number>(48);
  const [customDurationUnit, setCustomDurationUnit] = useState<'hours' | 'days'>('hours');
  const [dailyDurationValue, setDailyDurationValue] = useState<number>(1);
  const [dailyDurationUnit, setDailyDurationUnit] = useState<'minutes' | 'hours'>('hours');
  const [totalDays, setTotalDays] = useState<number>(25);
  const [dailyReferenceTime, setDailyReferenceTime] = useState<string>('09:00');
  const [priorNoticeEndMinutes, setPriorNoticeEndMinutes] = useState<number>(20);
  const [priorNoticeStartMinutes, setPriorNoticeStartMinutes] = useState<number>(10);
  const [dosageInstruction, setDosageInstruction] = useState<string>(
    'Emissão contínua 24h durante 3 dias (72 horas) via campo quântico'
  );
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [editingCommandId, setEditingCommandId] = useState<string | null>(null);
  const [editingCommandText, setEditingCommandText] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isRemedyPrintModalOpen, setIsRemedyPrintModalOpen] = useState<boolean>(false);
  const [copiedAllRemedies, setCopiedAllRemedies] = useState<boolean>(false);

  // Pull items already indicated in Sensitivity/Biometers/AI prescriptions
  const evaluatedSuggestions = useMemo(() => {
    const items = new Set<string>();

    if (category === 'Florais de Bach') {
      selectedFlorals.forEach((f) => items.add(f.split(' (')[0].trim()));
      (aiResult?.prescricoes?.floraisBach || []).forEach((f) =>
        items.add(f.split(' (')[0].trim())
      );
      (ansaeSheet?.biometerReadings || []).forEach((b) => {
        if (
          b.biometerName.toLowerCase().includes('florais') ||
          b.biometerId === 'bio-12' ||
          b.biometerId === 'bio-09'
        ) {
          items.add(b.selectedItem);
        }
      });
    } else if (category === 'Fitoterapia & Chás') {
      selectedHerbs.forEach((h) => items.add(h.split(' (')[0].trim()));
      (aiResult?.prescricoes?.fitoterapiaChas || []).forEach((h) =>
        items.add(h.split(' (')[0].trim())
      );
    } else if (category === 'Frequências & Cromoterapia') {
      (ansaeSheet?.auricField?.missingColors || []).forEach((c) =>
        items.add(`Luz ${c} (Reposição Cromática Áurica)`)
      );
      (aiResult?.prescricoes?.frequenciasSolfeggio || []).forEach((f) =>
        items.add(f.nome)
      );
    } else if (category === 'Suplementos / Oligoelementos') {
      (ansaeSheet?.biometerReadings || []).forEach((b) => {
        if (
          b.biometerName.toLowerCase().includes('hormôn') ||
          b.biometerName.toLowerCase().includes('saúde')
        ) {
          items.add(b.selectedItem);
        }
      });
    }

    return Array.from(items).filter(Boolean);
  }, [aiResult, ansaeSheet, category, selectedFlorals, selectedHerbs]);

  const activeUpperItems = useMemo(() => {
    const itemsMap = new Map<string, { display: string; isEvaluated: boolean; isSelected: boolean }>();

    evaluatedSuggestions.forEach((s) => {
      const bName = getBaseItemName(s);
      itemsMap.set(bName, {
        display: s,
        isEvaluated: true,
        isSelected: selectedItems.some((sel) => getBaseItemName(sel) === bName),
      });
    });

    selectedItems.forEach((sel) => {
      const bName = getBaseItemName(sel);
      if (!itemsMap.has(bName)) {
        itemsMap.set(bName, {
          display: sel,
          isEvaluated: false,
          isSelected: true,
        });
      } else {
        itemsMap.get(bName)!.isSelected = true;
      }
    });

    return Array.from(itemsMap.values());
  }, [evaluatedSuggestions, selectedItems]);

  const catalogOptions = useMemo(() => {
    const base = REMEDY_CATALOG_BY_CATEGORY[category] || [];
    const upperBases = new Set(activeUpperItems.map((u) => getBaseItemName(u.display)));

    const filteredBase = base.filter((item) => !upperBases.has(getBaseItemName(item)));

    const q = catalogSearch.trim().toLowerCase();
    if (!q) return filteredBase;
    return filteredBase.filter((item) => item.toLowerCase().includes(q));
  }, [catalogSearch, category, activeUpperItems]);

  const updateDailyDosage = (
    val: number,
    unit: 'minutes' | 'hours',
    days: number,
    time: string,
    endMin: number,
    startMin: number
  ) => {
    const unitStr = unit === 'minutes' ? (val === 1 ? 'minuto/dia' : 'minutos/dia') : (val === 1 ? 'hora/dia' : 'horas/dia');
    const timeStr = time ? `início às ${time}` : 'início automático';
    const startStr = startMin > 0 ? ` | aviso ${startMin} min antes do início` : '';
    setDosageInstruction(
      `Emissão por ${val} ${unitStr} durante ${days} dias (${timeStr} | aviso ${endMin} min antes do término${startStr})`
    );
  };

  const resolvedDurationHours = useMemo(() => {
    if (selectedPresetId === 'custom') {
      if (customRegimeType === 'daily') {
        const sessionHours = dailyDurationUnit === 'minutes' ? dailyDurationValue / 60 : dailyDurationValue;
        return sessionHours * totalDays;
      }
      const safeVal = Math.max(0.25, Number(customDurationValue) || 1);
      return customDurationUnit === 'days' ? safeVal * 24 : safeVal;
    }
    const found = REMEDY_DURATION_PRESETS.find((p) => p.id === selectedPresetId);
    return found ? found.durationHours : 72;
  }, [customDurationUnit, customDurationValue, customRegimeType, dailyDurationUnit, dailyDurationValue, totalDays, selectedPresetId]);

  const toggleItem = (item: string) => {
    const bName = getBaseItemName(item);
    const existingSel = selectedItems.find((sel) => getBaseItemName(sel) === bName);
    if (existingSel) {
      setSelectedItems((prev) => Array.from(new Set(prev.filter((sel) => getBaseItemName(sel) !== bName))));
    } else {
      setSelectedItems((prev) => Array.from(new Set([...prev, item])));
    }
  };

  const handleAddCustomItem = () => {
    const clean = customItemText.trim();
    if (!clean) return;
    const parts = clean
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setSelectedItems((prev) => Array.from(new Set([...prev, ...parts])));
    setCustomItemText('');
  };

  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === 'custom') {
      setDosageInstruction(
        `Emissão contínua por ${customDurationValue} ${
          customDurationUnit === 'days' ? 'dia(s)' : 'hora(s)'
        } via campo quântico`
      );
      return;
    }
    const found = REMEDY_DURATION_PRESETS.find((p) => p.id === presetId);
    if (found) {
      setDosageInstruction(found.dosageInstruction);
    }
  };

  const handleActivateRemedy = () => {
    const draftItems = [...selectedItems];
    if (customItemText.trim()) {
      customItemText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((p) => {
          if (!draftItems.includes(p)) draftItems.push(p);
        });
    }

    if (draftItems.length === 0) {
      setFormNotice(
        'Selecione pelo menos 1 item sugerido ou digite o nome do remédio/fórmula antes de ativar o envio.'
      );
      return;
    }

    const cleanDosage =
      dosageInstruction.trim() ||
      `Emissão contínua por ${formatRemedyDurationLabel(resolvedDurationHours)} via campo quântico`;

    const testimonyText = buildEnergeticRemedyTestimony({
      items: draftItems,
      emitterGraph,
      anamnesis,
    });

    const activationCommand = buildEnergeticRemedyCommand({
      category,
      items: draftItems,
      emitterGraph,
      durationHours: resolvedDurationHours,
      dosageInstruction: cleanDosage,
      anamnesis,
      ansaeSheet,
    });

    const newEmission: EnergeticRemedyEmission = {
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      items: draftItems,
      emitterGraph,
      durationHours: resolvedDurationHours,
      dosageInstruction: cleanDosage,
      testimonyText,
      activationCommand,
      isActive: true,
      activatedAt: new Date().toISOString(),
      regimeType: selectedPresetId === 'custom' ? customRegimeType : 'continuous',
      dailyDurationValue: selectedPresetId === 'custom' && customRegimeType === 'daily' ? dailyDurationValue : undefined,
      dailyDurationUnit: selectedPresetId === 'custom' && customRegimeType === 'daily' ? dailyDurationUnit : undefined,
      totalDays: selectedPresetId === 'custom' && customRegimeType === 'daily' ? totalDays : undefined,
      dailyReferenceTime: selectedPresetId === 'custom' && customRegimeType === 'daily' ? dailyReferenceTime : undefined,
      priorNoticeEndMinutes: selectedPresetId === 'custom' && customRegimeType === 'daily' ? priorNoticeEndMinutes : undefined,
      priorNoticeStartMinutes: selectedPresetId === 'custom' && customRegimeType === 'daily' ? priorNoticeStartMinutes : undefined,
      currentDay: 1,
      dayStartedAt: new Date().toISOString(),
      dayCompleted: false,
    };

    onAddRemedy(newEmission);
    setSelectedItems([]);
    setCustomItemText('');
    setFormNotice(
      `Fórmula "${draftItems.join(' + ')}" materializada e em transmissão ativa via ${emitterGraph}.`
    );
    setTimeout(() => setFormNotice(null), 4000);
  };

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const activeCount = remedies.filter((r) => r.isActive).length;

  return (
    <section className="rounded-xl border-2 border-[#B45309]/50 bg-white shadow-[0_6px_28px_-4px_rgba(15,23,42,0.08)] overflow-hidden">
      {/* Lab Header in Deep Navy & Gold */}
      <div className="bg-[#0F172A] text-white px-6 py-5 border-b border-[#B45309]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#B45309]/20 border border-[#D97706]/50 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5 text-[#F59E0B]" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#F59E0B]">
              Estação Radiônica Complementar · Decágono Duplo & SCAP Cabalístico
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-white">
              Emissor de Medicamentos Energéticos & Remédios Sutis (Radionics)
            </h2>
            <p className="mt-1 text-xs text-slate-300 max-w-2xl">
              Gere o testemunho informacional e transmita florais, fitoterápicos, sais de Schüssler,
              oligoelementos ou frequências cromáticas diretamente pelo campo quântico sem efeitos
              colaterais materiais.
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-3 bg-[#1E293B] border border-[#B45309]/40 rounded-lg px-4 py-2.5">
          <Radio
            className={`w-4 h-4 ${
              activeCount > 0 ? 'text-[#F59E0B] animate-pulse' : 'text-slate-400'
            }`}
          />
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Emissões Paralelas
            </p>
            <p className="font-mono tabular-nums text-sm font-bold text-white">
              {activeCount} ativa{activeCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </div>

      {/* Builder Controls */}
      <div className="p-6 space-y-6 bg-[#FAF8F5]">
        {/* 1. Category Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider">
            1. Categoria do Remédio Sutil / Informacional
          </label>
          <div className="flex flex-wrap gap-2">
            {ENERGETIC_REMEDY_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setCatalogSearch('');
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#45464D] border-[#CBD5E1] hover:border-[#B45309] hover:text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Clickable Suggestions + Custom Free Text */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                2. Composição da Fórmula ({category})
              </p>
              <p className="text-[11px] text-[#64748B]">
                Clique nos itens aferidos/sugeridos ou digite fórmulas compostas personalizadas
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder={`Filtrar ${category}...`}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#B45309]"
              />
            </div>
          </div>

          {activeUpperItems.length > 0 && (
            <div className="p-3 rounded-lg bg-[#FEFCE8] border border-[#D97706]/30 space-y-1.5">
              <p className="text-[11px] font-bold text-[#B45309]">
                Sugeridos / Aferidos na Avaliação Atual &amp; Selecionados:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeUpperItems.map((entry, idx) => {
                  return (
                    <button
                      key={`upper-${idx}-${entry.display}`}
                      type="button"
                      onClick={() => toggleItem(entry.display)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        entry.isSelected
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#92400E] border-[#D97706]/50 hover:border-[#B45309]'
                      }`}
                    >
                      {entry.isSelected ? '✓ ' : '+ '}
                      {entry.display}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Catalog Grid */}
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
            {catalogOptions.map((item, idx) => {
              return (
                <button
                  key={`cat-${idx}-${item}`}
                  type="button"
                  onClick={() => toggleItem(item)}
                  className="px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer bg-[#FAF8F5] text-[#334155] border-[#E2E8F0] hover:border-[#B45309]"
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* Free Text Custom Remedy */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#E2E8F0]">
            <input
              type="text"
              value={customItemText}
              onChange={(e) => setCustomItemText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomItem();
                }
              }}
              placeholder="Digite qualquer remédio, fórmula floral composta, sal de Schüssler ou princípio ativo pendulado..."
              className="flex-1 px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#B45309]"
            />
            <button
              type="button"
              onClick={handleAddCustomItem}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#B45309] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#B45309]" />
              Adicionar Item
            </button>
          </div>

          {/* Currently Composed Items */}
          {selectedItems.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-[#0F172A]">Itens na fórmula:</span>
              {selectedItems.map((item, idx) => (
                <span
                  key={`sel-${idx}-${item}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#0F172A] text-white rounded-md"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => toggleItem(item)}
                    aria-label={`Remover ${item}`}
                    className="text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3. Emitter Graph & 4. Duration / Posology */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Emitter Graph */}
          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <label className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider">
              3. Gráfico Emissor Radionics
            </label>
            <div className="space-y-2">
              {EMITTER_GRAPH_OPTIONS.map((opt) => {
                const active = emitterGraph === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEmitterGraph(opt.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#FAF8F5] text-[#0F172A] border-[#E2E8F0] hover:border-[#B45309]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-sm font-bold">{opt.label}</span>
                      {active && (
                        <span className="text-[10px] font-semibold text-[#F59E0B] uppercase tracking-wider">
                          Selecionado
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        active ? 'text-slate-300' : 'text-[#64748B]'
                      }`}
                    >
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration & Posology */}
          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3.5">
            <label className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider">
              4. Tempo de Emissão & Posologia Sutil
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {REMEDY_DURATION_PRESETS.map((preset) => {
                const active = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B45309] text-white border-[#B45309]'
                        : 'bg-[#FAF8F5] text-[#334155] border-[#E2E8F0] hover:border-[#B45309]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSelectPreset('custom')}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                  selectedPresetId === 'custom'
                    ? 'bg-[#B45309] text-white border-[#B45309]'
                    : 'bg-[#FAF8F5] text-[#334155] border-[#E2E8F0] hover:border-[#B45309]'
                }`}
              >
                Personalizado...
              </button>
            </div>

            {selectedPresetId === 'custom' && (
              <div className="p-3.5 bg-[#FAF8F5] border border-[#CBD5E1] rounded-xl space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomRegimeType('continuous');
                      setDosageInstruction(
                        `Emissão contínua por ${customDurationValue} ${
                          customDurationUnit === 'days' ? 'dia(s)' : 'hora(s)'
                        } via campo quântico`
                      );
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      customRegimeType === 'continuous'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#334155] border-[#CBD5E1]'
                    }`}
                  >
                    Contínuo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomRegimeType('daily');
                      updateDailyDosage(dailyDurationValue, dailyDurationUnit, totalDays, dailyReferenceTime, priorNoticeEndMinutes, priorNoticeStartMinutes);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      customRegimeType === 'daily'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#334155] border-[#CBD5E1]'
                    }`}
                  >
                    Diário / Fracionado
                  </button>
                </div>

                {customRegimeType === 'continuous' ? (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={1}
                      max={720}
                      value={customDurationValue}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setCustomDurationValue(val);
                        setDosageInstruction(
                          `Emissão contínua por ${val} ${
                            customDurationUnit === 'days' ? 'dia(s)' : 'hora(s)'
                          } via campo quântico`
                        );
                      }}
                      aria-label="Valor personalizado de duração"
                      className="w-24 px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                    />
                    <select
                      aria-label="Unidade de tempo da emissão"
                      value={customDurationUnit}
                      onChange={(e) => {
                        const nextUnit = e.target.value as 'hours' | 'days';
                        setCustomDurationUnit(nextUnit);
                        setDosageInstruction(
                          `Emissão contínua por ${customDurationValue} ${
                            nextUnit === 'days' ? 'dia(s)' : 'hora(s)'
                          } via campo quântico`
                        );
                      }}
                      className="px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                    >
                      <option value="hours">Horas</option>
                      <option value="days">Dias</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                          Duração por envio / sessão
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={24}
                            value={dailyDurationValue}
                            onChange={(e) => {
                              const val = Math.max(1, Number(e.target.value) || 1);
                              setDailyDurationValue(val);
                              updateDailyDosage(val, dailyDurationUnit, totalDays, dailyReferenceTime, priorNoticeEndMinutes, priorNoticeStartMinutes);
                            }}
                            className="w-16 px-2.5 py-1.5 font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                          />
                          <select
                            value={dailyDurationUnit}
                            onChange={(e) => {
                              const unit = e.target.value as 'minutes' | 'hours';
                              setDailyDurationUnit(unit);
                              updateDailyDosage(dailyDurationValue, unit, totalDays, dailyReferenceTime, priorNoticeEndMinutes, priorNoticeStartMinutes);
                            }}
                            className="px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                          >
                            <option value="minutes">Minutos</option>
                            <option value="hours">Horas</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                          Total de dias do tratamento
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={365}
                          value={totalDays}
                          onChange={(e) => {
                            const days = Math.max(1, Number(e.target.value) || 1);
                            setTotalDays(days);
                            updateDailyDosage(dailyDurationValue, dailyDurationUnit, days, dailyReferenceTime, priorNoticeEndMinutes, priorNoticeStartMinutes);
                          }}
                          className="w-full px-2.5 py-1.5 font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                          Horário diário (HH:mm)
                        </label>
                        <input
                          type="time"
                          value={dailyReferenceTime}
                          onChange={(e) => {
                            const time = e.target.value;
                            setDailyReferenceTime(time);
                            updateDailyDosage(dailyDurationValue, dailyDurationUnit, totalDays, time, priorNoticeEndMinutes, priorNoticeStartMinutes);
                          }}
                          className="w-full px-2.5 py-1.5 font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                          Aviso térm. (min)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={priorNoticeEndMinutes}
                          onChange={(e) => {
                            const mins = Math.max(1, Number(e.target.value) || 1);
                            setPriorNoticeEndMinutes(mins);
                            updateDailyDosage(dailyDurationValue, dailyDurationUnit, totalDays, dailyReferenceTime, mins, priorNoticeStartMinutes);
                          }}
                          className="w-full px-2.5 py-1.5 font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#334155] mb-1">
                          Aviso início (min)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={120}
                          value={priorNoticeStartMinutes}
                          onChange={(e) => {
                            const mins = Math.max(0, Number(e.target.value) || 0);
                            setPriorNoticeStartMinutes(mins);
                            updateDailyDosage(dailyDurationValue, dailyDurationUnit, totalDays, dailyReferenceTime, priorNoticeEndMinutes, mins);
                          }}
                          className="w-full px-2.5 py-1.5 font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div className="pt-1 text-[11px] font-mono text-[#B45309]">
                      Resumo compacto: <strong>{dailyDurationValue}{dailyDurationUnit === 'minutes' ? 'min' : 'h'}/dia • {totalDays} dias</strong>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#45464D]">
                Posologia Sutil / Regime de Envio
              </label>
              <input
                type="text"
                value={dosageInstruction}
                onChange={(e) => setDosageInstruction(e.target.value)}
                placeholder="Ex.: Emissão contínua 24h via campo quântico"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#B45309]"
              />
            </div>

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                Duração programada:{' '}
                <strong className="text-[#0F172A]">
                  {formatRemedyDurationLabel(resolvedDurationHours)}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleActivateRemedy}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] border border-[#B45309]/50 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                Gerar Fórmula Quântica e Ativar Envio
              </button>
            </div>
          </div>
        </div>

        {formNotice && (
          <div
            role="status"
            className="p-3.5 rounded-lg bg-white border border-[#B45309]/50 text-xs font-medium text-[#0F172A]"
          >
            {formNotice}
          </div>
        )}

        {/* Active / Paused Energetic Remedies List */}
        <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-base font-bold text-[#0F172A] flex items-center">
                Remédios Sutis Programados para {anamnesis.fullName || 'o Interagente'} (
                {remedies.length})
                <HelpButton topicId="remedios-sutis-posologia" />
              </h3>
              <span className="text-xs text-[#64748B]">
                Salvos automaticamente no prontuário e incluídos nos relatórios DOCX / PDF
              </span>
            </div>
            {remedies.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRemedyPrintModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] cursor-pointer"
                >
                  🖨️ Imprimir Testemunhos & Comandos (Mesa Física)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const allText = remedies
                      .map((r) => `[${r.category} · ${r.emitterGraph}]\nFórmula: ${r.items.join(' + ')}\nPosologia: ${r.dosageInstruction}\n\nTestemunho:\n${r.testimonyText}\n\nComando:\n${r.activationCommand}`)
                      .join('\n\n---\n\n');
                    navigator.clipboard.writeText(allText);
                    setCopiedAllRemedies(true);
                    setTimeout(() => setCopiedAllRemedies(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#D97706] cursor-pointer"
                >
                  {copiedAllRemedies ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>✓ Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Todos os Comandos</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {remedies.length === 0 ? (
            <div className="bg-white border border-dashed border-[#CBD5E1] rounded-xl p-6 text-center space-y-1.5">
              <p className="font-serif text-sm font-semibold text-[#0F172A]">
                Nenhum medicamento energético em emissão para este atendimento.
              </p>
              <p className="text-xs text-[#64748B]">
                Selecione os florais, fitoterápicos, oligoelementos ou frequências acima e clique
                em &ldquo;Gerar Fórmula Quântica e Ativar Envio&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {remedies.map((rem) => {
                const isEditing = editingCommandId === rem.id;
                return (
                  <article
                    key={rem.id}
                    className={`rounded-xl bg-white border p-5 space-y-4 transition-all ${
                      rem.isActive
                        ? 'border-[#B45309]/60 shadow-[0_4px_20px_-2px_rgba(180,83,9,0.12)]'
                        : 'border-[#E2E8F0] opacity-80'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {rem.isActive ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0F172A] text-white text-[11px] font-semibold">
                              <Radio className="w-3.5 h-3.5 text-[#F59E0B] animate-pulse" />
                              Transmitindo via {rem.emitterGraph}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E2E8F0] text-[#45464D] text-[11px] font-semibold">
                              Emissão Pausada ({rem.emitterGraph})
                            </span>
                          )}
                          <span className="text-xs font-semibold text-[#B45309]">
                            {rem.category}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#45464D]">
                            <Clock className="w-3.5 h-3.5 text-[#B45309]" />
                            {formatRemedyDurationLabel(rem.durationHours)}
                          </span>
                        </div>

                        <h4 className="font-serif text-lg font-bold text-[#0F172A]">
                          {getShortRemedyTitle(rem)}
                        </h4>
                        <p className="text-xs text-[#64748B]">{rem.dosageInstruction}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateRemedy(rem.id, { isActive: !rem.isActive })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#FAF8F5] border border-[#CBD5E1] rounded-lg hover:border-[#B45309] cursor-pointer whitespace-nowrap"
                        >
                          {rem.isActive ? (
                            <>
                              <Pause className="w-3.5 h-3.5 text-[#B45309]" />
                              Pausar
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 text-[#16A34A]" />
                              Reativar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveRemedy(rem.id)}
                          aria-label={`Remover medicamento ${rem.items.join(' + ')}`}
                          title="Remover fórmula energética"
                          className="p-2 text-[#64748B] hover:text-[#BA1A1A] hover:bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Testemunho Informacional */}
                    <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                          Testemunho Informacional do Remédio
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(rem.testimonyText, `test-${rem.id}`)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#45464D] hover:text-[#0F172A] cursor-pointer"
                        >
                          {copiedKey === `test-${rem.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-[#B45309]" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copiar
                            </>
                          )}
                        </button>
                      </div>
                      <p className="font-mono text-xs text-[#0F172A] break-words">
                        {rem.testimonyText}
                      </p>
                    </div>

                    {/* Comando Quântico de Materialização e Envio */}
                    <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E2E8F0] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
                          Comando Quântico de Materialização e Envio
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingCommandId(null);
                              } else {
                                setEditingCommandId(rem.id);
                                setEditingCommandText(rem.activationCommand);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] hover:text-[#0F172A] cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            {isEditing ? 'Cancelar' : 'Editar Comando'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyText(rem.activationCommand, `cmd-${rem.id}`)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#45464D] hover:text-[#0F172A] cursor-pointer"
                          >
                            {copiedKey === `cmd-${rem.id}` ? (
                              <>
                                <Check className="w-3 h-3 text-[#B45309]" />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copiar
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            rows={4}
                            value={editingCommandText}
                            onChange={(e) => setEditingCommandText(e.target.value)}
                            className="w-full p-2.5 text-xs bg-white border border-[#B45309] rounded-lg text-[#0F172A] focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCommandId(null)}
                              className="px-3 py-1.5 text-xs font-medium text-[#64748B] bg-white border border-[#CBD5E1] rounded-lg cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateRemedy(rem.id, {
                                  activationCommand: editingCommandText.trim() || rem.activationCommand,
                                });
                                setEditingCommandId(null);
                              }}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer"
                            >
                              Salvar Comando
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="font-serif italic text-sm text-[#0F172A] leading-relaxed">
                          &ldquo;{rem.activationCommand}&rdquo;
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Remedy Print Modal (Interactive Preview) */}
      {isRemedyPrintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden border border-[#E2E8F0]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#FAF8F5]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                  🖨️ Pré-visualização de Impressão — Testemunhos & Comandos de Remédios Sutis
                </h3>
                <p className="text-xs text-[#64748B]">
                  Layout A4 otimizado para recorte de testemunhos e folha de comandos de remédios e fitoterápicos.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] cursor-pointer"
                >
                  🖨️ Imprimir / Salvar PDF A4
                </button>
                <button
                  type="button"
                  onClick={() => setIsRemedyPrintModalOpen(false)}
                  className="px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] rounded-lg border border-[#CBD5E1] bg-white cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50 font-sans text-black">
              {/* Institutional Header */}
              <div className="border-b-2 border-black pb-4 text-center space-y-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h1 className="font-serif text-xl font-bold tracking-wide uppercase">Maestro Terapias Vibracionais</h1>
                <p className="text-xs font-mono uppercase tracking-widest text-slate-700">Testemunhos & Comandos de Remédios Sutis (Radiestesia & Radiônica)</p>
                <div className="flex flex-wrap items-center justify-center gap-6 text-xs pt-2 font-medium">
                  <span><strong>Interagente:</strong> {anamnesis.fullName || 'Não informado'}</span>
                  <span><strong>Nasc:</strong> {anamnesis.birthDate || 'Não informada'}</span>
                  <span><strong>Sessão:</strong> {new Date().toLocaleDateString('pt-BR')}</span>
                </div>
              </div>

              {/* Section 1: Testemunhos Informacionais Recortáveis */}
              <div className="space-y-4">
                <h2 className="font-serif text-sm font-bold border-b border-black pb-1 uppercase tracking-wide">
                  Seção 1 — Testemunhos Informacionais dos Remédios (Para Recorte)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {remedies.map((rem, idx) => (
                    <div
                      key={`remedy-print-test-${rem.id || idx}`}
                      className="border-2 border-dashed border-slate-400 p-4 rounded-xl bg-white relative space-y-2.5 shadow-sm"
                    >
                      <div className="absolute top-2 right-2 text-xs text-slate-400 select-none">✂️</div>
                      <div className="flex items-center justify-between text-xs font-semibold border-b border-slate-200 pb-2 pr-6">
                        <span className="font-serif font-bold text-slate-900">{rem.category}</span>
                        <span className="text-slate-600 px-2 py-0.5 bg-slate-100 rounded text-[10px]">{rem.emitterGraph}</span>
                      </div>
                      <div className="text-[11px] text-amber-900 font-semibold">
                        Fórmula: {rem.items.join(' + ')}
                      </div>
                      <div className="text-[11px] font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-slate-900 leading-relaxed whitespace-pre-line">
                        {rem.testimonyText}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: Comandos de Materialização e Envio */}
              <div className="space-y-4 pt-4">
                <h2 className="font-serif text-sm font-bold border-b border-black pb-1 uppercase tracking-wide">
                  Seção 2 — Comandos Quânticos de Materialização e Envio
                </h2>
                <div className="space-y-3">
                  {remedies.map((rem, idx) => (
                    <div
                      key={`remedy-print-cmd-${rem.id || idx}`}
                      className="p-4 rounded-xl border border-slate-300 bg-white space-y-2 shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>{rem.category} · <span className="text-slate-600">{rem.emitterGraph}</span></span>
                        <span className="text-amber-900 font-medium">Duração: {formatRemedyDurationLabel(rem.durationHours)}</span>
                      </div>
                      <h3 className="font-serif text-xs font-bold text-slate-900">Comando de Materialização e Transmissão</h3>
                      <p className="font-serif italic text-xs text-slate-800 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                        &ldquo;{rem.activationCommand}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
