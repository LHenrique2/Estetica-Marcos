import {
  COMBO,
  DEFAULT_COMBO,
  DEFAULT_SERVICES,
  type PriceDuration,
  SERVICES,
  SLOTS,
  type ServiceId,
  type ServiceItem,
  type VehicleSize,
} from "./booking";

export type BookingStatus =
  | "agendado"
  | "em_atendimento"
  | "pronto"
  | "retirado"
  | "cancelado";

export type PaymentMethod =
  | "pix"
  | "dinheiro"
  | "cartao_debito"
  | "cartao_credito";

export interface EntryChecklist {
  latariaOk: boolean;
  vidrosOk: boolean;
  interiorOk: boolean;
  pertencesRetirados: boolean;
  plate: string;
  notes: string;
  checkedAt?: string;
}

export interface BookingRecord {
  id: string;
  size: VehicleSize;
  services: ServiceId[];
  dateIso: string;
  dateLabel: string;
  slot: string;
  customerName: string;
  phone: string;
  vehicleModel: string;
  price: number;
  min: number;
  isCombo: boolean;
  status: BookingStatus;
  createdAt: string;
  paymentMethod?: PaymentMethod;
  paidAmount?: number;
  paidAt?: string;
  checklist: EntryChecklist;
}

export type CashMovementType = "suprimento" | "sangria";

export interface CashMovement {
  id: string;
  dateIso: string;
  type: CashMovementType;
  description: string;
  amount: number;
  method: PaymentMethod;
  createdAt: string;
}

export interface CashClosingRecord {
  id: string;
  dateIso: string;
  openingFloat: number;
  totalsByMethod: Record<PaymentMethod, number>;
  serviceRevenue: number;
  serviceCount: number;
  suppliesTotal: number;
  withdrawalsTotal: number;
  expectedCashInDrawer: number;
  countedCashInDrawer: number;
  difference: number;
  notes: string;
  closedAt: string;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  cartao_debito: "Cartão de Débito",
  cartao_credito: "Cartão de Crédito",
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
  agendado: "Agendado",
  em_atendimento: "Em atendimento",
  pronto: "Pronto",
  retirado: "Retirado / Pago",
  cancelado: "Cancelado",
};

const BOOKINGS_KEY = "estetica-bookings";
const SERVICES_KEY = "estetica-services";
const COMBO_KEY = "estetica-combo";
const MOVEMENTS_KEY = "estetica-cash-movements";
const CLOSINGS_KEY = "estetica-cash-closings";
const OPENING_FLOAT_KEY = "estetica-opening-floats";
const ADMIN_PIN_KEY = "estetica-admin-pin";
const ADMIN_SESSION_KEY = "estetica-admin-auth";

export const DEFAULT_ADMIN_PIN = "1234";

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatIsoDateShort(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function createEmptyChecklist(): EntryChecklist {
  return {
    latariaOk: true,
    vidrosOk: true,
    interiorOk: true,
    pertencesRetirados: true,
    plate: "",
    notes: "",
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora falha caso storage esteja bloqueado
  }
}

function normalizeBooking(raw: Partial<BookingRecord>): BookingRecord {
  return {
    id: raw.id ?? `EM-${Math.floor(1000 + Math.random() * 9000)}`,
    size: raw.size ?? "hatch",
    services: Array.isArray(raw.services) ? raw.services : ["lavagem"],
    dateIso: raw.dateIso ?? getTodayIso(),
    dateLabel: raw.dateLabel ?? formatIsoDateShort(raw.dateIso ?? getTodayIso()),
    slot: raw.slot ?? SLOTS[0],
    customerName: raw.customerName ?? "Cliente",
    phone: raw.phone ?? "",
    vehicleModel: raw.vehicleModel ?? "",
    price: typeof raw.price === "number" ? raw.price : 0,
    min: typeof raw.min === "number" ? raw.min : 60,
    isCombo: Boolean(raw.isCombo),
    status: raw.status ?? "agendado",
    createdAt: raw.createdAt ?? new Date().toISOString(),
    paymentMethod: raw.paymentMethod,
    paidAmount: raw.paidAmount,
    paidAt: raw.paidAt,
    checklist: {
      ...createEmptyChecklist(),
      ...(raw.checklist ?? {}),
    },
  };
}

function buildInitialDemoBookings(): BookingRecord[] {
  const today = getTodayIso();
  const todayLabel = `Hoje, ${formatIsoDateShort(today).slice(0, 5)}`;
  const nowIso = new Date().toISOString();

  return [
    {
      id: "EM-1042",
      size: "seda",
      services: ["lavagem", "interna", "cera"],
      dateIso: today,
      dateLabel: todayLabel,
      slot: SLOTS[0],
      customerName: "Carlos Eduardo",
      phone: "(11) 98765-4321",
      vehicleModel: "Toyota Corolla Prata",
      price: COMBO.seda.price,
      min: COMBO.seda.min,
      isCombo: true,
      status: "retirado",
      createdAt: nowIso,
      paymentMethod: "pix",
      paidAmount: COMBO.seda.price,
      paidAt: nowIso,
      checklist: {
        latariaOk: true,
        vidrosOk: true,
        interiorOk: true,
        pertencesRetirados: true,
        plate: "ABC-1D23",
        notes: "Leve risco no para-choque traseiro direito.",
        checkedAt: nowIso,
      },
    },
    {
      id: "EM-1043",
      size: "suv",
      services: ["lavagem", "cera"],
      dateIso: today,
      dateLabel: todayLabel,
      slot: SLOTS[1],
      customerName: "Mariana Souza",
      phone: "(11) 99123-4567",
      vehicleModel: "Jeep Compass Preto",
      price: SERVICES[0].table.suv.price + SERVICES[2].table.suv.price,
      min: SERVICES[0].table.suv.min + SERVICES[2].table.suv.min,
      isCombo: false,
      status: "em_atendimento",
      createdAt: nowIso,
      checklist: {
        latariaOk: true,
        vidrosOk: true,
        interiorOk: true,
        pertencesRetirados: true,
        plate: "FGH-4E56",
        notes: "Sem avarias aparentes na entrada.",
        checkedAt: nowIso,
      },
    },
    {
      id: "EM-1044",
      size: "hatch",
      services: ["interna"],
      dateIso: today,
      dateLabel: todayLabel,
      slot: SLOTS[2],
      customerName: "Rafael Lima",
      phone: "(11) 98234-5678",
      vehicleModel: "VW Polo Branco",
      price: SERVICES[1].table.hatch.price,
      min: SERVICES[1].table.hatch.min,
      isCombo: false,
      status: "agendado",
      createdAt: nowIso,
      checklist: createEmptyChecklist(),
    },
  ];
}

export function loadServices(): ServiceItem[] {
  const stored = safeReadJson<ServiceItem[] | null>(SERVICES_KEY, null);
  if (!Array.isArray(stored) || stored.length === 0) {
    return DEFAULT_SERVICES.map((item) => ({
      ...item,
      table: {
        hatch: { ...item.table.hatch },
        seda: { ...item.table.seda },
        suv: { ...item.table.suv },
      },
    }));
  }
  return stored;
}

export function saveServices(services: ServiceItem[]): void {
  safeWriteJson(SERVICES_KEY, services);
}

export function loadCombo(): Record<VehicleSize, PriceDuration> {
  const stored = safeReadJson<Record<VehicleSize, PriceDuration> | null>(COMBO_KEY, null);
  if (!stored || !stored.hatch || !stored.seda || !stored.suv) {
    return {
      hatch: { ...DEFAULT_COMBO.hatch },
      seda: { ...DEFAULT_COMBO.seda },
      suv: { ...DEFAULT_COMBO.suv },
    };
  }
  return stored;
}

export function saveCombo(combo: Record<VehicleSize, PriceDuration>): void {
  safeWriteJson(COMBO_KEY, combo);
}

export function resetServicesCatalog(): {
  services: ServiceItem[];
  combo: Record<VehicleSize, PriceDuration>;
} {
  const services = DEFAULT_SERVICES.map((item) => ({
    ...item,
    table: {
      hatch: { ...item.table.hatch },
      seda: { ...item.table.seda },
      suv: { ...item.table.suv },
    },
  }));
  const combo: Record<VehicleSize, PriceDuration> = {
    hatch: { ...DEFAULT_COMBO.hatch },
    seda: { ...DEFAULT_COMBO.seda },
    suv: { ...DEFAULT_COMBO.suv },
  };
  saveServices(services);
  saveCombo(combo);
  return { services, combo };
}

export function loadBookings(): BookingRecord[] {
  const existing = safeReadJson<Partial<BookingRecord>[] | null>(BOOKINGS_KEY, null);
  if (existing === null) {
    const seeded = buildInitialDemoBookings();
    safeWriteJson(BOOKINGS_KEY, seeded);
    return seeded;
  }
  return existing.map(normalizeBooking);
}

export function saveBookings(bookings: BookingRecord[]): void {
  safeWriteJson(BOOKINGS_KEY, bookings);
}

export function addBooking(booking: BookingRecord): BookingRecord[] {
  const current = loadBookings();
  const next = [booking, ...current];
  saveBookings(next);
  return next;
}

export function loadCashMovements(): CashMovement[] {
  return safeReadJson<CashMovement[]>(MOVEMENTS_KEY, []);
}

export function saveCashMovements(movements: CashMovement[]): void {
  safeWriteJson(MOVEMENTS_KEY, movements);
}

export function loadOpeningFloat(dateIso: string): number {
  const map = safeReadJson<Record<string, number>>(OPENING_FLOAT_KEY, {});
  return typeof map[dateIso] === "number" ? map[dateIso] : 150;
}

export function saveOpeningFloat(dateIso: string, amount: number): void {
  const map = safeReadJson<Record<string, number>>(OPENING_FLOAT_KEY, {});
  map[dateIso] = amount;
  safeWriteJson(OPENING_FLOAT_KEY, map);
}

export function loadCashClosings(): CashClosingRecord[] {
  return safeReadJson<CashClosingRecord[]>(CLOSINGS_KEY, []);
}

export function saveCashClosings(closings: CashClosingRecord[]): void {
  safeWriteJson(CLOSINGS_KEY, closings);
}

export function getAdminPin(): string {
  try {
    return localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_ADMIN_PIN;
  } catch {
    return DEFAULT_ADMIN_PIN;
  }
}

export function setAdminPin(pin: string): void {
  try {
    localStorage.setItem(ADMIN_PIN_KEY, pin);
  } catch {
    // Ignora falha de storage
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authenticated: boolean): void {
  try {
    if (authenticated) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignora falha de storage
  }
}

export function resetDemoData(): {
  bookings: BookingRecord[];
  movements: CashMovement[];
  closings: CashClosingRecord[];
} {
  const bookings = buildInitialDemoBookings();
  saveBookings(bookings);
  saveCashMovements([]);
  saveCashClosings([]);
  return { bookings, movements: [], closings: [] };
}

export function buildWhatsAppLink(phone: string, message: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const fullNumber = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

