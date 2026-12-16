import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CONTEXTS, type Activity, type ContextType, type Project } from '../types';
import { TopBar } from './TopBar';
import { ActivityCard } from './ActivityCard';

type TaskFilterTab = 'abertas' | 'concluidas' | 'canceladas' | 'so_tarefas' | 'so_compromissos';

interface TasksViewProps {
  activities: Activity[];
  projects: Project[];
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onSelectActivity: (activity: Activity) => void;
  onToggleComplete: (activity: Activity) => void;
}

const FILTER_TABS: { id: TaskFilterTab; label: string }[] = [
  { id: 'abertas', label: 'Abertas' },
  { id: 'concluidas', label: 'Concluídas' },
  { id: 'canceladas', label: 'Canceladas' },
  { id: 'so_tarefas', label: 'Só tarefas' },
  { id: 'so_compromissos', label: 'Compromissos' },
];

export function TasksView({
  activities,
  projects,
  notificationCount,
  onOpenNotifications,
  onOpenProfile,
  onSelectActivity,
  onToggleComplete,
}: TasksViewProps) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<TaskFilterTab>('abertas');
  const [contextFilter, setContextFilter] = useState<ContextType | 'Todos'>('Todos');

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities
      .filter((a) => {
        if (q && !a.title.toLowerCase().includes(q) && !a.description.toLowerCase().includes(q)) {
          return false;
        }
        if (contextFilter !== 'Todos' && a.context !== contextFilter) return false;

        switch (activeFilter) {
          case 'abertas':
            return a.status === 'aberta';
          case 'concluidas':
            return a.status === 'concluida';
          case 'canceladas':
            return a.status === 'cancelada';
          case 'so_tarefas':
            return a.type === 'tarefa' && a.status === 'aberta';
          case 'so_compromissos':
            return a.type === 'compromisso' && a.status === 'aberta';
        }
      })
      .sort((a, b) => {
        if (a.due_date && b.due_date && a.due_date !== b.due_date) {
          return a.due_date.localeCompare(b.due_date);
        }
        if (a.due_date && !b.due_date) return -1;
        if (!a.due_date && b.due_date) return 1;
        return b.created_at.localeCompare(a.created_at);
      });
  }, [activities, query, activeFilter, contextFilter]);

  return (
    <div className="flex flex-col min-h-full pb-28 lg:pb-10">
      <TopBar
        title="Tarefas"
        notificationCount={notificationCount}
        onOpenNotifications={onOpenNotifications}
        onOpenProfile={onOpenProfile}
      />

      <div className="px-5 sm:px-8 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C98A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título"
            className="w-full h-11 pl-10 pr-9 rounded-2xl bg-white border border-[#E6EDF5] text-[14px] text-[#1D2430] placeholder:text-[#9AA6B5] focus:outline-none focus:border-[#9FC1E0] focus:ring-2 focus:ring-[#E5EFF8] transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C98A8] hover:text-[#1D2430]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-medium transition ${
                  active
                    ? 'bg-[#1D2430] text-white shadow-[0_2px_8px_rgba(29,36,48,0.12)]'
                    : 'bg-white text-[#5E6D7E] border border-[#E6EDF5] hover:border-[#C9DEF0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setContextFilter('Todos')}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition ${
              contextFilter === 'Todos'
                ? 'bg-[#EAF1F8] text-[#365878]'
                : 'text-[#7A8797] hover:bg-white'
            }`}
          >
            Todos os contextos
          </button>
          {CONTEXTS.map((ctx) => (
            <button
              key={ctx.id}
              type="button"
              onClick={() => setContextFilter(ctx.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition ${
                contextFilter === ctx.id
                  ? 'bg-[#EAF1F8] text-[#365878]'
                  : 'text-[#7A8797] hover:bg-white'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ctx.dot }} />
              {ctx.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center py-20 animate-fade-in">
          <h2 className="text-[15.5px] font-semibold text-[#1D2430]">
            {activeFilter === 'abertas'
              ? 'Nenhuma tarefa em aberto'
              : activeFilter === 'concluidas'
                ? 'Nenhuma tarefa concluída'
                : activeFilter === 'canceladas'
                  ? 'Nenhuma tarefa cancelada'
                  : 'Nenhuma atividade encontrada'}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#6E7B8B]">
            {query
              ? 'Tente buscar por outro termo ou limpar os filtros.'
              : 'Use o botão + para criar uma tarefa.'}
          </p>
        </div>
      ) : (
        <div className="px-5 sm:px-8 mt-4 grid grid-cols-1 md:grid-cols-2 gap-2.5 animate-fade-in">
          {filtered.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              project={activity.project_id ? projectMap[activity.project_id] : undefined}
              onToggleComplete={onToggleComplete}
              onSelect={onSelectActivity}
            />
          ))}
        </div>
      )}
    </div>
  );
}
