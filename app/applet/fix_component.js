const fs = require('fs');

let content = fs.readFileSync('src/components/SintoniaSensitiva.tsx', 'utf8');

// Remove stray block starting from '}; {  if (energy === undefined'
const strayStart = content.indexOf('}; {  if (energy === undefined');
if (strayStart !== -1) {
  let brace = 0;
  let strayEnd = -1;
  for (let i = strayStart + 3; i < content.length; i++) {
    if (content[i] === '{') brace++;
    if (content[i] === '}') {
      brace--;
      if (brace === -1) {
        strayEnd = i + 1;
        break;
      }
    }
  }
  if (strayEnd !== -1) {
    content = content.substring(0, strayStart + 2) + content.substring(strayEnd);
  }
}

// Remove any existing getEnergyBandMeta or BovisGauge
content = content.replace(/function getEnergyBandMeta[\s\S]*?^}/gm, '');
content = content.replace(/const BovisGauge[\s\S]*?^};\n/gm, '');

const bandMetaFunc = `function getEnergyBandMeta(energy?: number, b8?: any): {
  label: string;
  badgeClass: string;
  inputClass: string;
  cardBorderClass: string;
} {
  if (energy === undefined || energy === null || Number.isNaN(energy)) {
    return {
      label: b8?.bandNotMeasured || 'Não aferido',
      badgeClass: 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]',
      inputClass: 'bg-white border-[#CBD5E1] text-[#0F172A]',
      cardBorderClass: '',
    };
  }
  if (energy < 6500) {
    return {
      label: b8?.bandCritical || 'Alerta Crítico (< 6.500 Å)',
      badgeClass: 'bg-[#BA1A1A]/10 text-[#93000A] border-[#BA1A1A]/40',
      inputClass: 'bg-[#BA1A1A]/5 border-[#BA1A1A] text-[#93000A] font-bold',
      cardBorderClass: 'border-[#BA1A1A]/50 bg-[#BA1A1A]/5',
    };
  }
  if (energy < 7000) {
    return {
      label: b8?.bandThreshold || 'Limiar Mínimo (6.500 Å)',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/50',
      inputClass: 'bg-[#FEF3C7]/60 border-[#D97706] text-[#92400E] font-bold',
      cardBorderClass: 'border-[#D97706]/50 bg-[#FEF3C7]/25',
    };
  }
  return {
    label: b8?.bandBalance || 'Equilíbrio (≥ 7.000 Å)',
    badgeClass: 'bg-[#DCFCE7] text-[#166534] border-[#16A34A]/40',
    inputClass: 'bg-[#DCFCE7]/50 border-[#16A34A] text-[#166534] font-semibold',
    cardBorderClass: 'border-[#16A34A]/35 bg-[#DCFCE7]/15',
  };
}`;

const bGauge = `const BovisGauge: React.FC<{ bovis: number }> = ({ bovis }) => {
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

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <svg viewBox="0 0 320 170" className="w-full max-w-[340px] h-auto">
        <defs>
          <linearGradient id="bovisArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#BA1A1A" />
            <stop offset="36.1%" stopColor="#D97706" />
            <stop offset="50%" stopColor="#16A34A" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <path
          d={\`M \${cx - radius} \${cy} A \${radius} \${radius} 0 0 1 \${cx + radius} \${cy}\`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d={\`M \${cx - radius} \${cy} A \${radius} \${radius} 0 0 1 \${cx + radius} \${cy}\`}
          fill="none"
          stroke="url(#bovisArcGrad)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#B45309" strokeWidth="2.5" strokeDasharray="2,2" />
        <text
          x={cx + (radius + 24) * Math.sin(thresholdRad)}
          y={cy - (radius + 24) * Math.cos(thresholdRad)}
          textAnchor="middle"
          className="fill-[#B45309] text-[9px] font-mono font-semibold"
        >
          6.500 Å
        </text>
        <g
          transform={\`rotate(\${angleDeg}, \${cx}, \${cy})\`}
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
          {bovis.toLocaleString(language === 'pt' ? 'pt-BR' : language === 'es' ? 'es-ES' : 'en-US')} <span className="text-sm font-normal text-[#64748B]">Å</span>
        </div>
        <p className={\`mt-1 text-xs font-medium \${bovis < 6500 ? 'text-[#BA1A1A]' : 'text-[#B45309]'}\`}>
          {bovis < 6500
            ? t.sintonia.block2.bovisAlert
            : bovis >= 18000
            ? (language === 'pt' ? '≥ 18.000 Å — Padrão vibracional supranormal' : language === 'en' ? '≥ 18,000 Å — Supranormal vibrational pattern' : '≥ 18.000 Å — Patrón vibracional supranormal')
            : t.sintonia.block2.bovisNormal}
        </p>
      </div>
    </div>
  );
};`;

content = content.replace('export const SintoniaSensitiva:', bandMetaFunc + '\n\n' + bGauge + '\n\nexport const SintoniaSensitiva:');

fs.writeFileSync('src/components/SintoniaSensitiva.tsx', content, 'utf8');
console.log('Successfully fixed SintoniaSensitiva.tsx');
