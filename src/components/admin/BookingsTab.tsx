import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  VEHICLE_SIZES,
  type ServiceItem,
  brl,
  fmtDur,
} from "@/lib/booking";
import {
  type BookingRecord,
  type BookingStatus,
  PAYMENT_METHOD_LABELS,
  STATUS_LABELS,
  buildWhatsAppLink,
  getTodayIso,
} from "@/lib/store";

interface BookingsTabProps {
  bookings: BookingRecord[];
  services: ServiceItem[];
  onChangeStatus: (bookingId: string, nextStatus: BookingStatus) => void;
  onOpenChecklist: (booking: BookingRecord) => void;
  onOpenPayment: (booking: BookingRecord) => void;
  onOpenNewBooking: () => void;
}

const STATUS_BADGE_CLASSES: Record<BookingStatus, string> = {
  agendado: "border-blue-500/40 bg-blue-500/15 text-blue-300",
  em_atendimento: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  pronto: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  retirado: "border-border bg-background/80 text-muted-foreground",
  cancelado: "border-red-500/40 bg-red-500/10 text-red-300",
};

/** Aba de gestão da agenda, status de box, checklist de entrada e WhatsApp. */
export function BookingsTab({
  bookings,
  services,
  onChangeStatus,
  onOpenChecklist,
  onOpenPayment,
  onOpenNewBooking,
}: BookingsTabProps) {
  const todayIso = getTodayIso();
  const [dateScope, setDateScope] = useState<"today" | "all" | "custom">("all");
  const [customDate, setCustomDate] = useState(todayIso);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [query, setQuery] = useState("");

  const todayStats = useMemo(() => {
    const todays = bookings.filter((b) => b.dateIso === todayIso);
    const paidToday = bookings.filter(
      (b) =>
        b.status === "retirado" &&
        (b.paidAt ? b.paidAt.slice(0, 10) : b.dateIso) === todayIso,
    );
    return {
      agendados: todays.filter((b) => b.status === "agendado").length,
      emAtendimento: todays.filter((b) => b.status === "em_atendimento").length,
      prontos: todays.filter((b) => b.status === "pronto").length,
      faturamentoHoje: paidToday.reduce((sum, b) => sum + (b.paidAmount ?? b.price), 0),
    };
  }, [bookings, todayIso]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (dateScope === "today" && b.dateIso !== todayIso) return false;
        if (dateScope === "custom" && b.dateIso !== customDate) return false;
        if (statusFilter !== "all" && b.status !== statusFilter) return false;
        if (!q) return true;
        return (
          b.id.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.phone.toLowerCase().includes(q) ||
          b.vehicleModel.toLowerCase().includes(q) ||
          b.checklist.plate.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => `${a.dateIso}${a.slot}`.localeCompare(`${b.dateIso}${b.slot}`));
  }, [bookings, customDate, dateScope, query, statusFilter, todayIso]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-4">
        <KpiCard label="Agendados hoje" value={String(todayStats.agendados)} />
        <KpiCard label="Em atendimento" value={String(todayStats.emAtendimento)} accent="text-amber-300" />
        <KpiCard label="Prontos p/ retirada" value={String(todayStats.prontos)} accent="text-success" />
        <KpiCard label="Recebido hoje" value={brl(todayStats.faturamentoHoje)} accent="text-primary-glow" />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDateScope("all")}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
              dateScope === "all"
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border bg-background/50 text-muted-foreground"
            }`}
          >
            Todos os dias
          </button>
          <button
            type="button"
            onClick={() => setDateScope("today")}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
              dateScope === "today"
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border bg-background/50 text-muted-foreground"
            }`}
          >
            Hoje
          </button>
          <input
            type="date"
            aria-label="Filtrar por data específica"
            value={customDate}
            onChange={(e) => {
              setCustomDate(e.target.value);
              setDateScope("custom");
            }}
            className="rounded-xl border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-primary"
          />

          <select
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as BookingStatus | "all")}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
          >
            <option value="all">Todos os status</option>
            {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar cliente, placa, código..."
              className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-xs outline-none focus:border-primary"
            />
          </div>
          <button
            type="button"
            onClick={onOpenNewBooking}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-glow"
          >
            <Plus aria-hidden="true" className="size-4" />
            Novo atendimento
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Nenhum atendimento encontrado para este filtro.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const sizeLabel = VEHICLE_SIZES.find((v) => v.id === booking.size)?.label ?? booking.size;
            const serviceNames = booking.isCombo
              ? "Combo Completo (Lavagem + Interna + Cera)"
              : booking.services
                  .map((id) => services.find((s) => s.id === id)?.name ?? id)
                  .filter(Boolean)
                  .join(" + ");

            const waMessage =
              booking.status === "pronto"
                ? `Olá ${booking.customerName}! Aqui é da Estética do Marcos. Seu veículo (${booking.vehicleModel || sizeLabel}) já está pronto para retirada! Valor total: ${brl(booking.price)}.`
                : `Olá ${booking.customerName}! Confirmando seu horário na Estética do Marcos para ${booking.dateLabel} às ${booking.slot}.`;
            const waUrl = buildWhatsAppLink(booking.phone, waMessage);

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary-glow">
                        {booking.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE_CLASSES[booking.status]}`}
                      >
                        {STATUS_LABELS[booking.status]}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock aria-hidden="true" className="size-3.5" />
                        {booking.dateLabel} · {booking.slot} ({fmtDur(booking.min)})
                      </span>
                      {booking.checklist.checkedAt && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                          <ShieldCheck aria-hidden="true" className="size-3" />
                          Checklist OK
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-display text-lg font-bold">
                        {booking.customerName}
                      </h3>
                      {booking.phone && (
                        <span className="text-xs text-muted-foreground">{booking.phone}</span>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {booking.vehicleModel || "Veículo não informado"}
                      </span>{" "}
                      ({sizeLabel})
                      {booking.checklist.plate ? ` · Placa ${booking.checklist.plate}` : ""}
                      {" · "}
                      {serviceNames}
                    </p>

                    {booking.checklist.notes && (
                      <p className="text-xs text-amber-200/90">
                        Vistoria: {booking.checklist.notes}
                      </p>
                    )}

                    {booking.status === "retirado" && booking.paymentMethod && (
                      <p className="text-xs font-semibold text-success">
                        Pago via {PAYMENT_METHOD_LABELS[booking.paymentMethod]} ·{" "}
                        {brl(booking.paidAmount ?? booking.price)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-3 lg:items-end">
                    <div className="font-display text-2xl font-extrabold">
                      {brl(booking.paidAmount ?? booking.price)}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {booking.status === "agendado" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus(booking.id, "em_atendimento")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30"
                        >
                          <Play aria-hidden="true" className="size-3.5" />
                          Iniciar
                        </button>
                      )}

                      {booking.status === "em_atendimento" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus(booking.id, "pronto")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30"
                        >
                          <CheckCircle2 aria-hidden="true" className="size-3.5" />
                          Marcar pronto
                        </button>
                      )}

                      {(booking.status === "agendado" ||
                        booking.status === "em_atendimento" ||
                        booking.status === "pronto") && (
                        <button
                          type="button"
                          onClick={() => onOpenPayment(booking)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-success px-3.5 py-2 text-xs font-bold text-success-foreground"
                        >
                          <Wallet aria-hidden="true" className="size-3.5" />
                          Receber e finalizar
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenChecklist(booking)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3 py-2 text-xs font-semibold hover:border-primary/50"
                      >
                        <ShieldCheck aria-hidden="true" className="size-3.5 text-primary-glow" />
                        Checklist
                      </button>

                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <MessageCircle aria-hidden="true" className="size-3.5" />
                          WhatsApp
                        </a>
                      )}

                      {booking.status !== "retirado" && booking.status !== "cancelado" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus(booking.id, "cancelado")}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                        >
                          <XCircle aria-hidden="true" className="size-3.5" />
                          Cancelar
                        </button>
                      )}

                      {booking.status === "cancelado" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus(booking.id, "agendado")}
                          className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold"
                        >
                          Reativar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  accent = "text-foreground",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-extrabold ${accent}`}>{value}</p>
    </div>
  );
}

