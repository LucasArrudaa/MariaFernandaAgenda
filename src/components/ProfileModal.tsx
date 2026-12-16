import { Bell, CheckCircle2, Cloud, CloudOff, LogOut, Smartphone, X } from 'lucide-react';
import { useState } from 'react';

interface ProfileModalProps {
  open: boolean;
  email?: string | null;
  isCloudSynced: boolean;
  onClose: () => void;
  onSignOut: () => void;
}

export function ProfileModal({
  open,
  email,
  isCloudSynced,
  onClose,
  onSignOut,
}: ProfileModalProps) {
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  if (!open) return null;

  const requestNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2430]/35 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] bg-white rounded-[28px] p-5 shadow-2xl animate-sheet-up space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#E5EFF8] border border-[#CFE0F0] text-[#365878] font-editorial text-[18px] flex items-center justify-center">
              MF
            </div>
            <div>
              <h2 className="font-editorial text-[21px] text-[#1D2430] leading-tight">
                Maria Fernanda
              </h2>
              <p className="text-[12.5px] text-[#6E7B8B]">
                {email || 'Modo local neste aparelho'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A8797] hover:bg-[#F2F7FC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sync status */}
        <div className="rounded-2xl bg-[#F6FAFE] border border-[#E2ECF6] p-3.5 flex items-center gap-3">
          {isCloudSynced ? (
            <Cloud className="w-5 h-5 text-[#5B8AB5] shrink-0" />
          ) : (
            <CloudOff className="w-5 h-5 text-[#7A8797] shrink-0" />
          )}
          <div className="text-[12.5px]">
            <p className="font-semibold text-[#1D2430]">
              {isCloudSynced ? 'Sincronizado na nuvem' : 'Salvo localmente neste aparelho'}
            </p>
            <p className="text-[#6E7B8B]">
              {isCloudSynced
                ? 'Suas tarefas e agenda ficam atualizadas no celular e no computador.'
                : 'Configure as chaves do Supabase no .env para sincronizar entre dispositivos.'}
            </p>
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-2xl border border-[#E6EDF5] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[#5B8AB5]" />
            <div className="text-[12.5px]">
              <p className="font-medium text-[#1D2430]">Lembretes no aparelho</p>
              <p className="text-[#7A8797]">
                {notifStatus === 'granted'
                  ? 'Notificações ativadas'
                  : notifStatus === 'denied'
                    ? 'Bloqueado nas configurações do navegador'
                    : 'Receba avisos dos seus compromissos'}
              </p>
            </div>
          </div>
          {notifStatus === 'granted' ? (
            <CheckCircle2 className="w-5 h-5 text-[#5B8AB5] shrink-0" />
          ) : notifStatus !== 'unsupported' && notifStatus !== 'denied' ? (
            <button
              type="button"
              onClick={requestNotifications}
              className="shrink-0 px-3 py-1.5 rounded-full bg-[#EAF1F8] text-[#365878] text-[12px] font-medium hover:bg-[#DCE9F5]"
            >
              Ativar
            </button>
          ) : null}
        </div>

        {/* Install PWA tip */}
        <div className="rounded-2xl border border-[#E6EDF5] p-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1D2430]">
            <Smartphone className="w-4 h-4 text-[#5B8AB5]" />
            Instalar na Tela de Início
          </div>
          <p className="text-[12px] text-[#6E7B8B] leading-relaxed">
            <strong>iPhone (Safari):</strong> toque em <em>Compartilhar</em> e depois em{' '}
            <em>Adicionar à Tela de Início</em>.
            <br />
            <strong>Android (Chrome):</strong> toque no menu ⋮ e escolha <em>Instalar aplicativo</em>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onSignOut();
          }}
          className="w-full py-2.5 rounded-full border border-[#E6EDF5] text-[13.5px] font-medium text-[#5E6D7E] hover:bg-[#FDECEC] hover:text-[#B44444] hover:border-[#F5D0D0] transition inline-flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </div>
  );
}
