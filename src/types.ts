export type ContextType = 'Faculdade' | 'Igreja' | 'Pessoal' | 'Trabalho';
export type ActivityType = 'tarefa' | 'compromisso';
export type Priority = 'baixa' | 'media' | 'alta';
export type RepeatRule = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';
export type ActivityStatus = 'aberta' | 'concluida' | 'cancelada';
export type TabId = 'hoje' | 'tarefas' | 'agenda' | 'projetos';
export type AgendaViewMode = 'dia' | 'semana' | 'mes';

export interface Project {
  id: string;
  name: string;
  context: ContextType;
  description: string;
  archived: boolean;
  created_at: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  due_date: string | null; // YYYY-MM-DD
  due_time: string | null; // HH:MM
  context: ContextType;
  project_id: string | null;
  priority: Priority;
  repeat_rule: RepeatRule;
  reminders: string[]; // e.g. ["15 min antes", "1 hora antes"]
  status: ActivityStatus;
  completed_at: string | null;
  created_at: string;
}

export const CONTEXTS: {
  id: ContextType;
  label: string;
  dot: string;
  bg: string;
  border: string;
  text: string;
}[] = [
  {
    id: 'Faculdade',
    label: 'Faculdade',
    dot: '#5B8AB5',
    bg: '#EAF1F8',
    border: '#B8D2EA',
    text: '#365878',
  },
  {
    id: 'Igreja',
    label: 'Igreja',
    dot: '#7C8EC4',
    bg: '#EEF1FA',
    border: '#C6D0ED',
    text: '#46578A',
  },
  {
    id: 'Pessoal',
    label: 'Pessoal',
    dot: '#6A9B8E',
    bg: '#EAF4F1',
    border: '#BAD9D0',
    text: '#386358',
  },
  {
    id: 'Trabalho',
    label: 'Trabalho',
    dot: '#486581',
    bg: '#E9EEF4',
    border: '#BCCAD8',
    text: '#2F465C',
  },
];

export const CONTEXT_MAP = Object.fromEntries(
  CONTEXTS.map((c) => [c.id, c])
) as Record<ContextType, (typeof CONTEXTS)[number]>;

export const REPEAT_OPTIONS: { value: RepeatRule; label: string }[] = [
  { value: 'none', label: 'Não se repete' },
  { value: 'daily', label: 'Todos os dias' },
  { value: 'weekdays', label: 'Dias úteis (seg a sex)' },
  { value: 'weekly', label: 'Toda semana' },
  { value: 'monthly', label: 'Todo mês' },
];

export const REMINDER_OPTIONS = [
  'Na hora',
  '15 min antes',
  '30 min antes',
  '1 hora antes',
  '1 dia antes',
];

export const PRIORITY_META: Record<
  Priority,
  { label: string; bg: string; text: string; dot: string }
> = {
  baixa: { label: 'Baixa', bg: '#F1F5F9', text: '#5B6B7F', dot: '#94A3B8' },
  media: { label: 'Média', bg: '#EAF1F8', text: '#3E6B94', dot: '#5B8AB5' },
  alta: { label: 'Alta', bg: '#FDECEC', text: '#B44444', dot: '#D66565' },
};
