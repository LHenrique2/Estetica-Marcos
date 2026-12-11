import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { COMBO_CORE_IDS, brl, fmtDur } from "@/lib/booking";
import { getServiceIcon } from "@/lib/serviceIcons";
import { loadCombo, loadServices } from "@/lib/store";

/** Lista de serviços individuais e destaque do combo completo. */
export function ServicesSection() {
  const [services] = useState(() => loadServices());
  const [combo] = useState(() => loadCombo());

  const showCombo = COMBO_CORE_IDS.every((coreId) =>
    services.some((s) => s.id === coreId),
  );

  return (
    <section id="servicos" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16">
      <h2 className="font-display text-3xl font-bold">Serviços</h2>
      <p className="mt-1 text-muted-foreground">
        Preços a partir de, para carros Hatch. Sedã e SUV/Picape têm valores
        próprios.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {services.map((s) => {
          const Icon = getServiceIcon(s.icon ?? s.id);
          return (
            <div key={s.id} className="rounded-2xl border border-border bg-card p-5">
              <span
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-xl bg-primary/15"
              >
                <Icon className="size-5 text-primary-glow" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{s.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                a partir de{" "}
                <span className="font-display text-xl font-bold text-foreground">
                  {brl(s.table.hatch.price)}
                </span>{" "}
                · {fmtDur(s.table.hatch.min)}
              </p>
            </div>
          );
        })}
      </div>
      {showCombo && (
        <div className="mt-4 rounded-2xl bg-gradient-primary p-[1px] shadow-glow">
          <div className="grid gap-4 rounded-[calc(1rem-1px)] bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary-glow">
                Combo Completo
              </p>
              <p className="mt-1 font-display text-2xl font-bold">
                Lavagem + Interna + Cera com desconto
              </p>
              <p className="text-sm text-muted-foreground">
                Hatch {brl(combo.hatch.price)} · Sedã {brl(combo.seda.price)} ·
                SUV/Picape {brl(combo.suv.price)}
              </p>
            </div>
            <Link
              to="/agendar"
              className="rounded-xl bg-success px-6 py-3 text-center font-bold text-success-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Quero o combo
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
