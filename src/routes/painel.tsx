import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Calculator,
  CalendarDays,
  ExternalLink,
  LogOut,
  RotateCcw,
  Settings,
  Sparkles,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { AdminLockScreen } from "@/components/admin/AdminLockScreen";
import { BookingsTab } from "@/components/admin/BookingsTab";
import { CashClosingTab } from "@/components/admin/CashClosingTab";
import { ChecklistModal } from "@/components/admin/ChecklistModal";
import { NewBookingModal } from "@/components/admin/NewBookingModal";
import { PaymentModal } from "@/components/admin/PaymentModal";
import { ServicesTab } from "@/components/admin/ServicesTab";
import { type PriceDuration, type ServiceItem, type VehicleSize } from "@/lib/booking";
import {
  type BookingRecord,
  type BookingStatus,
  type CashClosingRecord,
  type CashMovement,
  type EntryChecklist,
  type PaymentMethod,
  isAdminAuthenticated,
  loadBookings,
  loadCashClosings,
  loadCashMovements,
  loadCombo,
  loadServices,
  resetDemoData,
  resetServicesCatalog,
  saveBookings,
  saveCashClosings,
  saveCashMovements,
  saveCombo,
  saveServices,
  setAdminAuthenticated,
  setAdminPin,
} from "@/lib/store";

export const Route = createFileRoute("/painel")({
  head: () => ({
    meta: [
      { title: "Painel Administrativo — Estética do Marcos" },
      { name: "description", content: "Gestão de agenda, checklist de entrada, serviços, preços e fechamento de caixa." },
    ],
  }),
  component: PainelPage,
});

type AdminTab = "atendimentos" | "servicos" | "caixa" | "config";

function PainelPage() {
  const [authenticated, setAuthenticated] = useState(() => isAdminAuthenticated());
  const [activeTab, setActiveTab] = useState<AdminTab>("atendimentos");

  const [services, setServices] = useState<ServiceItem[]>(() => loadServices());
  const [combo, setCombo] = useState<Record<VehicleSize, PriceDuration>>(() => loadCombo());
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());
  const [movements, setMovements] = useState<CashMovement[]>(() => loadCashMovements());
  const [closings, setClosings] = useState<CashClosingRecord[]>(() => loadCashClosings());

  const [checklistTarget, setChecklistTarget] = useState<BookingRecord | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<BookingRecord | null>(null);
  const [newBookingOpen, setNewBookingOpen] = useState(false);

  const [newPin, setNewPin] = useState("");
  const [pinSavedMsg, setPinSavedMsg] = useState<string | null>(null);

  function handleUnlock() {
    setAdminAuthenticated(true);
    setAuthenticated(true);
  }

  function handleLogout() {
    setAdminAuthenticated(false);
    setAuthenticated(false);
  }

  function updateBookings(next: BookingRecord[]) {
    setBookings(next);
    saveBookings(next);
  }

  function handleChangeStatus(bookingId: string, nextStatus: BookingStatus) {
    updateBookings(
      bookings.map((b) => (b.id === bookingId ? { ...b, status: nextStatus } : b)),
    );
  }

  function handleSaveChecklist(bookingId: string, checklist: EntryChecklist) {
    updateBookings(
      bookings.map((b) => (b.id === bookingId ? { ...b, checklist } : b)),
    );
    setChecklistTarget(null);
  }

  function handleConfirmPayment(
    bookingId: string,
    method: PaymentMethod,
    paidAmount: number,
  ) {
    const nowIso = new Date().toISOString();
    updateBookings(
      bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: "retirado",
              paymentMethod: method,
              paidAmount,
              paidAt: nowIso,
            }
          : b,
      ),
    );
    setPaymentTarget(null);
  }

  function handleCreateBooking(booking: BookingRecord) {
    updateBookings([booking, ...bookings]);
    setNewBookingOpen(false);
  }

  function handleSaveService(service: ServiceItem, isEditing: boolean) {
    const next = isEditing
      ? services.map((s) => (s.id === service.id ? service : s))
      : [...services, service];
    setServices(next);
    saveServices(next);
  }

  function handleDeleteService(serviceId: string) {
    if (services.length <= 1) return;
    const next = services.filter((s) => s.id !== serviceId);
    setServices(next);
    saveServices(next);
  }

  function handleSaveCombo(nextCombo: Record<VehicleSize, PriceDuration>) {
    setCombo(nextCombo);
    saveCombo(nextCombo);
  }

  function handleResetCatalog() {
    const reset = resetServicesCatalog();
    setServices(reset.services);
    setCombo(reset.combo);
  }

  function handleAddMovement(movement: CashMovement) {
    const next = [movement, ...movements];
    setMovements(next);
    saveCashMovements(next);
  }

  function handleRemoveMovement(movementId: string) {
    const next = movements.filter((m) => m.id !== movementId);
    setMovements(next);
    saveCashMovements(next);
  }

  function handleSaveClosing(closing: CashClosingRecord) {
    const next = [closing, ...closings];
    setClosings(next);
    saveCashClosings(next);
  }

  function handleRemoveClosing(closingId: string) {
    const next = closings.filter((c) => c.id !== closingId);
    setClosings(next);
    saveCashClosings(next);
  }

  function handlePinSubmit(event: FormEvent) {
    event.preventDefault();
    if (newPin.trim().length < 4) {
      setPinSavedMsg("Use pelo menos 4 dígitos para o PIN.");
      return;
    }
    setAdminPin(newPin.trim());
    setNewPin("");
    setPinSavedMsg("PIN atualizado com sucesso.");
  }

  function handleResetDemo() {
    const reset = resetDemoData();
    setBookings(reset.bookings);
    setMovements(reset.movements);
    setClosings(reset.closings);
  }

  if (!authenticated) {
    return <AdminLockScreen onUnlock={handleUnlock} />;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary-glow">
            Área administrativa
          </p>
          <h1 className="font-display text-3xl font-extrabold">
            Painel da Estética do Marcos
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold hover:border-primary/50"
          >
            <ExternalLink aria-hidden="true" className="size-3.5" />
            Ver loja
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            Bloquear
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Seções do painel"
        className="mt-6 flex flex-wrap gap-2 print:hidden"
      >
        <TabButton
          active={activeTab === "atendimentos"}
          onClick={() => setActiveTab("atendimentos")}
          icon={<CalendarDays aria-hidden="true" className="size-4" />}
          label="Agenda e Atendimentos"
        />
        <TabButton
          active={activeTab === "servicos"}
          onClick={() => setActiveTab("servicos")}
          icon={<Sparkles aria-hidden="true" className="size-4" />}
          label="Serviços e Preços"
        />
        <TabButton
          active={activeTab === "caixa"}
          onClick={() => setActiveTab("caixa")}
          icon={<Calculator aria-hidden="true" className="size-4" />}
          label="Fechamento de Caixa"
        />
        <TabButton
          active={activeTab === "config"}
          onClick={() => setActiveTab("config")}
          icon={<Settings aria-hidden="true" className="size-4" />}
          label="Configurações"
        />
      </div>

      <div className="mt-6">
        {activeTab === "atendimentos" && (
          <BookingsTab
            bookings={bookings}
            services={services}
            onChangeStatus={handleChangeStatus}
            onOpenChecklist={setChecklistTarget}
            onOpenPayment={setPaymentTarget}
            onOpenNewBooking={() => setNewBookingOpen(true)}
          />
        )}

        {activeTab === "servicos" && (
          <ServicesTab
            services={services}
            combo={combo}
            onSaveService={handleSaveService}
            onDeleteService={handleDeleteService}
            onSaveCombo={handleSaveCombo}
            onResetCatalog={handleResetCatalog}
          />
        )}

        {activeTab === "caixa" && (
          <CashClosingTab
            bookings={bookings}
            movements={movements}
            closings={closings}
            onAddMovement={handleAddMovement}
            onRemoveMovement={handleRemoveMovement}
            onSaveClosing={handleSaveClosing}
            onRemoveClosing={handleRemoveClosing}
          />
        )}

        {activeTab === "config" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={handlePinSubmit}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="font-display text-lg font-bold">
                Alterar PIN do painel
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                O PIN é salvo localmente neste navegador.
              </p>
              <div className="mt-4 flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => {
                    setPinSavedMsg(null);
                    setNewPin(e.target.value);
                  }}
                  placeholder="Novo PIN (mín. 4 dígitos)"
                  className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
                >
                  Salvar PIN
                </button>
              </div>
              {pinSavedMsg && (
                <p className="mt-2 text-xs text-primary-glow">{pinSavedMsg}</p>
              )}
            </form>

            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-lg font-bold">
                Dados de demonstração
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Restaura os 3 atendimentos iniciais de exemplo e limpa movimentações/fechamentos do caixa local.
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold hover:border-primary/50"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Restaurar dados de exemplo
              </button>
            </div>
          </div>
        )}
      </div>

      {checklistTarget && (
        <ChecklistModal
          booking={checklistTarget}
          onClose={() => setChecklistTarget(null)}
          onSave={handleSaveChecklist}
        />
      )}

      {paymentTarget && (
        <PaymentModal
          booking={paymentTarget}
          onClose={() => setPaymentTarget(null)}
          onConfirm={handleConfirmPayment}
        />
      )}

      {newBookingOpen && (
        <NewBookingModal
          services={services}
          combo={combo}
          onClose={() => setNewBookingOpen(false)}
          onCreate={handleCreateBooking}
        />
      )}
    </main>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
        active
          ? "border-primary bg-primary/15 text-foreground"
          : "border-border bg-card text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
