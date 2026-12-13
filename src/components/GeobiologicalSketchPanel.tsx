import React, { useRef, useState } from 'react';
import { MapPin, Upload, Trash2, Plus, Sparkles, Building2, ShieldCheck, X } from 'lucide-react';
import { GeobiologicalPin, GeobiologicalSketchData } from '../types/quantum';
import { useLanguage } from '../i18n/LanguageContext';

interface GeobiologicalSketchPanelProps {
  sketch?: GeobiologicalSketchData;
  onChange: (sketch: GeobiologicalSketchData) => void;
  isCompany?: boolean;
}

const HAZARD_OPTIONS = [
  'Cruzamento Hartmann',
  'Rede Curry',
  "Veio d'Água Subterrâneo",
  'Memória de Parede / Carga Psíquica',
  'Poluição Eletromagnética (Wi-Fi/Quadros)',
  'Ponto de Prosperidade / Caixa',
];

const CHART_RECOMMENDATIONS = [
  'SCAP Cabalístico',
  'Luxor (Plástico/Cobre)',
  'Yoshua',
  'Anti-Magia',
  'Turbilhão com Prosperador',
  'Decágono Duplo',
];

export const GeobiologicalSketchPanel: React.FC<GeobiologicalSketchPanelProps> = ({
  sketch = { pins: [] },
  onChange,
  isCompany = false,
}) => {
  const { language } = useLanguage();
  const [activePinDraft, setActivePinDraft] = useState<{ x: number; y: number } | null>(null);
  const [hazardType, setHazardType] = useState<string>(HAZARD_OPTIONS[0]);
  const [chartRec, setChartRec] = useState<string>(CHART_RECOMMENDATIONS[0]);
  const [notes, setNotes] = useState<string>('');
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 900;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > MAX) {
            h *= MAX / w;
            w = MAX;
          }
        } else {
          if (h > MAX) {
            w *= MAX / h;
            h = MAX;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          onChange({
            ...sketch,
            imageUrl: dataUrl,
          });
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sketch.imageUrl || !imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const xPct = Math.max(0, Math.min(100, Math.round((clickX / rect.width) * 100)));
    const yPct = Math.max(0, Math.min(100, Math.round((clickY / rect.height) * 100)));
    setActivePinDraft({ x: xPct, y: yPct });
    setHazardType(HAZARD_OPTIONS[0]);
    setChartRec(CHART_RECOMMENDATIONS[0]);
    setNotes('');
  };

  const handleAddPin = () => {
    if (!activePinDraft) return;
    const newPin: GeobiologicalPin = {
      id: `pin-${Date.now()}`,
      x: activePinDraft.x,
      y: activePinDraft.y,
      hazardType,
      chartRecommendation: chartRec,
      notes: notes.trim(),
    };
    onChange({
      ...sketch,
      pins: [...(sketch.pins || []), newPin],
    });
    setActivePinDraft(null);
    setNotes('');
  };

  const handleRemovePin = (pinId: string) => {
    onChange({
      ...sketch,
      pins: (sketch.pins || []).filter((p) => p.id !== pinId),
    });
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#D97706]/15 text-[#B45309]">
              <MapPin className="w-5 h-5" />
            </span>
            <h3 className="font-serif text-lg font-bold text-[#0F172A]">
              🗺️ Planta Baixa &amp; Croqui Geobiológico Interativo
            </h3>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {isCompany
              ? 'Mapeamento de geobiologia corporativa, radiação eletromagnética e nós telúricos da sede.'
              : 'Mapeamento de energias telúricas, geobiologia e pontos de harmonização do imóvel.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl cursor-pointer transition-colors shadow-sm">
            <Upload className="w-4 h-4 text-[#F59E0B]" />
            {sketch.imageUrl ? 'Trocar Planta Baixa' : 'Carregar Planta Baixa / Foto'}
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
          {sketch.imageUrl && (
            <button
              type="button"
              onClick={() => onChange({ ...sketch, imageUrl: undefined, pins: [] })}
              className="px-3 py-2 text-xs font-semibold text-[#991B1B] bg-white border border-[#FCA5A5] hover:bg-[#FEF2F2] rounded-xl transition-colors cursor-pointer"
            >
              Remover Croqui
            </button>
          )}
        </div>
      </div>

      {!sketch.imageUrl ? (
        <div className="p-12 text-center rounded-xl bg-[#FAF8F5] border-2 border-dashed border-[#CBD5E1] space-y-3">
          <Building2 className="w-12 h-12 text-[#94A3B8] mx-auto animate-pulse" />
          <p className="font-serif text-sm font-bold text-[#0F172A]">Nenhuma planta baixa carregada</p>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            Faça upload da planta arquitetônica ou foto do ambiente para marcar pontos telúricos, radiação Wi-Fi e gráficos de neutralização.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Sketch View */}
          <div className="relative inline-block w-full overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#0F172A] shadow-inner select-none flex justify-center">
            <div className="relative inline-block cursor-crosshair" onClick={handleImageClick}>
              <img
                ref={imgRef}
                src={sketch.imageUrl}
                alt="Planta Baixa Geobiológica"
                className="max-h-[500px] w-auto object-contain block mx-auto"
              />

              {/* Render existing pins */}
              {(sketch.pins || []).map((pin, idx) => (
                <div
                  key={pin.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#D97706] text-white font-mono text-xs font-bold flex items-center justify-center border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  title={`Pin #${idx + 1}: ${pin.hazardType} → ${pin.chartRecommendation}`}
                >
                  {idx + 1}
                </div>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-center text-[#64748B] italic">
            💡 Dica: Clique em qualquer ponto da planta baixa acima para adicionar um marcador geobiológico (Pin).
          </p>

          {/* Add Pin Modal / Drawer */}
          {activePinDraft && (
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border-2 border-[#D97706] space-y-4 shadow-md">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <span className="text-xs font-bold text-[#B45309] uppercase tracking-wider">
                  📍 Adicionar Marcador Geobiológico na Posição ({activePinDraft.x}%, {activePinDraft.y}%)
                </span>
                <button
                  type="button"
                  onClick={() => setActivePinDraft(null)}
                  className="text-[#64748B] hover:text-[#0F172A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Tipo de Ponto Nocivo / Alvo *
                  </label>
                  <select
                    value={hazardType}
                    onChange={(e) => setHazardType(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  >
                    {HAZARD_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Gráfico Neutralizador / Ativador Recomendado *
                  </label>
                  <select
                    value={chartRec}
                    onChange={(e) => setChartRec(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                  >
                    {CHART_RECOMMENDATIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Observações / Localização Específica (Opcional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: Próximo à mesa do CEO / canto noroeste"
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActivePinDraft(null)}
                  className="px-3.5 py-2 text-xs font-medium text-[#64748B] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#E2E8F0]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleAddPin}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-xl hover:bg-[#1E293B]"
                >
                  <Plus className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Salvar Marcador
                </button>
              </div>
            </div>
          )}

          {/* Legend Table */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-[#0F172A]">
              Legenda dos Pins Geobiológicos Mapeados ({sketch.pins?.length || 0})
            </h4>

            {(!sketch.pins || sketch.pins.length === 0) ? (
              <p className="text-xs text-[#64748B]">Nenhum marcador adicionado na planta baixa ainda.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E2E8F0] text-[#64748B]">
                      <th className="p-2.5 font-semibold">Pin</th>
                      <th className="p-2.5 font-semibold">Tipo de Ponto Nocivo</th>
                      <th className="p-2.5 font-semibold">Gráfico Neutralizador</th>
                      <th className="p-2.5 font-semibold">Localização / Notas</th>
                      <th className="p-2.5 font-semibold text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {sketch.pins.map((pin, idx) => (
                      <tr key={pin.id} className="hover:bg-[#FAF8F5]">
                        <td className="p-2.5 font-mono font-bold text-[#B45309]">#{idx + 1}</td>
                        <td className="p-2.5 font-semibold text-[#0F172A]">{pin.hazardType}</td>
                        <td className="p-2.5 text-[#166534] font-medium">{pin.chartRecommendation}</td>
                        <td className="p-2.5 text-[#64748B]">{pin.notes || '—'}</td>
                        <td className="p-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemovePin(pin.id)}
                            title="Remover pin"
                            className="p-1 text-[#94A3B8] hover:text-[#BA1A1A] rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
