import { Bell, Clock, X } from 'lucide-react';
import { CONTEXT_MAP, type Activity } from '../types';
import { formatCompactDate } from '../lib/dates';

interface NotificationsModalProps {
  open: boolean;
  items: Activity[];
  onClose: () => void;
  onSelectActivity: (activity: Activity) => void;
}

export function NotificationsModal({
  open,
  items,
  onClose,
  onSelectActivity,
}: NotificationsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2430]/35 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] max-h-[80dvh] bg-white rounded-[28px] p-5 shadow-2xl animate-sheet-up flex flex-col"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#5B8AB5]" />
            <h2 className="text-[16px] font-semibold text-[#1D2430]">Lembretes e pendências</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A8797] hover:bg-[#F2F7FC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-2">
          {items.length === 0 ? (
            <p className="text-center text-[13px] text-[#7A8797] py-10">
              Nenhum lembrete ou atraso pendente por agora.
            </p>
          ) : (
            items.map((act) => {
              const ctx = CONTEXT_MAP[act.context];
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectActivity(act);
                  }}
                  className="w-full text-left rounded-2xl border border-[#E6EDF5] p-3 hover:border-[#C9DEF0] transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-medium text-[#1D2430] truncate">
                      {act.title}
                    </span>
                    <span
                      className="shrink-0 text-[11px] px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: ctx.bg, color: ctx.text }}
                    >
                      {ctx.label}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[11.5px] text-[#6E7B8B]">
                    {act.due_date && <span>{formatCompactDate(act.due_date)}</span>}
                    {act.due_time && (
                      <span className="inline-flex items-center gap-1 text-[#467199] font-medium">
                        <Clock className="w-3 h-3" />
                        {act.due_time}
                      </span>
                    )}
                    {act.reminders.length > 0 && (
                      <span className="text-[#8C98A8]">· {act.reminders.join(', ')}</span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
