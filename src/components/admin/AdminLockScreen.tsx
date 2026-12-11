import { Lock } from "lucide-react";
import { type FormEvent, useState } from "react";
import { DEFAULT_ADMIN_PIN, getAdminPin } from "@/lib/store";

interface AdminLockScreenProps {
  onUnlock: () => void;
}

/** Tela simples de acesso por PIN para separar a área da loja da vitrine pública. */
export function AdminLockScreen({ onUnlock }: AdminLockScreenProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pin.trim() === getAdminPin()) {
      setError(null);
      onUnlock();
      return;
    }
    setError("PIN incorreto. Tente novamente.");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-card p-8 text-center"
      >
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary-glow">
          <Lock aria-hidden="true" className="size-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold">
          Painel da Loja
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Digite o PIN para acessar agendamentos, checklist de entrada e fechamento de caixa.
        </p>

        <label className="mt-6 block text-left text-sm">
          <span className="font-semibold">PIN de acesso</span>
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => {
              setError(null);
              setPin(e.target.value);
            }}
            placeholder="••••"
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-center font-display text-xl tracking-[0.4em] outline-none focus:border-primary"
          />
        </label>

        {error && (
          <p role="alert" className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="mt-5 w-full rounded-xl bg-primary px-6 py-3.5 font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-95"
        >
          Entrar no painel
        </button>

        <p className="mt-4 text-xs text-muted-foreground">
          PIN padrão inicial: <code className="rounded bg-background px-1.5 py-0.5 text-foreground">{DEFAULT_ADMIN_PIN}</code> (alterável em Configurações)
        </p>
      </form>
    </main>
  );
}

