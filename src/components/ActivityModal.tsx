import { useEffect, useState } from 'react';
import { Ban, ChevronDown, ChevronUp, Trash2, X } from 'lucide-react';
import {
  CONTEXTS,
  REMINDER_OPTIONS,
  REPEAT_OPTIONS,
  type Activity,
  type ActivityType,
  type ContextType,
  type Priority,
  type Project,
  type RepeatRule,
} from '../types';
import type { NewActivityInput } from '../hooks/useAppData';
import { toISODate } from '../lib/dates';

interface ActivityModalProps {
  open: boolean;
  editingActivity: Activity | null;
  defaults?: Partial<Activity>;
  projects: Project[];
  onClose: () => void;
  onSave: (input: NewActivityInput, editingId?: string) => Promise<void>;
  onCancelActivity?: (id: string) => Promise<void>;
  onDeleteActivity?: (id: string) => Promise<void>;
}

export function ActivityModal({
  open,
  editingActivity,
  defaults,
  projects,
  onClose,
  onSave,
  onCancelActivity,
  onDeleteActivity,
}: ActivityModalProps) {
  const [type, setType] = useState<ActivityType>('tarefa');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<string>('');
  const [dueTime, setDueTime] = useState<string>('');
  const [context, setContext] = useState<ContextType>('Faculdade');
  const [projectId, setProjectId] = useState<string>('');
  const [showMore, setShowMore] = useState(false);
  const [priority, setPriority] = useState<Priority>('media');
  const [repeatRule, setRepeatRule] = useState<RepeatRule>('none');
  const [reminders, setReminders] = useState<string[]>(['15 min antes']);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingActivity) {
      setType(editingActivity.type);
      setTitle(editingActivity.title);
      setDueDate(editingActivity.due_date ?? '');
      setDueTime(editingActivity.due_time ?? '');
      setContext(editingActivity.context);
      setProjectId(editingActivity.project_id ?? '');
      setPriority(editingActivity.priority);
      setRepeatRule(editingActivity.repeat_rule);
      setReminders(editingActivity.reminders ?? []);
      setDescription(editingActivity.description ?? '');
      setShowMore(
        Boolean(
          editingActivity.description ||
            editingActivity.priority !== 'media' ||
            editingActivity.repeat_rule !== 'none' ||
            (editingActivity.reminders && editingActivity.reminders.length > 0)
        )
      );
    } else {
      setType(defaults?.type ?? 'tarefa');
      setTitle('');
      setDueDate(defaults?.due_date ?? toISODate(new Date()));
      setDueTime(defaults?.due_time ?? '');
      setContext(defaults?.context ?? 'Faculdade');
      setProjectId(defaults?.project_id ?? '');
      setPriority('media');
      setRepeatRule('none');
      setReminders(['15 min antes']);
      setDescription('');
      setShowMore(false);
    }
  }, [open, editingActivity, defaults]);

  if (!open) return null;

  const activeProjects = projects.filter((p) => !p.archived || p.id === projectId);

  const handleAddReminder = (value: string) => {
    if (!value) return;
    setReminders((prev) => (prev.includes(value) ? prev : [...prev, value]));
  };

  const handleRemoveReminder = (value: string) => {
    setReminders((prev) => prev.filter((r) => r !== value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onSave(
        {
          type,
          title: title.trim(),
          description: description.trim(),
          due_date: dueDate || null,
          due_time: dueTime || null,
          context,
          project_id: projectId || null,
          priority,
          repeat_rule: repeatRule,
          reminders,
        },
        editingActivity?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2430]/35 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-2 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[90dvh] bg-white rounded-[28px] shadow-[0_20px_50px_rgba(29,36,48,0.22)] flex flex-col overflow-hidden animate-sheet-up"
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-[#F0F4F8]">
          <h2 className="text-[17px] font-semibold text-[#1D2430]">
            {editingActivity ? 'Editar atividade' : 'Nova atividade'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A8797] hover:bg-[#F2F7FC] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form id="activity-form" onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {/* Segmented Tarefa | Compromisso */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F2F6FB] border border-[#E5EEF7]">
            <button
              type="button"
              onClick={() => setType('tarefa')}
              className={`py-2 rounded-xl text-[13.5px] font-medium transition ${
                type === 'tarefa'
                  ? 'bg-white text-[#1D2430] shadow-[0_1px_4px_rgba(29,36,48,0.08)]'
                  : 'text-[#6E7B8B]'
              }`}
            >
              Tarefa
            </button>
            <button
              type="button"
              onClick={() => setType('compromisso')}
              className={`py-2 rounded-xl text-[13.5px] font-medium transition ${
                type === 'compromisso'
                  ? 'bg-white text-[#1D2430] shadow-[0_1px_4px_rgba(29,36,48,0.08)]'
                  : 'text-[#6E7B8B]'
              }`}
            >
              Compromisso
            </button>
          </div>

          {/* Título */}
          <div>
            <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">Título</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'tarefa' ? 'O que precisa ser feito?' : 'Qual é o compromisso?'
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[14px] text-[#1D2430] placeholder:text-[#9AA6B5] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
            />
          </div>

          {/* Vencimento + Horário */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                Vencimento (opcional)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[13.5px] text-[#1D2430] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                Horário (opcional)
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[13.5px] text-[#1D2430] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
              />
            </div>
          </div>

          {/* Contexto */}
          <div>
            <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
              Contexto
            </label>
            <div className="flex flex-wrap gap-2">
              {CONTEXTS.map((ctx) => {
                const selected = context === ctx.id;
                return (
                  <button
                    key={ctx.id}
                    type="button"
                    onClick={() => setContext(ctx.id)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-[13px] font-medium transition"
                    style={
                      selected
                        ? {
                            backgroundColor: ctx.bg,
                            borderColor: ctx.border,
                            color: ctx.text,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E6EDF5',
                            color: '#5E6D7E',
                          }
                    }
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: ctx.dot }}
                    />
                    {ctx.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Projeto (opcional) */}
          <div>
            <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
              Projeto (opcional)
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[13.5px] text-[#1D2430] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
            >
              <option value="">Nenhum</option>
              {activeProjects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name} ({proj.context})
                </option>
              ))}
            </select>
          </div>

          {/* Mais opções (collapsible, exact style from video) */}
          <div className="border-t border-[#F0F4F8] pt-3">
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="w-full flex items-center justify-between text-left py-1"
            >
              <div>
                <p className="text-[13.5px] font-medium text-[#1D2430]">Mais opções</p>
                <p className="text-[11.5px] text-[#8C98A8]">
                  Descrição, prioridade, repetições e lembretes
                </p>
              </div>
              {showMore ? (
                <ChevronUp className="w-4 h-4 text-[#7A8797]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#7A8797]" />
              )}
            </button>

            {showMore && (
              <div className="mt-4 space-y-4 animate-fade-in">
                {/* Prioridade */}
                <div>
                  <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                    Prioridade
                  </label>
                  <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#F2F6FB] border border-[#E5EEF7]">
                    {(
                      [
                        { id: 'baixa', label: 'Baixa' },
                        { id: 'media', label: 'Média' },
                        { id: 'alta', label: 'Alta' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPriority(p.id)}
                        className={`py-1.5 rounded-xl text-[13px] font-medium transition ${
                          priority === p.id
                            ? 'bg-white text-[#1D2430] shadow-[0_1px_4px_rgba(29,36,48,0.08)]'
                            : 'text-[#6E7B8B]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Repetição */}
                <div>
                  <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                    Repetição
                  </label>
                  <select
                    value={repeatRule}
                    onChange={(e) => setRepeatRule(e.target.value as RepeatRule)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[13.5px] text-[#1D2430] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
                  >
                    {REPEAT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Lembretes */}
                <div>
                  <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                    Lembretes
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {reminders.map((rem) => (
                      <span
                        key={rem}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF1F8] text-[#365878] text-[12.5px] font-medium"
                      >
                        {rem}
                        <button
                          type="button"
                          onClick={() => handleRemoveReminder(rem)}
                          aria-label={`Remover lembrete ${rem}`}
                          className="hover:text-[#1D2430]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}

                    <select
                      value=""
                      onChange={(e) => handleAddReminder(e.target.value)}
                      className="h-9 px-3 rounded-full bg-[#F8FAFD] border border-[#E2ECF6] text-[12.5px] text-[#5E6D7E] focus:outline-none focus:border-[#5B8AB5]"
                    >
                      <option value="">Adicionar lembrete</option>
                      {REMINDER_OPTIONS.filter((r) => !reminders.includes(r)).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Descrição */}
                <div>
                  <label className="block text-[12.5px] font-medium text-[#5E6D7E] mb-1.5">
                    Descrição
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detalhes, links ou observações..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[13.5px] text-[#1D2430] placeholder:text-[#9AA6B5] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#F0F4F8] bg-[#FAFBFD] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {editingActivity && onCancelActivity && editingActivity.status === 'aberta' && (
              <button
                type="button"
                onClick={async () => {
                  await onCancelActivity(editingActivity.id);
                  onClose();
                }}
                title="Marcar como cancelada"
                className="p-2 rounded-full text-[#7A8797] hover:text-[#B45353] hover:bg-[#FDECEC] transition"
              >
                <Ban className="w-4 h-4" />
              </button>
            )}
            {editingActivity && onDeleteActivity && (
              <button
                type="button"
                onClick={async () => {
                  await onDeleteActivity(editingActivity.id);
                  onClose();
                }}
                title="Excluir atividade"
                className="p-2 rounded-full text-[#7A8797] hover:text-[#B44444] hover:bg-[#FDECEC] transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-[13.5px] font-medium text-[#5E6D7E] hover:bg-[#EEF3F9] transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="activity-form"
              disabled={saving || !title.trim()}
              className="px-5 py-2.5 rounded-full bg-[#1D2430] text-white text-[13.5px] font-medium shadow-[0_4px_14px_rgba(29,36,48,0.18)] hover:bg-[#2B3547] disabled:opacity-50 active:scale-[0.98] transition"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
