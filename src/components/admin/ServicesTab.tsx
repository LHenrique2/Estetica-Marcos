import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  COMBO_CORE_IDS,
  type PriceDuration,
  type ServiceItem,
  VEHICLE_SIZES,
  type VehicleSize,
  brl,
  fmtDur,
} from "@/lib/booking";
import { getServiceIcon } from "@/lib/serviceIcons";
import { ServiceFormModal } from "@/components/admin/ServiceFormModal";

interface ServicesTabProps {
  services: ServiceItem[];
  combo: Record<VehicleSize, PriceDuration>;
  onSaveService: (service: ServiceItem, isEditing: boolean) => void;
  onDeleteService: (serviceId: string) => void;
  onSaveCombo: (combo: Record<VehicleSize, PriceDuration>) => void;
  onResetCatalog: () => void;
}

/** Aba para adicionar, editar, excluir serviços e ajustar valores do Combo Completo. */
export function ServicesTab({
  services,
  combo,
  onSaveService,
  onDeleteService,
  onSaveCombo,
  onResetCatalog,
}: ServicesTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [comboForm, setComboForm] = useState<
    Record<VehicleSize, { price: string; min: string }>
  >(() => ({
    hatch: { price: String(combo.hatch.price), min: String(combo.hatch.min) },
    seda: { price: String(combo.seda.price), min: String(combo.seda.min) },
    suv: { price: String(combo.suv.price), min: String(combo.suv.min) },
  }));
  const [comboSaved, setComboSaved] = useState(false);

  const comboAvailable = COMBO_CORE_IDS.every((coreId) =>
    services.some((s) => s.id === coreId),
  );

  function openNew() {
    setEditingService(null);
    setModalOpen(true);
  }

  function openEdit(service: ServiceItem) {
    setEditingService(service);
    setModalOpen(true);
  }

  function handleSaveModal(service: ServiceItem, isEditing: boolean) {
    onSaveService(service, isEditing);
    setModalOpen(false);
    setEditingService(null);
  }

  function handleSaveComboForm(event: FormEvent) {
    event.preventDefault();
    const nextCombo = {} as Record<VehicleSize, PriceDuration>;
    for (const { id } of VEHICLE_SIZES) {
      const price = Number(comboForm[id].price.replace(",", "."));
      const min = Math.round(Number(comboForm[id].min));
      nextCombo[id] = {
        price: Number.isFinite(price) && price >= 0 ? price : combo[id].price,
        min: Number.isFinite(min) && min > 0 ? min : combo[id].min,
      };
    }
    onSaveCombo(nextCombo);
    setComboSaved(true);
    setTimeout(() => setComboSaved(false), 2500);
  }

  function handleReset() {
    onResetCatalog();
    setComboForm({
      hatch: { price: "210", min: "180" },
      seda: { price: "250", min: "210" },
      suv: { price: "310", min: "240" },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <h2 className="font-display text-xl font-bold">
            Catálogo de Serviços e Preços
          </h2>
          <p className="text-xs text-muted-foreground">
            Adicione novos serviços ou altere nome, descrição, valores e duração. As alterações aparecem na loja e no agendamento.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Restaurar padrão
          </button>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-glow"
          >
            <Plus aria-hidden="true" className="size-4" />
            Novo serviço
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {services.map((service) => {
          const Icon = getServiceIcon(service.icon ?? service.id);
          const isLastService = services.length <= 1;
          const isConfirming = confirmDeleteId === service.id;

          return (
            <div
              key={service.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15"
                    >
                      <Icon className="size-5 text-primary-glow" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold">{service.name}</h3>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        id: {service.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(service)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/60 px-2.5 py-1.5 text-xs font-semibold hover:border-primary/50"
                    >
                      <Pencil aria-hidden="true" className="size-3.5 text-primary-glow" />
                      Editar
                    </button>
                    {!isLastService && !isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(service.id)}
                        aria-label={`Excluir ${service.name}`}
                        className="rounded-lg border border-border bg-background/60 p-1.5 text-muted-foreground hover:border-red-500/40 hover:text-red-300"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">{service.desc}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  {VEHICLE_SIZES.map((sz) => (
                    <div
                      key={sz.id}
                      className="rounded-xl border border-border bg-background/50 p-2.5"
                    >
                      <p className="text-[11px] text-muted-foreground">{sz.label}</p>
                      <p className="mt-0.5 font-display text-sm font-bold">
                        {brl(service.table[sz.id].price)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {fmtDur(service.table[sz.id].min)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {isConfirming && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs">
                  <span className="text-red-200">Excluir este serviço?</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg bg-background px-2.5 py-1 font-semibold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteService(service.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSaveComboForm}
        className="rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary-glow">
              Combo Completo
            </p>
            <h3 className="font-display text-lg font-bold">
              Valores promocionais (Lavagem + Interna + Cera)
            </h3>
            {!comboAvailable && (
              <p className="mt-1 text-xs text-amber-300">
                O destaque do Combo Completo só aparece na loja quando os 3 serviços base (lavagem, interna e cera) estão cadastrados.
              </p>
            )}
          </div>
          {comboSaved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-3 py-1 text-xs font-bold text-success">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              Combo salvo
            </span>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {VEHICLE_SIZES.map((sz) => (
            <div
              key={sz.id}
              className="space-y-2 rounded-xl border border-border bg-background/50 p-4"
            >
              <p className="text-xs font-bold">{sz.label}</p>
              <label className="block text-xs">
                <span className="text-muted-foreground">Preço do combo (R$)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={comboForm[sz.id].price}
                  onChange={(e) =>
                    setComboForm((prev) => ({
                      ...prev,
                      [sz.id]: { ...prev[sz.id], price: e.target.value },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm outline-none focus:border-primary"
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted-foreground">Duração (min)</span>
                <input
                  type="number"
                  min="10"
                  step="5"
                  value={comboForm[sz.id].min}
                  onChange={(e) =>
                    setComboForm((prev) => ({
                      ...prev,
                      [sz.id]: { ...prev[sz.id], min: e.target.value },
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm outline-none focus:border-primary"
                />
              </label>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="rounded-xl bg-success px-5 py-2.5 text-xs font-bold text-success-foreground"
          >
            Salvar valores do combo
          </button>
        </div>
      </form>

      {modalOpen && (
        <ServiceFormModal
          initial={editingService}
          onClose={() => {
            setModalOpen(false);
            setEditingService(null);
          }}
          onSave={handleSaveModal}
        />
      )}
    </div>
  );
}

