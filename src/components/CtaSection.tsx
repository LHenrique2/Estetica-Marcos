import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

/** Chamada final para agendamento no fim da página inicial. */
export function CtaSection() {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-10">
      <div className="rounded-3xl border border-border bg-card p-8 text-center">
        <h2 className="font-display text-3xl font-bold">
          Seu carro merece esse brilho
        </h2>
        <p className="mt-2 text-muted-foreground">Garanta seu horário agora.</p>
        <Link
          to="/agendar"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-4 font-bold text-primary-foreground shadow-glow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <MessageCircle aria-hidden="true" className="size-5" /> Agendar meu
          horário
        </Link>
      </div>
    </section>
  );
}

