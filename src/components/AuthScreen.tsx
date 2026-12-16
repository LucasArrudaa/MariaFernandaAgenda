import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured, OWNER_EMAIL, supabase } from '../lib/supabase';

interface AuthScreenProps {
  onEnterLocalMode: () => void;
}

export function AuthScreen({ onEnterLocalMode: _onEnterLocalMode }: AuthScreenProps) {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEmailLocked = Boolean(OWNER_EMAIL);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const normalizedEmail = (isEmailLocked ? OWNER_EMAIL : email).trim().toLowerCase();
    if (OWNER_EMAIL && normalizedEmail !== OWNER_EMAIL) {
      setError('Acesso restrito. Este espaço é exclusivo.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (signInError) throw signInError;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível entrar.';
      setError(
        msg.includes('Invalid login credentials')
          ? 'E-mail ou senha incorretos. Tente novamente.'
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F7F9FC] flex items-center justify-center p-5">
      <div className="w-full max-w-[400px] bg-white rounded-[30px] border border-[#E6EDF5] p-7 shadow-[0_12px_40px_rgba(29,36,48,0.06)] animate-sheet-up">
        {/* Monogram Emblem */}
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-white to-[#EAF1F8] border border-[#D4E3F1] flex flex-col items-center justify-center shadow-[0_4px_14px_rgba(91,138,181,0.14)]">
            <span className="font-editorial text-[26px] leading-none text-[#243447] tracking-[-0.03em]">
              MF
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#5B8AB5] mt-1" />
          </div>

          <h1 className="mt-4 font-editorial text-[28px] text-[#1D2430] leading-tight">
            Maria Fernanda
          </h1>
          <p className="mt-1 text-[13.5px] text-[#6E7B8B]">
            {isEmailLocked
              ? 'Espaço exclusivo · Digite sua senha para entrar'
              : 'Espaço exclusivo · Entre com sua conta'}
          </p>
        </div>

        {isSupabaseConfigured ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            <div className="relative">
              <Mail
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                  isEmailLocked ? 'text-[#5B8AB5]' : 'text-[#8C98A8]'
                }`}
              />
              <input
                type="email"
                required
                readOnly={isEmailLocked}
                autoComplete="email"
                value={isEmailLocked ? OWNER_EMAIL : email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Seu e-mail"
                aria-label="E-mail da conta"
                className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-[13.5px] focus:outline-none transition ${
                  isEmailLocked
                    ? 'bg-[#F2F7FC] border-[#DCE9F5] font-medium text-[#365878] cursor-default'
                    : 'bg-[#F8FAFD] border-[#E2ECF6] text-[#1D2430] placeholder:text-[#9AA6B5] focus:border-[#5B8AB5] focus:bg-white'
                }`}
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[#8C98A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus={isEmailLocked}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#F8FAFD] border border-[#E2ECF6] text-[14px] text-[#1D2430] placeholder:text-[#9AA6B5] focus:outline-none focus:border-[#5B8AB5] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C98A8] hover:text-[#365878] transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <p className="text-[12.5px] text-[#B44444] bg-[#FDECEC] px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#1D2430] text-white text-[14px] font-medium shadow-[0_6px_18px_rgba(29,36,48,0.18)] hover:bg-[#2B3547] disabled:opacity-55 active:scale-[0.99] transition"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>

            <div className="pt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-[#8C98A8]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5B8AB5]" />
              <span>Sincronizado em tempo real no celular, tablet e PC</span>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-3">
            <div className="rounded-2xl bg-[#F2F7FC] border border-[#DCE9F5] p-4 text-[12.5px] text-[#365878] space-y-1.5">
              <p className="font-semibold">Configuração pendente</p>
              <p className="leading-relaxed text-[#4E6B88]">
                Configure as variáveis de ambiente do Supabase na hospedagem para ativar o login.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
