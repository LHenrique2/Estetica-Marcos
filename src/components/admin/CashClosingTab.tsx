import {
  ArrowDownCircle,
  ArrowUpCircle,
  Calculator,
  CheckCircle2,
  Printer,
  Trash2,
} from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { brl } from "@/lib/booking";
import {
  type BookingRecord,
  type CashClosingRecord,
  type CashMovement,
  type CashMovementType,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  formatIsoDateShort,
  getTodayIso,
  loadOpeningFloat,
  saveOpeningFloat,
} from "@/lib/store";

interface CashClosingTabProps {
  bookings: BookingRecord[];
  movements: CashMovement[];
  closings: CashClosingRecord[];
  onAddMovement: (movement: CashMovement) => void;
  onRemoveMovement: (movementId: string) => void;
  onSaveClosing: (closing: CashClosingRecord) => void;
  onRemoveClosing: (closingId: string) => void;
}

const METHODS: PaymentMethod[] = ["pix", "dinheiro", "cartao_debito", "cartao_credito"];

/** Aba completa de fluxo de caixa diário, sangrias/suprimentos e fechamento de caixa. */
export function CashClosingTab({
  bookings,
  movements,
  closings,
  onAddMovement,
  onRemoveMovement,
  onSaveClosing,
  onRemoveClosing,
}: CashClosingTabProps) {
  const [dateIso, setDateIso] = useState(getTodayIso());
  const [openingFloatInput, setOpeningFloatInput] = useState(() =>
    String(loadOpeningFloat(getTodayIso())),
  );
  const [countedCashInput, setCountedCashInput] = useState("");
  const [closingNotes, setClosingNotes] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [movType, setMovType] = useState<CashMovementType>("sangria");
  const [movDesc, setMovDesc] = useState("");
  const [movAmount, setMovAmount] = useState("");
  const [movMethod, setMovMethod] = useState<PaymentMethod>("dinheiro");

  function handleDateChange(nextDate: string) {
    setDateIso(nextDate);
    setOpeningFloatInput(String(loadOpeningFloat(nextDate)));
    setSavedNotice(null);
  }

  function handleOpeningFloatChange(val: string) {
    setOpeningFloatInput(val);
    const num = Number(val.replace(",", "."));
    if (Number.isFinite(num) && num >= 0) {
      saveOpeningFloat(dateIso, num);
    }
  }

  const paidBookingsForDay = useMemo(() => {
    return bookings.filter((b) => {
      if (b.status !== "retirado") return false;
      const effectiveDate = b.paidAt ? b.paidAt.slice(0, 10) : b.dateIso;
      return effectiveDate === dateIso;
    });
  }, [bookings, dateIso]);

  const movementsForDay = useMemo(() => {
    return movements.filter((m) => m.dateIso === dateIso);
  }, [movements, dateIso]);

  const metrics = useMemo(() => {
    const totalsByMethod: Record<PaymentMethod, number> = {
      pix: 0,
      dinheiro: 0,
      cartao_debito: 0,
      cartao_credito: 0,
    };

    for (const item of paidBookingsForDay) {
      const method = item.paymentMethod ?? "pix";
      totalsByMethod[method] += item.paidAmount ?? item.price;
    }

    const serviceRevenue = Object.values(totalsByMethod).reduce((a, b) => a + b, 0);
    const serviceCount = paidBookingsForDay.length;
    const avgTicket = serviceCount > 0 ? serviceRevenue / serviceCount : 0;

    let suppliesTotal = 0;
    let withdrawalsTotal = 0;
    let suppliesCash = 0;
    let withdrawalsCash = 0;

    for (const m of movementsForDay) {
      if (m.type === "suprimento") {
        suppliesTotal += m.amount;
        if (m.method === "dinheiro") suppliesCash += m.amount;
      } else {
        withdrawalsTotal += m.amount;
        if (m.method === "dinheiro") withdrawalsCash += m.amount;
      }
    }

    const openingFloat = Math.max(0, Number(openingFloatInput.replace(",", ".")) || 0);
    const expectedCashInDrawer =
      openingFloat + totalsByMethod.dinheiro + suppliesCash - withdrawalsCash;

    const countedRaw = countedCashInput.trim();
    const countedCash =
      countedRaw === ""
        ? expectedCashInDrawer
        : Math.max(0, Number(countedRaw.replace(",", ".")) || 0);

    const difference = countedCash - expectedCashInDrawer;
    const netResult = serviceRevenue + suppliesTotal - withdrawalsTotal;

    return {
      totalsByMethod,
      serviceRevenue,
      serviceCount,
      avgTicket,
      suppliesTotal,
      withdrawalsTotal,
      openingFloat,
      expectedCashInDrawer,
      countedCash,
      difference,
      netResult,
    };
  }, [countedCashInput, movementsForDay, openingFloatInput, paidBookingsForDay]);

  function handleAddMovement(event: FormEvent) {
    event.preventDefault();
    const amount = Number(movAmount.replace(",", "."));
    if (!movDesc.trim() || !Number.isFinite(amount) || amount <= 0) return;

    onAddMovement({
      id: `MOV-${Date.now().toString().slice(-6)}`,
      dateIso,
      type: movType,
      description: movDesc.trim(),
      amount,
      method: movMethod,
      createdAt: new Date().toISOString(),
    });

    setMovDesc("");
    setMovAmount("");
  }

  function handleCloseCashRegister(event: FormEvent) {
    event.preventDefault();
    const record: CashClosingRecord = {
      id: `CX-${Date.now().toString().slice(-6)}`,
      dateIso,
      openingFloat: metrics.openingFloat,
      totalsByMethod: { ...metrics.totalsByMethod },
      serviceRevenue: metrics.serviceRevenue,
      serviceCount: metrics.serviceCount,
      suppliesTotal: metrics.suppliesTotal,
      withdrawalsTotal: metrics.withdrawalsTotal,
      expectedCashInDrawer: metrics.expectedCashInDrawer,
      countedCashInDrawer: metrics.countedCash,
      difference: metrics.difference,
      notes: closingNotes.trim(),
      closedAt: new Date().toISOString(),
    };
    onSaveClosing(record);
    setClosingNotes("");
    setSavedNotice(`Fechamento ${record.id} salvo para ${formatIsoDateShort(dateIso)}.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 print:border-0 print:bg-transparent print:p-0">
        <div>
          <h2 className="font-display text-xl font-bold">
            Fechamento de Caixa · {formatIsoDateShort(dateIso)}
          </h2>
          <p className="text-xs text-muted-foreground">
            Consolida atendimentos finalizados, meios de pagamento, suprimentos, sangrias e conferência de gaveta.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <span>Data:</span>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => handleDateChange(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
            />
          </label>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold hover:border-primary/50"
          >
            <Printer aria-hidden="true" className="size-4" />
            Imprimir relatório
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Faturamento de serviços"
          value={brl(metrics.serviceRevenue)}
          sub={`${metrics.serviceCount} veículo(s) · Ticket médio ${brl(metrics.avgTicket)}`}
          accent="text-success"
        />
        <SummaryCard
          label="Suprimentos / Entradas"
          value={brl(metrics.suppliesTotal)}
          sub="Reforços extras de caixa"
          accent="text-primary-glow"
        />
        <SummaryCard
          label="Sangrias / Despesas"
          value={`-${brl(metrics.withdrawalsTotal)}`}
          sub="Retiradas e gastos do dia"
          accent="text-amber-300"
        />
        <SummaryCard
          label="Saldo líquido do dia"
          value={brl(metrics.netResult)}
          sub="Serviços + Suprimentos - Sangrias"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-display text-base font-bold">
              Recebimentos por forma de pagamento
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {METHODS.map((method) => (
                <div
                  key={method}
                  className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-4 py-3 text-sm"
                >
                  <span className="text-muted-foreground">
                    {PAYMENT_METHOD_LABELS[method]}
                  </span>
                  <span className="font-display text-lg font-bold">
                    {brl(metrics.totalsByMethod[method])}
                  </span>
                </div>
              ))}
            </div>

            {paidBookingsForDay.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Atendimentos pagos no dia
                </p>
                <div className="mt-2 divide-y divide-border rounded-xl border border-border bg-background/40 text-xs">
                  {paidBookingsForDay.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <div>
                        <span className="font-mono font-bold text-primary-glow">{b.id}</span>{" "}
                        <span className="font-semibold text-foreground">{b.customerName}</span>{" "}
                        <span className="text-muted-foreground">
                          ({b.vehicleModel || b.size})
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="font-bold">{brl(b.paidAmount ?? b.price)}</span>{" "}
                        <span className="text-muted-foreground">
                          · {PAYMENT_METHOD_LABELS[b.paymentMethod ?? "pix"]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-display text-base font-bold">
              Suprimentos e Sangrias / Despesas
            </h3>

            <form
              onSubmit={handleAddMovement}
              className="mt-4 grid gap-2.5 sm:grid-cols-[120px_minmax(0,1fr)_110px_140px_auto] print:hidden"
            >
              <select
                aria-label="Tipo de movimentação"
                value={movType}
                onChange={(e) => setMovType(e.target.value as CashMovementType)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              >
                <option value="sangria">Sangria (-)</option>
                <option value="suprimento">Suprimento (+)</option>
              </select>
              <input
                type="text"
                required
                value={movDesc}
                onChange={(e) => setMovDesc(e.target.value)}
                placeholder="Ex.: Compra de microfibra / Sangria"
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              />
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={movAmount}
                onChange={(e) => setMovAmount(e.target.value)}
                placeholder="Valor R$"
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              />
              <select
                aria-label="Meio da movimentação"
                value={movMethod}
                onChange={(e) => setMovMethod(e.target.value as PaymentMethod)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {PAYMENT_METHOD_LABELS[m]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                Lançar
              </button>
            </form>

            {movementsForDay.length === 0 ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Nenhuma sangria ou suprimento registrado nesta data.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-background/40 text-xs">
                {movementsForDay.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      {m.type === "suprimento" ? (
                        <ArrowUpCircle aria-hidden="true" className="size-4 text-success" />
                      ) : (
                        <ArrowDownCircle aria-hidden="true" className="size-4 text-amber-300" />
                      )}
                      <div>
                        <p className="font-semibold text-foreground">{m.description}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {m.type === "suprimento" ? "Suprimento" : "Sangria"} ·{" "}
                          {PAYMENT_METHOD_LABELS[m.method]}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-bold ${
                          m.type === "suprimento" ? "text-success" : "text-amber-300"
                        }`}
                      >
                        {m.type === "suprimento" ? "+" : "-"}
                        {brl(m.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveMovement(m.id)}
                        aria-label="Remover lançamento"
                        className="text-muted-foreground hover:text-red-300 print:hidden"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <form
            onSubmit={handleCloseCashRegister}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <Calculator aria-hidden="true" className="size-5 text-primary-glow" />
              Conferência de gaveta
            </h3>

            <div className="mt-4 space-y-3 text-sm">
              <label className="block">
                <span className="text-xs font-semibold text-muted-foreground">
                  Fundo de troco inicial (Dinheiro R$)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingFloatInput}
                  onChange={(e) => handleOpeningFloatChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary"
                />
              </label>

              <div className="rounded-xl border border-border bg-background/60 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Saldo esperado em dinheiro</span>
                  <span className="font-display text-base font-extrabold text-foreground">
                    {brl(metrics.expectedCashInDrawer)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Troco + Dinheiro de serviços + Suprimentos (Dinheiro) - Sangrias (Dinheiro)
                </p>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-muted-foreground">
                  Valor contado na gaveta (R$)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={countedCashInput}
                  onChange={(e) => setCountedCashInput(e.target.value)}
                  placeholder={String(metrics.expectedCashInDrawer)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary"
                />
              </label>

              <div
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                  Math.abs(metrics.difference) < 0.01
                    ? "border-success/40 bg-success/10 text-success"
                    : metrics.difference > 0
                      ? "border-blue-500/40 bg-blue-500/10 text-blue-300"
                      : "border-red-500/40 bg-red-500/10 text-red-300"
                }`}
              >
                <span>Diferença / Quebra de caixa</span>
                <span>
                  {Math.abs(metrics.difference) < 0.01
                    ? "Caixa batido (R$ 0)"
                    : metrics.difference > 0
                      ? `Sobra +${brl(metrics.difference)}`
                      : `Falta -${brl(Math.abs(metrics.difference))}`}
                </span>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-muted-foreground">
                  Observações do fechamento
                </span>
                <textarea
                  rows={2}
                  value={closingNotes}
                  onChange={(e) => setClosingNotes(e.target.value)}
                  placeholder="Ex.: Caixa conferido às 18:30 pelo Marcos."
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs outline-none focus:border-primary"
                />
              </label>
            </div>

            {savedNotice && (
              <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-success/15 p-2.5 text-xs font-semibold text-success">
                <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                {savedNotice}
              </p>
            )}

            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-success px-5 py-3 text-sm font-bold text-success-foreground print:hidden"
            >
              Encerrar e salvar fechamento
            </button>
          </form>
        </aside>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-display text-base font-bold">
          Histórico de fechamentos salvos
        </h3>
        {closings.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Nenhum fechamento encerrado ainda. Ao clicar em &ldquo;Encerrar e salvar fechamento&rdquo;, o registro aparecerá aqui.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {closings.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background/50 p-4 text-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-primary-glow">{c.id}</span>
                    <span className="font-bold text-foreground">
                      {formatIsoDateShort(c.dateIso)}
                    </span>
                    <span className="text-muted-foreground">
                      ({c.serviceCount} veículo(s))
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    Pix {brl(c.totalsByMethod.pix)} · Dinheiro {brl(c.totalsByMethod.dinheiro)} ·
                    Débito {brl(c.totalsByMethod.cartao_debito)} · Crédito{" "}
                    {brl(c.totalsByMethod.cartao_credito)}
                  </p>
                  {c.notes && <p className="text-muted-foreground">Obs.: {c.notes}</p>}
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-display text-base font-extrabold text-success">
                      {brl(c.serviceRevenue)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Gaveta: {brl(c.countedCashInDrawer)} (
                      {Math.abs(c.difference) < 0.01
                        ? "batido"
                        : c.difference > 0
                          ? `+${brl(c.difference)}`
                          : `-${brl(Math.abs(c.difference))}`}
                      )
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveClosing(c.id)}
                    aria-label="Excluir fechamento"
                    className="text-muted-foreground hover:text-red-300 print:hidden"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  accent = "text-foreground",
}: {
  label: string;
  value: string;
  sub: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-extrabold ${accent}`}>{value}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{sub}</p>
    </div>
  );
}

