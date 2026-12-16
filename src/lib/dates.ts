import type { Activity, RepeatRule } from '../types';

const MONTHS_FULL = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const MONTHS_SHORT = [
  'jan.',
  'fev.',
  'mar.',
  'abr.',
  'mai.',
  'jun.',
  'jul.',
  'ago.',
  'set.',
  'out.',
  'nov.',
  'dez.',
];

const WEEKDAYS_FULL = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

export const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function formatHeaderDate(date: Date): string {
  const wd = WEEKDAYS_FULL[date.getDay()];
  return `${wd}, ${date.getDate()} de ${MONTHS_FULL[date.getMonth()]}`;
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return '';
  const d = parseISODate(iso);
  return `${d.getDate()} de ${MONTHS_SHORT[d.getMonth()]} de ${d.getFullYear()}`;
}

export function formatCompactDate(iso: string | null): string {
  if (!iso) return '';
  const d = parseISODate(iso);
  const today = new Date();
  if (isSameDay(d, today)) return 'Hoje';
  if (isSameDay(d, addDays(today, 1))) return 'Amanhã';
  if (isSameDay(d, addDays(today, -1))) return 'Ontem';
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function formatMonthYear(date: Date): string {
  const name = MONTHS_FULL[date.getMonth()];
  return `${name.charAt(0).toUpperCase() + name.slice(1)} de ${date.getFullYear()}`;
}

export function formatWeekRange(start: Date, count = 3): string {
  const end = addDays(start, count - 1);
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()} a ${end.getDate()} de ${MONTHS_FULL[start.getMonth()]}`;
  }
  return `${start.getDate()} ${MONTHS_SHORT[start.getMonth()]} a ${end.getDate()} ${MONTHS_SHORT[end.getMonth()]}`;
}

export function getMonthGrid(anchor: Date): { date: Date; inMonth: boolean }[] {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: { date: Date; inMonth: boolean }[] = [];

  for (let i = startDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month, -i), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), inMonth: true });
  }
  const remaining = (7 - (cells.length % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ date: new Date(year, month + 1, d), inMonth: false });
  }

  return cells;
}

export function getNextDueDate(iso: string, rule: RepeatRule): string | null {
  if (rule === 'none') return null;
  const d = parseISODate(iso);
  if (rule === 'daily') return toISODate(addDays(d, 1));
  if (rule === 'weekdays') {
    let next = addDays(d, 1);
    while (next.getDay() === 0 || next.getDay() === 6) {
      next = addDays(next, 1);
    }
    return toISODate(next);
  }
  if (rule === 'weekly') return toISODate(addDays(d, 7));
  if (rule === 'monthly') {
    const next = new Date(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return toISODate(next);
  }
  return null;
}

export function activityOccursOnDate(activity: Activity, targetIso: string): boolean {
  if (!activity.due_date) return false;
  if (activity.due_date === targetIso) return true;
  if (activity.status === 'cancelada' || activity.repeat_rule === 'none') return false;
  if (targetIso < activity.due_date) return false;

  const base = parseISODate(activity.due_date);
  const target = parseISODate(targetIso);

  switch (activity.repeat_rule) {
    case 'daily':
      return true;
    case 'weekdays':
      return target.getDay() >= 1 && target.getDay() <= 5;
    case 'weekly':
      return target.getDay() === base.getDay();
    case 'monthly':
      return target.getDate() === base.getDate();
    default:
      return false;
  }
}

export function formatCurrentTime(now = new Date()): string {
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
