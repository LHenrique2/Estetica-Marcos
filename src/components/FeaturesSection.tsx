import { Clock, type LucideIcon, ShieldCheck, Wallet } from "lucide-react";
import { SLOTS } from "@/lib/booking";

/** Bloco de diferenciais do atendimento (pagamento, vistoria e horários). */
export function FeaturesSection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16">
      <div className="grid gap-3 sm:grid-cols-3">
        <FeatureCard
          icon={Wallet}
          title="Pague na retirada"
          text="Você só paga quando buscar o carro pronto."
        />
        <FeatureCard
          icon={ShieldCheck}
          title="Checklist de entrada"
          text="Registramos o estado do carro antes de começar."
        />
        <FeatureCard
          icon={Clock}
          title="Horários"
          text={`Atendimento com início às ${SLOTS.join(", ")}.`}
        />
      </div>
    </section>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-border bg-card p-5">
      <Icon aria-hidden="true" className="size-6 shrink-0 text-success" />
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}

