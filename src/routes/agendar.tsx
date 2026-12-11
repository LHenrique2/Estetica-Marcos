import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CalendarCheck, Car, CheckCircle2, Clock, Sparkles, Wallet } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import {
  COMBO_CORE_IDS,
  SLOTS,
  type ServiceId,
  VEHICLE_SIZES,
  type VehicleSize,
  brl,
  calculateBookingSummary,
  fmtDur,
  getUpcomingBookingDays,
} from "@/lib/booking";
import {
  type BookingRecord,
  addBooking,
  createEmptyChecklist,
  loadBookings,
  loadCombo,
  loadServices,
} from "@/lib/store";

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar horário — Estética do Marcos" },
      { name: "description", content: "Escolha o porte do veículo, serviços, data e horário para seu atendimento na Estética do Marcos." },
    ],
  }),
  component: AgendarPage,
});

function AgendarPage() {
  const days = useMemo(() => getUpcomingBookingDays(14), []);
  const [services] = useState(() => loadServices());
  const [combo] = useState(() => loadCombo());
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());

  const comboAvailable = useMemo(
    () => COMBO_CORE_IDS.every((coreId) => services.some((s) => s.id === coreId)),
    [services],
  );

  const [size, setSize] = useState<VehicleSize>("hatch");
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>(() =>
    comboAvailable
      ? [...COMBO_CORE_IDS]
      : services[0]
        ? [services[0].id]
        : [],
  );
  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.iso ?? "");
  const [selectedSlot, setSelectedSlot] = useState<string>(SLOTS[0]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);

  const occupiedSlots = useMemo(() => {
    return new Set(
      bookings
        .filter((b) => b.dateIso === selectedDate && b.status !== "cancelado")
        .map((b) => b.slot),
    );
  }, [bookings, selectedDate]);

  const summary = useMemo(
    () => calculateBookingSummary(size, selectedServices, services, combo),
    [combo, selectedServices, services, size],
  );

  function handleDateChange(iso: string) {
    setError(null);
    setSelectedDate(iso);
    const taken = new Set(
      bookings
        .filter((b) => b.dateIso === iso && b.status !== "cancelado")
        .map((b) => b.slot),
    );
    const firstFree = SLOTS.find((slot) => !taken.has(slot));
    if (firstFree) setSelectedSlot(firstFree);
  }

  function toggleService(id: ServiceId) {
    setError(null);
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function selectCombo() {
    setError(null);
    setSelectedServices([...COMBO_CORE_IDS]);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (selectedServices.length === 0) {
      setError("Selecione pelo menos um serviço para continuar.");
      return;
    }
    if (occupiedSlots.has(selectedSlot)) {
      setError("Este horário já está reservado para esta data. Escolha outro horário livre.");
      return;
    }
    if (!customerName.trim() || !phone.trim()) {
      setError("Informe seu nome e WhatsApp para confirmarmos o horário.");
      return;
    }

    const dayObj = days.find((d) => d.iso === selectedDate);
    const booking: BookingRecord = {
      id: `EM-${Math.floor(1000 + Math.random() * 9000)}`,
      size,
      services: selectedServices,
      dateIso: selectedDate,
      dateLabel: dayObj ? `${dayObj.weekday}, ${dayObj.label}` : selectedDate,
      slot: selectedSlot,
      customerName: customerName.trim(),
      phone: phone.trim(),
      vehicleModel: vehicleModel.trim(),
      price: summary.price,
      min: summary.min,
      isCombo: summary.isCombo,
      status: "agendado",
      createdAt: new Date().toISOString(),
      checklist: createEmptyChecklist(),
    };

    const next = addBooking(booking);
    setBookings(next);
    setConfirmed(booking);
  }

  if (confirmed) {
    const sizeLabel = VEHICLE_SIZES.find((v) => v.id === confirmed.size)?.label ?? confirmed.size;
    const serviceNames = confirmed.services
      .map((id) => services.find((s) => s.id === id)?.name ?? id)
      .filter(Boolean)
      .join(", ");

    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-success/15 text-success">
            <CheckCircle2 aria-hidden="true" className="size-8" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-success">
            Agendamento confirmado · {confirmed.id}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">
            Horário reservado, {confirmed.customerName}!
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Faremos o checklist de entrada na chegada e avisaremos pelo WhatsApp ({confirmed.phone}) assim que estiver pronto.
          </p>

          <dl className="mt-6 space-y-3 rounded-2xl border border-border bg-background/60 p-5 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Data e horário</dt>
              <dd className="font-semibold">{confirmed.dateLabel} às {confirmed.slot}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Veículo ({sizeLabel})</dt>
              <dd className="font-semibold">{confirmed.vehicleModel || "A informar na chegada"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Serviços</dt>
              <dd className="text-right font-semibold">
                {confirmed.isCombo ? "Combo Completo (Lavagem + Interna + Cera)" : serviceNames}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-3">
              <dt className="text-muted-foreground">Total na retirada</dt>
              <dd className="font-display text-lg font-extrabold text-success">
                {brl(confirmed.price)} · {fmtDur(confirmed.min)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold hover:bg-card"
            >
              Fazer novo agendamento
            </button>
            <Link
              to="/"
              className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-glow"
            >
              Voltar para o início
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Voltar para serviços
      </Link>

      <div className="mt-4">
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
          Agendar atendimento
        </h1>
        <p className="mt-1 text-muted-foreground">
          Veja o valor exato na hora e pague somente quando buscar o carro pronto.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Car aria-hidden="true" className="size-5 text-primary-glow" />
              1. Porte do veículo
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {VEHICLE_SIZES.map((item) => {
                const active = size === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSize(item.id)}
                    aria-pressed={active}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? "border-primary bg-primary/15"
                        : "border-border bg-background/40 hover:border-primary/40"
                    }`}
                  >
                    <p className="font-bold">{item.label}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <Sparkles aria-hidden="true" className="size-5 text-primary-glow" />
                2. Serviços desejados
              </h2>
              {comboAvailable && (
                <button
                  type="button"
                  onClick={selectCombo}
                  className="rounded-lg border border-success/40 bg-success/15 px-3 py-1.5 text-xs font-bold text-success hover:bg-success/25"
                >
                  Selecionar Combo Completo
                </button>
              )}
            </div>
            <div className="mt-4 space-y-3">
              {services.map((service) => {
                const checked = selectedServices.includes(service.id);
                const info = service.table[size];
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => toggleService(service.id)}
                    aria-pressed={checked}
                    className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                      checked
                        ? "border-primary bg-primary/15"
                        : "border-border bg-background/40 hover:border-primary/40"
                    }`}
                  >
                    <div>
                      <p className="font-bold">{service.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{service.desc}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display font-bold">{brl(info.price)}</p>
                      <p className="text-xs text-muted-foreground">{fmtDur(info.min)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Clock aria-hidden="true" className="size-5 text-primary-glow" />
              3. Data e horário de entrada
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-7">
              {days.map((day) => {
                const active = selectedDate === day.iso;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => handleDateChange(day.iso)}
                    aria-pressed={active}
                    className={`rounded-xl border px-2 py-2.5 text-center text-xs transition-colors ${
                      active
                        ? "border-primary bg-primary/15 font-bold"
                        : "border-border bg-background/40 text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    <div className="uppercase">{day.weekday}</div>
                    <div className="mt-0.5 text-sm text-foreground">{day.label}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOTS.map((slot) => {
                const occupied = occupiedSlots.has(slot);
                const active = selectedSlot === slot && !occupied;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={occupied}
                    onClick={() => {
                      setError(null);
                      setSelectedSlot(slot);
                    }}
                    aria-pressed={active}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                      occupied
                        ? "cursor-not-allowed border-border/50 bg-background/20 text-muted-foreground/40 line-through"
                        : active
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-background/40 text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {slot} {occupied ? "· Ocupado" : ""}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-bold">4. Seus dados</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-semibold">Nome completo *</span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex.: João Silva"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </label>
              <label className="block text-sm">
                <span className="font-semibold">WhatsApp *</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="font-semibold">Modelo / Cor do veículo (opcional)</span>
                <input
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="Ex.: Honda Civic Prata"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </label>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-bold">Resumo do pedido</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Porte</dt>
                <dd className="font-semibold">
                  {VEHICLE_SIZES.find((v) => v.id === size)?.label}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Serviços</dt>
                <dd className="font-semibold">
                  {summary.isCombo ? "Combo Completo" : `${selectedServices.length} selecionado(s)`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Duração estimada</dt>
                <dd className="font-semibold">{summary.min > 0 ? fmtDur(summary.min) : "—"}</dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Desconto do combo</dt>
                  <dd className="font-bold">-{brl(summary.discount)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-border pt-3">
                <dt className="font-semibold">Total na retirada</dt>
                <dd className="font-display text-2xl font-extrabold text-foreground">
                  {brl(summary.price)}
                </dd>
              </div>
            </dl>

            <p className="mt-4 flex items-center gap-2 rounded-xl bg-background/60 p-3 text-xs text-muted-foreground">
              <Wallet aria-hidden="true" className="size-4 shrink-0 text-success" />
              Pagamento apenas na retirada, após conferência.
            </p>

            {error && (
              <p role="alert" className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <CalendarCheck aria-hidden="true" className="size-5" />
              Confirmar agendamento
            </button>
          </div>
        </aside>
      </form>
    </main>
  );
}
