import { ShieldCheck, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { type BookingRecord, type EntryChecklist } from "@/lib/store";

interface ChecklistModalProps {
  booking: BookingRecord;
  onClose: () => void;
  onSave: (bookingId: string, checklist: EntryChecklist) => void;
}

const CHECK_ITEMS: ReadonlyArray<{ key: keyof Pick<EntryChecklist, "latariaOk" | "vidrosOk" | "interiorOk" | "pertencesRetirados">; label: string }> = [
  { key: "latariaOk", label: "Lataria e pintura conferidas (sem novas avarias não registradas)" },
  { key: "vidrosOk", label: "Vidros, faróis e retrovisores íntegros" },
  { key: "interiorOk", label: "Bancos, painel e acabamentos internos conferidos" },
  { key: "pertencesRetirados", label: "Pertences pessoais conferidos / retirados pelo cliente" },
];

/** Modal para registro do checklist de entrada do veículo. */
export function ChecklistModal({ booking, onClose, onSave }: ChecklistModalProps) {
  const [form, setForm] = useState<EntryChecklist>(booking.checklist);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSave(booking.id, {
      ...form,
      plate: form.plate.trim().toUpperCase(),
      notes: form.notes.trim(),
      checkedAt: new Date().toISOString(),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklist-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary-glow">
              {booking.id} · {booking.customerName}
            </p>
            <h2 id="checklist-title" className="mt-1 flex items-center gap-2 font-display text-xl font-bold">
              <ShieldCheck aria-hidden="true" className="size-5 text-success" />
              Checklist de entrada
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

        <div className="mt-5 space-y-3">
          <label className="block text-sm">
            <span className="font-semibold">Placa do veículo</span>
            <input
              type="text"
              value={form.plate}
              onChange={(e) => setForm((prev) => ({ ...prev, plate: e.target.value }))}
              placeholder="Ex.: ABC-1D23"
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm uppercase outline-none focus:border-primary"
            />
          </label>

          <div className="space-y-2 pt-1">
            {CHECK_ITEMS.map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/50 p-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={form[item.key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="mt-0.5 size-4 accent-emerald-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <label className="block text-sm">
            <span className="font-semibold">Observações / avarias prévias</span>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Ex.: Pequeno risco no para-choque traseiro, roda dianteira direita ralada..."
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>
        </div>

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
            Salvar checklist
          </button>
        </div>
      </form>
    </div>
  );
}

