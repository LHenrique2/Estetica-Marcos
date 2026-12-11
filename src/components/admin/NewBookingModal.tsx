import { Plus, X } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import {
  type PriceDuration,
  SLOTS,
  type ServiceId,
  type ServiceItem,
  VEHICLE_SIZES,
  type VehicleSize,
  brl,
  calculateBookingSummary,
  fmtDur,
} from "@/lib/booking";
import {
  type BookingRecord,
  createEmptyChecklist,
  formatIsoDateShort,
  getTodayIso,
} from "@/lib/store";

interface NewBookingModalProps {
  services: ServiceItem[];
  combo: Record<VehicleSize, PriceDuration>;
  onClose: () => void;
  onCreate: (booking: BookingRecord) => void;
}

/** Modal para lançar atendimento presencial/WhatsApp diretamente pelo painel. */
export function NewBookingModal({ services: catalogServices, combo, onClose, onCreate }: NewBookingModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [plate, setPlate] = useState("");
  const [size, setSize] = useState<VehicleSize>("hatch");
  const [services, setServices] = useState<ServiceId[]>(() =>
    catalogServices[0] ? [catalogServices[0].id] : [],
  );
  const [dateIso, setDateIso] = useState(getTodayIso());
  const [slot, setSlot] = useState<string>(SLOTS[0]);
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(
    () => calculateBookingSummary(size, services, catalogServices, combo),
    [catalogServices, combo, services, size],
  );

  function toggleService(id: ServiceId) {
    setError(null);
    setServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (services.length === 0) {
      setError("Selecione ao menos um serviço.");
      return;
    }
    if (!customerName.trim()) {
      setError("Informe o nome do cliente.");
      return;
    }

    const today = getTodayIso();
    const dateLabel =
      dateIso === today
        ? `Hoje, ${formatIsoDateShort(dateIso).slice(0, 5)}`
        : formatIsoDateShort(dateIso);

    onCreate({
      id: `EM-${Math.floor(1000 + Math.random() * 9000)}`,
      size,
      services,
      dateIso,
      dateLabel,
      slot,
      customerName: customerName.trim(),
      phone: phone.trim(),
      vehicleModel: vehicleModel.trim(),
      price: summary.price,
      min: summary.min,
      isCombo: summary.isCombo,
      status: "agendado",
      createdAt: new Date().toISOString(),
      checklist: {
        ...createEmptyChecklist(),
        plate: plate.trim().toUpperCase(),
      },
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="new-booking-title" className="flex items-center gap-2 font-display text-xl font-bold">
            <Plus aria-hidden="true" className="size-5 text-primary-glow" />
            Novo atendimento / balcão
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

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-semibold">Cliente *</span>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nome do cliente"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold">WhatsApp</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold">Veículo / Cor</span>
            <input
              type="text"
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              placeholder="Ex.: Onix Cinza"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold">Placa</span>
            <input
              type="text"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="ABC-1D23"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm uppercase outline-none focus:border-primary"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold">Data</span>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="text-sm">
            <span className="font-semibold">Horário</span>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4">
          <span className="block text-sm font-semibold">Porte</span>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {VEHICLE_SIZES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSize(item.id)}
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  size === item.id
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-background/50 text-muted-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <span className="block text-sm font-semibold">Serviços</span>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
            {catalogServices.map((service) => {
              const active = services.includes(service.id);
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => toggleService(service.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/50 text-muted-foreground"
                  }`}
                >
                  <p className="font-bold">{service.name}</p>
                  <p className="mt-0.5">{brl(service.table[size].price)}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            {summary.isCombo ? "Combo Completo" : "Total estimado"} · {fmtDur(summary.min)}
          </span>
          <span className="font-display text-lg font-extrabold text-success">
            {brl(summary.price)}
          </span>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-red-300">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-glow"
          >
            Adicionar na agenda
          </button>
        </div>
      </form>
    </div>
  );
}

