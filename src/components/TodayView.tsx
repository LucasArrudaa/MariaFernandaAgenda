import { useMemo, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { CONTEXTS, type Activity, type ContextType, type Project } from '../types';
import { activityOccursOnDate, formatHeaderDate, getGreeting, toISODate } from '../lib/dates';
import { TopBar } from './TopBar';
import { ActivityCard } from './ActivityCard';

interface TodayViewProps {
  activities: Activity[];
  projects: Project[];
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onOpenNewActivity: (defaults?: Partial<Activity>) => void;
  onSelectActivity: (activity: Activity) => void;
  onToggleComplete: (activity: Activity) => void;
}

export function TodayView({
  activities,
  projects,
  notificationCount,
  onOpenNotifications,
  onOpenProfile,
  onOpenNewActivity,
  onSelectActivity,
  onToggleComplete,
}: TodayViewProps) {
  const [contextFilter, setContextFilter] = useState<ContextType | 'Todos'>('Todos');
  const today = new Date();
  const todayIso = toISODate(today);

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects]
  );

  const { overdue, todayOpen, todayDone } = useMemo(() => {
    const filtered = activities.filter((a) => {
      if (a.status === 'cancelada') return false;
      if (contextFilter !== 'Todos' && a.context !== contextFilter) return false;
      return true;
    });

    const overdueList: Activity[] = [];
    const openTodayList: Activity[] = [];
    const doneTodayList: Activity[] = [];

    for (const a of filtered) {
      const occursToday = activityOccursOnDate(a, todayIso);
      const completedToday =
        a.status === 'concluida' && a.completed_at && a.completed_at.slice(0, 10) === todayIso;

      if (a.status === 'concluida') {
        if (occursToday || completedToday) doneTodayList.push(a);
      } else if (occursToday) {
        openTodayList.push(a);
      } else if (a.due_date && a.due_date < todayIso) {
        overdueList.push(a);
      }
    }

    const sortByTime = (a: Activity, b: Activity) => {
      if (a.due_time && b.due_time) return a.due_time.localeCompare(b.due_time);
      if (a.due_time) return -1;
      if (b.due_time) return 1;
      return b.created_at.localeCompare(a.created_at);
    };

    return {
      overdue: overdueList.sort(sortByTime),
      todayOpen: openTodayList.sort(sortByTime),
      todayDone: doneTodayList.sort(sortByTime),
    };
  }, [activities, contextFilter, todayIso]);

  const totalToday = todayOpen.length + todayDone.length;
  const progress = totalToday > 0 ? Math.round((todayDone.length / totalToday) * 100) : 0;
  const hasAnyItem = overdue.length > 0 || todayOpen.length > 0 || todayDone.length > 0;

  return (
    <div className="flex flex-col min-h-full pb-28 lg:pb-10">
      <TopBar
        title={`${getGreeting(today)}, Maria Fernanda`}
        subtitle={formatHeaderDate(today)}
        notificationCount={notificationCount}
        onOpenNotifications={onOpenNotifications}
        onOpenProfile={onOpenProfile}
      />

      {activities.length > 0 && (
        <div className="px-5 sm:px-8 mt-1 space-y-3">
          {totalToday > 0 && (
            <div className="bg-white rounded-2xl border border-[#E6EDF5] px-4 py-3 shadow-[0_1px_3px_rgba(29,36,48,0.03)]">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#365878] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#5B8AB5]" />
                  Progresso de hoje
                </span>
                <span className="text-[#6E7B8B] font-medium">
                  {todayDone.length} de {totalToday} ({progress}%)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#EAF1F8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#5B8AB5] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setContextFilter('Todos')}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition ${
                contextFilter === 'Todos'
                  ? 'bg-[#1D2430] text-white'
                  : 'bg-white text-[#5E6D7E] border border-[#E6EDF5] hover:border-[#C9DEF0]'
              }`}
            >
              Todos
            </button>
            {CONTEXTS.map((ctx) => {
              const active = contextFilter === ctx.id;
              return (
                <button
                  key={ctx.id}
                  type="button"
                  onClick={() => setContextFilter(ctx.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition ${
                    active
                      ? 'bg-[#1D2430] text-white'
                      : 'bg-white text-[#5E6D7E] border border-[#E6EDF5] hover:border-[#C9DEF0]'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: active ? '#9FC1E0' : ctx.dot }}
                  />
                  {ctx.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!hasAnyItem ? (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center py-16 animate-fade-in">
          <h2 className="text-[16px] font-semibold text-[#1D2430]">
            {activities.length === 0
              ? 'Comece pela primeira atividade'
              : 'Tudo tranquilo por hoje'}
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#6E7B8B] max-w-[270px]">
            {activities.length === 0
              ? 'Tarefas e compromissos que você criar aparecem aqui, organizados pelo dia.'
              : 'Você não tem pendências abertas para hoje neste filtro. Aproveite o dia ou crie algo novo.'}
          </p>
          <button
            type="button"
            onClick={() => onOpenNewActivity({ due_date: todayIso })}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D2430] text-white text-[13.5px] font-medium shadow-[0_6px_16px_rgba(29,36,48,0.16)] hover:bg-[#2B3547] active:scale-[0.98] transition"
          >
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            Nova atividade
          </button>
        </div>
      ) : (
        <div className="px-5 sm:px-8 mt-4 space-y-6 animate-fade-in">
          {overdue.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[12px] font-semibold uppercase tracking-wider text-[#B45353]">
                  Atrasadas ({overdue.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {overdue.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    project={activity.project_id ? projectMap[activity.project_id] : undefined}
                    onToggleComplete={onToggleComplete}
                    onSelect={onSelectActivity}
                  />
                ))}
              </div>
            </section>
          )}

          {todayOpen.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[12px] font-semibold uppercase tracking-wider text-[#6E7B8B]">
                  Para hoje ({todayOpen.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {todayOpen.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    project={activity.project_id ? projectMap[activity.project_id] : undefined}
                    onToggleComplete={onToggleComplete}
                    onSelect={onSelectActivity}
                  />
                ))}
              </div>
            </section>
          )}

          {todayDone.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[12px] font-semibold uppercase tracking-wider text-[#8C98A8]">
                  Concluídas ({todayDone.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {todayDone.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    project={activity.project_id ? projectMap[activity.project_id] : undefined}
                    onToggleComplete={onToggleComplete}
                    onSelect={onSelectActivity}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
