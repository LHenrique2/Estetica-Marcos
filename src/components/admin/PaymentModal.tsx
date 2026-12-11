import { Wallet, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { brl } from "@/lib/booking";
import {
  type BookingRecord,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
} from "@/lib/store";

interface PaymentModalProps {
  booking: BookingRecord;
  onClose: () => void;
  onConfirm: (bookingId: string, method: PaymentMethod, paidAmount: number) => void;
}

const METHODS: PaymentMethod[] = ["pix", "dinheiro", "cartao_debito", "cartao_credito"];

/** Modal de recebimento na retirada do veículo, alimentando o fechamento de caixa. */
export function PaymentModal({ booking, onClose, onConfirm }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>(booking.paymentMethod ?? "pix");
  const [amountInput, setAmountInput] = useState(
    String(booking.paidAmount ?? booking.price),
  );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = Number(amountInput.replace(",", "."));
    const finalAmount = Number.isFinite(parsed) && parsed >= 0 ? parsed : booking.price;
    onConfirm(booking.id, method, finalAmount);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary-glow">
              {booking.id} · {booking.customerName}
            </p>
            <h2 id="payment-title" className="mt-1 flex items-center gap-2 font-display text-xl font-bold">
              <Wallet aria-hidden="true" className="size-5 text-success" />
              Receber e finalizar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-background hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-border bg-background/60 p-3.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Valor previsto</span>
            <span className="font-bold">{brl(booking.price)}</span>
          </div>
        </div>

        <div className="mt-4">
          <span className="block text-sm font-semibold">Forma de pagamento</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {METHODS.map((item) => {
              const active = method === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMethod(item)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/40 text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {PAYMENT_METHOD_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>

        <label className="mt-4 block text-sm">
          <span className="font-semibold">Valor recebido (R$)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
          />
        </label>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold hover:bg-card"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-xl bg-success px-5 py-2.5 text-sm font-bold text-success-foreground"
          >
            Confirmar pagamento
          </button>
        </div>
      </form>
    </div>
  );
}

