import { Sparkles, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  type ServiceIconKey,
  type ServiceItem,
  VEHICLE_SIZES,
  type VehicleSize,
} from "@/lib/booking";
import { SERVICE_ICON_OPTIONS, getServiceIcon } from "@/lib/serviceIcons";

interface ServiceFormModalProps {
  initial?: ServiceItem | null;
  onClose: () => void;
  onSave: (service: ServiceItem, isEditing: boolean) => void;
}

function slugifyId(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `servico-${Date.now().toString().slice(-4)}`;
}

/** Modal para cadastrar um novo serviço ou editar um já existente. */
export function ServiceFormModal({
  initial,
  onClose,
  onSave,
}: ServiceFormModalProps) {
  const isEditing = Boolean(initial);

  const [name, setName] = useState(initial?.name ?? "");
  const [desc, setDesc] = useState(initial?.desc ?? "");
  const [icon, setIcon] = useState<ServiceIconKey>(initial?.icon ?? "cera");
  const [table, setTable] = useState<
    Record<VehicleSize, { price: string; min: string }>
  >(() => ({
    hatch: {
      price: String(initial?.table.hatch.price ?? 80),
      min: String(initial?.table.hatch.min ?? 60),
    },
    seda: {
      price: String(initial?.table.seda.price ?? 95),
      min: String(initial?.table.seda.min ?? 75),
    },
    suv: {
      price: String(initial?.table.suv.price ?? 120),
      min: String(initial?.table.suv.min ?? 90),
    },
  }));
  const [error, setError] = useState<string | null>(null);

  function updateField(size: VehicleSize, field: "price" | "min", value: string) {
    setError(null);
    setTable((prev) => ({
      ...prev,
      [size]: { ...prev[size], [field]: value },
    }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !desc.trim()) {
      setError("Informe o nome e a descrição do serviço.");
      return;
    }

    const parsedTable = {} as ServiceItem["table"];
    for (const { id } of VEHICLE_SIZES) {
      const price = Number(table[id].price.replace(",", "."));
      const min = Math.round(Number(table[id].min));
      if (!Number.isFinite(price) || price < 0 || !Number.isFinite(min) || min <= 0) {
        setError("Informe preços válidos (>= 0) e duração em minutos (> 0) para todos os portes.");
        return;
      }
      parsedTable[id] = { price, min };
    }

    onSave(
      {
        id: initial?.id ?? `${slugifyId(name)}-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        desc: desc.trim(),
        icon,
        table: parsedTable,
      },
      isEditing,
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="service-form-title" className="flex items-center gap-2 font-display text-xl font-bold">
            <Sparkles aria-hidden="true" className="size-5 text-primary-glow" />
            {isEditing ? "Editar serviço" : "Adicionar novo serviço"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-background hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold">Nome do serviço *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Polimento Técnico, Vitrificação, Higienização de Ar"
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>

          <label className="block text-sm">
            <span className="font-semibold">Descrição *</span>
            <textarea
              rows={2}
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Descreva o que está incluso no serviço para exibir na vitrine e no agendamento."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>

          <div>
            <span className="block text-sm font-semibold">Ícone na vitrine</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SERVICE_ICON_OPTIONS.map((opt) => {
                const IconComp = getServiceIcon(opt.key);
                const active = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIcon(opt.key)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      active
                        ? "border-primary bg-primary/15 text-foreground"
                        : "border-border bg-background/50 text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    <IconComp aria-hidden="true" className="size-4 shrink-0 text-primary-glow" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold">Preços e durações por porte</span>
            <div className="mt-2 space-y-2.5">
              {VEHICLE_SIZES.map((size) => (
                <div
                  key={size.id}
                  className="grid items-center gap-3 rounded-xl border border-border bg-background/50 p-3 sm:grid-cols-[120px_1fr_1fr]"
                >
                  <span className="text-xs font-bold">{size.label}</span>
                  <label className="text-xs">
                    <span className="text-muted-foreground">Preço (R$)</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={table[size.id].price}
                      onChange={(e) => updateField(size.id, "price", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm outline-none focus:border-primary"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="text-muted-foreground">Duração (min)</span>
                    <input
                      type="number"
                      min="5"
                      step="5"
                      required
                      value={table[size.id].min}
                      onChange={(e) => updateField(size.id, "min", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm outline-none focus:border-primary"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-300">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-xl bg-success px-5 py-2.5 text-sm font-bold text-success-foreground"
          >
            {isEditing ? "Salvar alterações" : "Cadastrar serviço"}
          </button>
        </div>
      </form>
    </div>
  );
}

