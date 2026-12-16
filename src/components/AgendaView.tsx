import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  CONTEXT_MAP,
  type Activity,
  type AgendaViewMode,
  type Project,
} from '../types';
import {
  activityOccursOnDate,
  addDays,
  formatCurrentTime,
  formatHeaderDate,
  formatMonthYear,
  formatWeekRange,
  getMonthGrid,
  isSameDay,
  isToday,
  toISODate,
  WEEKDAYS_SHORT,
} from '../lib/dates';
import { TopBar } from './TopBar';
import { ActivityCard } from './ActivityCard';

interface AgendaViewProps {
  activities: Activity[];
  projects: Project[];
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onOpenNewActivity: (defaults?: Partial<Activity>) => void;
  onSelectActivity: (activity: Activity) => void;
  onToggleComplete: (activity: Activity) => void;
}

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 06:00 to 23:00
const HOUR_HEIGHT = 56;

export function AgendaView({
  activities,
  projects,
  notificationCount,
  onOpenNotifications,
  onOpenProfile,
  onOpenNewActivity,
  onSelectActivity,
  onToggleComplete,
}: AgendaViewProps) {
  const [mode, setMode] = useState<AgendaViewMode>('dia');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [now, setNow] = useState<Date>(() => new Date());
  const [isWide, setIsWide] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsWide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const weekSpan = isWide ? 7 : 3;

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects]
  );

  const visibleDays = useMemo(() => {
    if (mode === 'dia') return [selectedDate];
    if (mode === 'semana') {
      return Array.from({ length: weekSpan }, (_, i) => addDays(selectedDate, i));
    }
    return [];
  }, [mode, selectedDate, weekSpan]);

  const monthCells = useMemo(() => getMonthGrid(selectedDate), [selectedDate]);

  const handleNavigate = (dir: -1 | 1) => {
    if (mode === 'dia') {
      setSelectedDate((d) => addDays(d, dir));
    } else if (mode === 'semana') {
      setSelectedDate((d) => addDays(d, dir * weekSpan));
    } else {
      setSelectedDate((d) => new Date(d.getFullYear(), d.getMonth() + dir, 1));
    }
  };

  const rangeLabel =
    mode === 'dia'
      ? formatHeaderDate(selectedDate)
      : mode === 'semana'
        ? formatWeekRange(selectedDate, weekSpan)
        : formatMonthYear(selectedDate);

  const nowMinutesFromStart = (now.getHours() - HOURS[0]) * 60 + now.getMinutes();
  const showNowLine = nowMinutesFromStart >= 0 && nowMinutesFromStart <= HOURS.length * 60;
  const nowTopPx = (nowMinutesFromStart / 60) * HOUR_HEIGHT;

  const selectedIso = toISODate(selectedDate);
  const selectedDayActivities = useMemo(
    () =>
      activities
        .filter((a) => a.status !== 'cancelada' && activityOccursOnDate(a, selectedIso))
        .sort((a, b) => (a.due_time || '99:99').localeCompare(b.due_time || '99:99')),
    [activities, selectedIso]
  );

  return (
    <div className="flex flex-col min-h-full pb-28 lg:pb-10">
      <TopBar
        title="Agenda"
        notificationCount={notificationCount}
        onOpenNotifications={onOpenNotifications}
        onOpenProfile={onOpenProfile}
      />

      {/* Segmented control: Dia | Semana | Mês */}
      <div className="px-5 sm:px-8 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#EEF3F9] border border-[#E2ECF6] sm:w-[300px]">
          {(
            [
              { id: 'dia', label: 'Dia' },
              { id: 'semana', label: 'Semana' },
              { id: 'mes', label: 'Mês' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`py-1.5 rounded-xl text-[13px] font-medium transition ${
                mode === item.id
                  ? 'bg-white text-[#1D2430] shadow-[0_1px_4px_rgba(29,36,48,0.08)]'
                  : 'text-[#6E7B8B] hover:text-[#1D2430]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Date navigation bar */}
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => handleNavigate(-1)}
              aria-label="Anterior"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5E6D7E] hover:bg-white active:scale-95 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[13.5px] font-medium text-[#1D2430] truncate">{rangeLabel}</span>
            <button
              type="button"
              onClick={() => handleNavigate(1)}
              aria-label="Próximo"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5E6D7E] hover:bg-white active:scale-95 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSelectedDate(new Date())}
            className="shrink-0 px-3 py-1 rounded-full bg-white border border-[#E6EDF5] text-[12px] font-medium text-[#365878] hover:border-[#C9DEF0] active:scale-95 transition"
          >
            Hoje
          </button>
        </div>
        </div>
      </div>

      {/* Month View */}
      {mode === 'mes' && (
        <div className="px-5 sm:px-8 mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-in">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6EDF5] p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(29,36,48,0.03)]">
            <div className="grid grid-cols-7 mb-2">
              {WEEKDAYS_SHORT.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] font-medium text-[#8C98A8] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1.5">
              {monthCells.map(({ date, inMonth }) => {
                const iso = toISODate(date);
                const selected = isSameDay(date, selectedDate);
                const todayCell = isToday(date);
                const dayItems = activities.filter(
                  (a) => a.status !== 'cancelada' && activityOccursOnDate(a, iso)
                );

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(date)}
                    className="flex flex-col items-center justify-center py-1 rounded-xl transition"
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-[13.5px] font-medium transition ${
                        selected
                          ? 'bg-[#1D2430] text-white'
                          : todayCell
                            ? 'bg-[#E5EFF8] text-[#365878] font-semibold'
                            : inMonth
                              ? 'text-[#1D2430] hover:bg-[#F2F7FC]'
                              : 'text-[#C2CCD8]'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    <div className="h-1.5 mt-0.5 flex items-center gap-0.5">
                      {dayItems.slice(0, 3).map((item) => (
                        <span
                          key={item.id}
                          className="w-1 h-1 rounded-full"
                          style={{ backgroundColor: CONTEXT_MAP[item.context].dot }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[12.5px] font-semibold text-[#5E6D7E]">
                {formatHeaderDate(selectedDate)}
              </h2>
              <button
                type="button"
                onClick={() => onOpenNewActivity({ due_date: selectedIso })}
                className="text-[12px] font-medium text-[#467199] hover:underline"
              >
                + Adicionar neste dia
              </button>
            </div>
            {selectedDayActivities.length === 0 ? (
              <div className="bg-white/70 rounded-2xl border border-dashed border-[#D7E3F0] py-8 text-center text-[13px] text-[#7A8797]">
                Nenhuma atividade agendada para este dia.
              </div>
            ) : (
              selectedDayActivities.map((act) => (
                <ActivityCard
                  key={act.id}
                  activity={act}
                  project={act.project_id ? projectMap[act.project_id] : undefined}
                  onToggleComplete={onToggleComplete}
                  onSelect={onSelectActivity}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* Day & Week Timeline View */}
      {mode !== 'mes' && (
        <div className="mt-4 px-3 sm:px-8 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E6EDF5] overflow-hidden shadow-[0_1px_3px_rgba(29,36,48,0.03)]">
            {/* Day headers */}
            <div
              className="grid border-b border-[#EDF2F7] py-2.5 bg-[#FAFBFD]"
              style={{
                gridTemplateColumns: `54px repeat(${visibleDays.length}, minmax(0, 1fr))`,
              }}
            >
              <div />
              {visibleDays.map((day) => {
                const todayFlag = isToday(day);
                return (
                  <div key={toISODate(day)} className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-medium text-[#8C98A8]">
                      {WEEKDAYS_SHORT[day.getDay()]}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-[14px] font-semibold ${
                        todayFlag ? 'bg-[#1D2430] text-white' : 'text-[#1D2430]'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* All-day / untimed strip */}
            <div
              className="grid border-b border-[#EDF2F7] min-h-[42px] bg-[#FCFDFE]"
              style={{
                gridTemplateColumns: `54px repeat(${visibleDays.length}, minmax(0, 1fr))`,
              }}
            >
              <div className="text-[10px] text-[#9AA6B5] flex items-center justify-center px-1 text-center leading-tight">
                Sem hora
              </div>
              {visibleDays.map((day) => {
                const iso = toISODate(day);
                const untimed = activities.filter(
                  (a) =>
                    a.status !== 'cancelada' && !a.due_time && activityOccursOnDate(a, iso)
                );
                return (
                  <div
                    key={iso}
                    className="border-l border-[#F0F4F8] p-1 flex flex-col gap-1 justify-center"
                  >
                    {untimed.map((act) => {
                      const ctx = CONTEXT_MAP[act.context];
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => onSelectActivity(act)}
                          className={`text-left text-[11px] font-medium px-2 py-1 rounded-lg truncate transition ${
                            act.status === 'concluida' ? 'line-through opacity-55' : ''
                          }`}
                          style={{ backgroundColor: ctx.bg, color: ctx.text }}
                        >
                          {act.title}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Hourly timeline */}
            <div className="relative">
              {HOURS.map((hour) => {
                const label = `${String(hour).padStart(2, '0')}:00`;
                return (
                  <div
                    key={hour}
                    className="grid"
                    style={{
                      height: `${HOUR_HEIGHT}px`,
                      gridTemplateColumns: `54px repeat(${visibleDays.length}, minmax(0, 1fr))`,
                    }}
                  >
                    <div className="pr-2 pt-0.5 text-right text-[11px] text-[#9AA6B5] select-none -mt-2">
                      {label}
                    </div>
                    {visibleDays.map((day) => {
                      const iso = toISODate(day);
                      const slotItems = activities.filter((a) => {
                        if (a.status === 'cancelada' || !a.due_time) return false;
                        if (!activityOccursOnDate(a, iso)) return false;
                        const h = parseInt(a.due_time.split(':')[0] || '-1', 10);
                        return h === hour;
                      });

                      return (
                        <div
                          key={iso}
                          onClick={() =>
                            onOpenNewActivity({
                              due_date: iso,
                              due_time: label,
                              type: 'compromisso',
                            })
                          }
                          className="border-t border-l border-[#F0F4F8] px-1 py-0.5 relative cursor-pointer hover:bg-[#F7FAFE] transition"
                        >
                          {slotItems.map((act) => {
                            const ctx = CONTEXT_MAP[act.context];
                            return (
                              <button
                                key={act.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectActivity(act);
                                }}
                                className={`w-full text-left rounded-lg px-2 py-1 mb-0.5 border-l-[3px] shadow-[0_1px_2px_rgba(29,36,48,0.04)] transition ${
                                  act.status === 'concluida' ? 'opacity-55 line-through' : ''
                                }`}
                                style={{
                                  backgroundColor: ctx.bg,
                                  borderLeftColor: ctx.dot,
                                  color: ctx.text,
                                }}
                              >
                                <div className="text-[11px] font-semibold truncate">
                                  {act.due_time} · {act.title}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {/* Current time indicator pill + line (matching video!) */}
              {showNowLine && visibleDays.some((d) => isToday(d)) && (
                <div
                  className="absolute inset-x-0 pointer-events-none flex items-center z-10"
                  style={{ top: `${nowTopPx}px` }}
                >
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#1D2430] text-white text-[10px] font-semibold tabular-nums shadow-sm">
                    {formatCurrentTime(now)}
                  </span>
                  <div className="flex-1 h-[1.5px] bg-[#1D2430]/75" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
