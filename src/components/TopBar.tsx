import { Bell } from 'lucide-react';
import type { ReactNode } from 'react';

interface TopBarProps {
  title: string;
  subtitle?: string;
  notificationCount?: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  rightExtra?: ReactNode;
}

export function TopBar({
  title,
  subtitle,
  notificationCount = 0,
  onOpenNotifications,
  onOpenProfile,
  rightExtra,
}: TopBarProps) {
  return (
    <header className="pt-safe lg:pt-8 px-5 sm:px-8 pb-3 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-editorial text-[24px] sm:text-[34px] leading-[1.15] tracking-[-0.015em] text-[#1D2430] font-normal">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-[13px] sm:text-[14px] text-[#6E7B8B] font-normal">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0 pt-0.5">
        {rightExtra}
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notificações e lembretes"
          className="lg:hidden relative w-9 h-9 rounded-full flex items-center justify-center text-[#5A6778] hover:bg-[#EAF1F8] active:scale-95 transition"
        >
          <Bell className="w-[19px] h-[19px]" strokeWidth={1.75} />
          {notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5B8AB5] ring-2 ring-[#F7F9FC]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Perfil de Maria Fernanda"
          className="lg:hidden w-9 h-9 rounded-full bg-[#E5EFF8] border border-[#CFE0F0] text-[#365878] font-editorial text-[14px] font-medium flex items-center justify-center hover:bg-[#D9E8F6] active:scale-95 transition shadow-[0_1px_2px_rgba(29,36,48,0.04)]"
        >
          MF
        </button>
      </div>
    </header>
  );
}
