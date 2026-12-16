import { CalendarDays, FolderKanban, Home, ListChecks, Plus } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  onOpenNewActivity: () => void;
}

export function BottomNav({ activeTab, onChangeTab, onOpenNewActivity }: BottomNavProps) {
  const navBtnClass = (tab: TabId) =>
    `flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl transition ${
      activeTab === tab ? 'text-[#1D2430]' : 'text-[#8C98A8] hover:text-[#4E5B6B]'
    }`;

  return (
    <nav
      aria-label="Navegação principal"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/92 backdrop-blur-xl border-t border-[#E6EDF5] pb-safe px-3 pt-1.5 shadow-[0_-6px_24px_rgba(29,36,48,0.04)]"
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 items-end">
        <button type="button" onClick={() => onChangeTab('hoje')} className={navBtnClass('hoje')}>
          <Home className="w-[21px] h-[21px]" strokeWidth={activeTab === 'hoje' ? 2.1 : 1.7} />
          <span className={`text-[11px] ${activeTab === 'hoje' ? 'font-semibold' : 'font-medium'}`}>
            Hoje
          </span>
        </button>

        <button type="button" onClick={() => onChangeTab('tarefas')} className={navBtnClass('tarefas')}>
          <ListChecks
            className="w-[21px] h-[21px]"
            strokeWidth={activeTab === 'tarefas' ? 2.1 : 1.7}
          />
          <span className={`text-[11px] ${activeTab === 'tarefas' ? 'font-semibold' : 'font-medium'}`}>
            Tarefas
          </span>
        </button>

        <div className="flex justify-center -mt-5">
          <button
            type="button"
            onClick={onOpenNewActivity}
            aria-label="Nova atividade"
            className="w-[54px] h-[54px] rounded-full bg-[#1D2430] text-white flex items-center justify-center shadow-[0_8px_22px_rgba(29,36,48,0.28)] hover:bg-[#2B3547] active:scale-95 transition ring-4 ring-[#F7F9FC]"
          >
            <Plus className="w-6 h-6" strokeWidth={2.2} />
          </button>
        </div>

        <button type="button" onClick={() => onChangeTab('agenda')} className={navBtnClass('agenda')}>
          <CalendarDays
            className="w-[21px] h-[21px]"
            strokeWidth={activeTab === 'agenda' ? 2.1 : 1.7}
          />
          <span className={`text-[11px] ${activeTab === 'agenda' ? 'font-semibold' : 'font-medium'}`}>
            Agenda
          </span>
        </button>

        <button type="button" onClick={() => onChangeTab('projetos')} className={navBtnClass('projetos')}>
          <FolderKanban
            className="w-[21px] h-[21px]"
            strokeWidth={activeTab === 'projetos' ? 2.1 : 1.7}
          />
          <span className={`text-[11px] ${activeTab === 'projetos' ? 'font-semibold' : 'font-medium'}`}>
            Projetos
          </span>
        </button>
      </div>
    </nav>
  );
}
