import {
  Bell,
  CalendarDays,
  Cloud,
  CloudOff,
  FolderKanban,
  Home,
  ListChecks,
  Plus,
} from 'lucide-react';
import { CONTEXTS, type Activity, type TabId } from '../types';

interface SidebarProps {
  activeTab: TabId;
  activities: Activity[];
  notificationCount: number;
  isCloudSynced: boolean;
  email?: string | null;
  onChangeTab: (tab: TabId) => void;
  onOpenNewActivity: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'hoje', label: 'Hoje', icon: Home },
  { id: 'tarefas', label: 'Tarefas', icon: ListChecks },
  { id: 'agenda', label: 'Agenda', icon: CalendarDays },
  { id: 'projetos', label: 'Projetos', icon: FolderKanban },
];

export function Sidebar({
  activeTab,
  activities,
  notificationCount,
  isCloudSynced,
  email,
  onChangeTab,
  onOpenNewActivity,
  onOpenNotifications,
  onOpenProfile,
}: SidebarProps) {
  const openCount = activities.filter((a) => a.status === 'aberta').length;

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:shrink-0 h-dvh sticky top-0 bg-white border-r border-[#E6EDF5] px-4 py-6 justify-between select-none">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white to-[#EAF1F8] border border-[#D4E3F1] flex flex-col items-center justify-center shadow-[0_2px_8px_rgba(91,138,181,0.12)]">
              <span className="font-editorial text-[16px] leading-none text-[#243447] tracking-[-0.03em]">
                MF
              </span>
              <span className="w-1 h-1 rounded-full bg-[#5B8AB5] mt-0.5" />
            </div>
            <div>
              <p className="font-editorial text-[19px] leading-tight text-[#1D2430]">
                Maria Fernanda
              </p>
              <p className="text-[11px] text-[#7A8797]">Organização pessoal</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notificações"
            className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#5A6778] hover:bg-[#EAF1F8] transition"
          >
            <Bell className="w-4 h-4" strokeWidth={1.8} />
            {notificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5B8AB5] ring-2 ring-white" />
            )}
          </button>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onOpenNewActivity}
          className="w-full h-11 rounded-2xl bg-[#1D2430] text-white text-[13.5px] font-medium shadow-[0_6px_16px_rgba(29,36,48,0.14)] hover:bg-[#2B3547] active:scale-[0.99] transition flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          Nova atividade
        </button>

        {/* Nav items */}
        <nav aria-label="Navegação lateral" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[14px] transition ${
                  active
                    ? 'bg-[#EAF1F8] text-[#1D2430] font-semibold'
                    : 'text-[#5E6D7E] hover:bg-[#F5F8FC] hover:text-[#1D2430] font-medium'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] ${active ? 'text-[#3E6B94]' : 'text-[#8C98A8]'}`}
                    strokeWidth={active ? 2.1 : 1.75}
                  />
                  {item.label}
                </span>
                {item.id === 'tarefas' && openCount > 0 && (
                  <span className="text-[11.5px] px-2 py-0.5 rounded-full bg-white text-[#467199] font-semibold border border-[#DCE9F5]">
                    {openCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Context summary */}
        <div className="pt-3 border-t border-[#F0F4F8] px-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA6B5] mb-2.5">
            Contextos
          </p>
          <div className="space-y-1.5">
            {CONTEXTS.map((ctx) => {
              const count = activities.filter(
                (a) => a.status === 'aberta' && a.context === ctx.id
              ).length;
              return (
                <div
                  key={ctx.id}
                  className="flex items-center justify-between py-1 text-[13px] text-[#5E6D7E]"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: ctx.dot }}
                    />
                    {ctx.label}
                  </span>
                  <span className="text-[12px] text-[#9AA6B5] tabular-nums">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer profile card */}
      <button
        type="button"
        onClick={onOpenProfile}
        className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#F7F9FC] border border-[#E6EDF5] hover:border-[#C9DEF0] transition text-left"
      >
        <div className="w-9 h-9 rounded-full bg-[#E5EFF8] border border-[#CFE0F0] text-[#365878] font-editorial text-[14px] flex items-center justify-center shrink-0">
          MF
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-[#1D2430] truncate">Maria Fernanda</p>
          <p className="text-[11px] text-[#6E7B8B] flex items-center gap-1 truncate">
            {isCloudSynced ? (
              <>
                <Cloud className="w-3 h-3 text-[#5B8AB5] shrink-0" />
                <span className="truncate">{email || 'Sincronizado'}</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3 h-3 text-[#8C98A8] shrink-0" />
                <span>Modo local</span>
              </>
            )}
          </p>
        </div>
      </button>
    </aside>
  );
}
