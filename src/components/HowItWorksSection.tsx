const STEPS = [
  ["Escolha", "Porte do carro e serviços, com preço na hora."],
  ["Agende", "Data e horário livres nos próximos 14 dias."],
  ["Deixe o carro", "Fazemos a vistoria e cuidamos de cada detalhe."],
  ["Retire", "Aviso no WhatsApp quando estiver pronto."],
] as const;

/** Passo a passo de como funciona o atendimento e agendamento. */
export function HowItWorksSection() {
  return (
    <section className="border-y border-border bg-card/40">
      <div className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="font-display text-3xl font-bold">Como funciona</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-4">
          {STEPS.map(([title, description], index) => (
            <li key={title} className="rounded-2xl border border-border bg-card p-5">
              <span className="font-display text-3xl font-extrabold text-primary">
                {index + 1}
              </span>
              <h3 className="mt-2 font-bold">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

