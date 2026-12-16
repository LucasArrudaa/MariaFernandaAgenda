import { Bell, Calendar, Check, Clock, Folder, Repeat } from 'lucide-react';
import { CONTEXT_MAP, PRIORITY_META, type Activity, type Project } from '../types';
import { formatCompactDate } from '../lib/dates';

interface ActivityCardProps {
  activity: Activity;
  project?: Project;
  onToggleComplete: (activity: Activity) => void;
  onSelect: (activity: Activity) => void;
}

export function ActivityCard({
  activity,
  project,
  onToggleComplete,
  onSelect,
}: ActivityCardProps) {
  const ctx = CONTEXT_MAP[activity.context];
  const pri = PRIORITY_META[activity.priority];
  const isDone = activity.status === 'concluida';
  const isCancelled = activity.status === 'cancelada';

  return (
    <div
      className={`group bg-white rounded-2xl border border-[#E6EDF5] px-3.5 py-3 shadow-[0_1px_3px_rgba(29,36,48,0.03)] hover:border-[#CFE0F0] transition flex items-start gap-3 ${
        isDone || isCancelled ? 'opacity-65' : ''
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleComplete(activity);
        }}
        aria-label={isDone ? 'Marcar como aberta' : 'Concluir atividade'}
        className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition ${
          isDone
            ? 'bg-[#5B8AB5] border-[#5B8AB5] text-white'
            : 'border-[#C5D3E2] hover:border-[#5B8AB5] bg-white'
        }`}
      >
        {isDone && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
      </button>

      <button
        type="button"
        onClick={() => onSelect(activity)}
        className="flex-1 min-w-0 text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-[14.5px] font-medium leading-snug text-[#1D2430] ${
              isDone || isCancelled ? 'line-through text-[#7A8797]' : ''
            }`}
          >
            {activity.title}
          </p>
          {activity.type === 'compromisso' && (
            <span className="shrink-0 text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#EAF1F8] text-[#3E6B94]">
              Compromisso
            </span>
          )}
        </div>

        {activity.description && (
          <p className="mt-1 text-[12.5px] text-[#7A8797] line-clamp-1">{activity.description}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: ctx.bg, color: ctx.text }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ctx.dot }} />
            {ctx.label}
          </span>

          {activity.due_date && (
            <span className="inline-flex items-center gap-1 text-[#6E7B8B] px-1.5 py-0.5 rounded-md bg-[#F4F7FB]">
              <Calendar className="w-3 h-3" />
              {formatCompactDate(activity.due_date)}
            </span>
          )}

          {activity.due_time && (
            <span className="inline-flex items-center gap-1 text-[#467199] px-1.5 py-0.5 rounded-md bg-[#EEF5FB] font-medium">
              <Clock className="w-3 h-3" />
              {activity.due_time}
            </span>
          )}

          {project && (
            <span className="inline-flex items-center gap-1 text-[#5E6D7E] px-1.5 py-0.5 rounded-md bg-[#F4F7FB]">
              <Folder className="w-3 h-3" />
              {project.name}
            </span>
          )}

          {activity.priority === 'alta' && (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-medium"
              style={{ backgroundColor: pri.bg, color: pri.text }}
            >
              Alta
            </span>
          )}

          {activity.repeat_rule !== 'none' && (
            <span className="inline-flex items-center text-[#7A8797]" title="Atividade recorrente">
              <Repeat className="w-3 h-3" />
            </span>
          )}

          {activity.reminders.length > 0 && (
            <span className="inline-flex items-center text-[#7A8797]" title="Com lembrete">
              <Bell className="w-3 h-3" />
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
