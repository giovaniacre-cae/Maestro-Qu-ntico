import { QuantumRoomSession } from '../types/quantum';
import { saveAs } from 'file-saver';

export interface TreatmentMilestone {
  id: string;
  title: string;
  description: string;
  isoDate: string; // ISO string
  durationMinutes: number;
}

export function calculateTreatmentMilestones(session: QuantumRoomSession): TreatmentMilestone[] {
  const startMs = new Date(session.activatedAt || Date.now()).getTime();
  const milestones: TreatmentMilestone[] = [];
  const patientName = session.anamnesis.fullName || 'Consulente';

  // 1. Stage 1 48h/72h check
  const stage1MaxHours = session.protocol.stage1?.maxHours || 72;
  const stage1EndMs = startMs + stage1MaxHours * 3600 * 1000;
  milestones.push({
    id: 'stage1-end',
    title: `[Maestro Quântico] Fim da Etapa 1 · ${patientName}`,
    description: `Janela de transição da Etapa 1 (Limpeza & Blindagem) para o intervalo de repouso de 12h. Foco: ${session.anamnesis.therapeuticFocus}`,
    isoDate: new Date(stage1EndMs).toISOString(),
    durationMinutes: 30,
  });

  // 2. 12h Rest end / Stage 2 start
  const restEndMs = stage1EndMs + 12 * 3600 * 1000;
  milestones.push({
    id: 'rest-end',
    title: `[Maestro Quântico] Início da Etapa 2 · ${patientName}`,
    description: `Fim do repouso de 12h. Início da Etapa 2 (Regeneração Celular & Alta Vitalidade). Foco: ${session.anamnesis.therapeuticFocus}`,
    isoDate: new Date(restEndMs).toISOString(),
    durationMinutes: 30,
  });

  // 3. 10th Day re-reading window
  const tenthDayMs = startMs + 10 * 24 * 3600 * 1000;
  milestones.push({
    id: 'tenth-day',
    title: `[Maestro Quântico] Reavaliação de 10º Dia & Nova Aferição · ${patientName}`,
    description: `Conclusão do ciclo quântico de 10 dias. Realizar nova aferição de Bovis, Hawkins e Proteção Áurica para gerar o mapa comparativo "Antes vs. Depois".`,
    isoDate: new Date(tenthDayMs).toISOString(),
    durationMinutes: 45,
  });

  // 4. Individual active chart expiry dates
  const stages = [
    { tag: 'stage1', geos: session.protocol.stage1?.geometries || [] },
    { tag: 'stage2', geos: session.protocol.stage2?.geometries || [] },
    { tag: 'single', geos: session.protocol.singleStage?.geometries || [] },
  ];

  for (const st of stages) {
    for (const geo of st.geos) {
      if (geo.expiresAt) {
        const expMs = new Date(geo.expiresAt).getTime();
        if (expMs > Date.now()) {
          milestones.push({
            id: `geo-exp-${geo.name}`,
            title: `[Maestro] Retirada de Placa: ${geo.name} · ${patientName}`,
            description: `A placa radiônica ${geo.name} atingiu o prazo estipulado de emissão. Realizar a retirada física ou prorrogação na Mesa Radiônica.`,
            isoDate: geo.expiresAt,
            durationMinutes: 15,
          });
        }
      }
    }
  }

  return milestones;
}

export function generateGoogleCalendarUrl(milestone: TreatmentMilestone): string {
  const start = new Date(milestone.isoDate);
  const end = new Date(start.getTime() + milestone.durationMinutes * 60000);

  const formatGCalDate = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: milestone.title,
    dates: `${formatGCalDate(start)}/${formatGCalDate(end)}`,
    details: milestone.description,
    sf: 'true',
    output: 'xml',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateIcsFile(session: QuantumRoomSession): void {
  const milestones = calculateTreatmentMilestones(session);
  const patientName = session.anamnesis.fullName || 'Consulente';

  const formatIcsDate = (iso: string) => {
    return new Date(iso).toISOString().replace(/-|:|\.\d\d\d/g, '');
  };

  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Maestro Quantico//Clinic Calendar Sync//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Maestro Quântico - ${patientName}`,
  ];

  for (const m of milestones) {
    const dtStart = formatIcsDate(m.isoDate);
    const endDate = new Date(new Date(m.isoDate).getTime() + m.durationMinutes * 60000);
    const dtEnd = formatIcsDate(endDate.toISOString());

    icsContent.push(
      'BEGIN:VEVENT',
      `UID:maestro-${m.id}-${Date.now()}@maestroquantico.app`,
      `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${m.title}`,
      `DESCRIPTION:${m.description.replace(/\n/g, '\\n')}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Alerta Maestro Quântico: ${m.title}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  icsContent.push('END:VCALENDAR');

  const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const safeName = patientName.replace(/[^a-zA-Z0-9]/g, '_');
  saveAs(blob, `Agenda_Maestro_Quantico_${safeName}.ics`);
}

export async function requestBrowserNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    return true;
  }
  if (Notification.permission !== 'denied') {
    const result = await Notification.requestPermission();
    return result === 'granted';
  }
  return false;
}

export function sendLocalNotification(title: string, body: string): void {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
      });
    } catch {
      // Notification blocked
    }
  }
}
