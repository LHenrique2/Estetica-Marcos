export type VehicleSize = "hatch" | "seda" | "suv";
export type ServiceId = string;
export type ServiceIconKey = "lavagem" | "interna" | "cera" | "shield" | "car" | "wrench";

export interface PriceDuration {
  price: number;
  min: number;
}

export interface ServiceItem {
  id: ServiceId;
  name: string;
  desc: string;
  icon?: ServiceIconKey;
  table: Record<VehicleSize, PriceDuration>;
}

export const VEHICLE_SIZES: ReadonlyArray<{ id: VehicleSize; label: string; hint: string }> = [
  { id: "hatch", label: "Hatch", hint: "Gol, Onix, Polo, HB20" },
  { id: "seda", label: "Sedã", hint: "Corolla, Civic, Virtus, Cruze" },
  { id: "suv", label: "SUV / Picape", hint: "Compass, T-Cross, Hilux, Toro" },
];

export const DEFAULT_SERVICES: readonly ServiceItem[] = [
  {
    id: "lavagem",
    name: "Lavagem Detalhada",
    desc: "Pré-lavagem com snow foam, pincelamento de emblemas, rodas, caixas de roda e secagem sem marcas.",
    icon: "lavagem",
    table: {
      hatch: { price: 80, min: 75 },
      seda: { price: 95, min: 90 },
      suv: { price: 115, min: 105 },
    },
  },
  {
    id: "interna",
    name: "Limpeza Interna",
    desc: "Aspiração profunda, higienização de painel, console, portas, tapetes e condicionamento sem brilho oleoso.",
    icon: "interna",
    table: {
      hatch: { price: 90, min: 75 },
      seda: { price: 105, min: 90 },
      suv: { price: 130, min: 105 },
    },
  },
  {
    id: "cera",
    name: "Aplicação de Cera",
    desc: "Descontaminação leve da pintura e proteção com cera de carnaúba/polímeros para brilho intenso e hidrorrepelência.",
    icon: "cera",
    table: {
      hatch: { price: 70, min: 45 },
      seda: { price: 85, min: 50 },
      suv: { price: 105, min: 60 },
    },
  },
];

export const SERVICES = DEFAULT_SERVICES;

export const DEFAULT_COMBO: Record<VehicleSize, PriceDuration> = {
  hatch: { price: 210, min: 180 },
  seda: { price: 250, min: 210 },
  suv: { price: 310, min: 240 },
};

export const COMBO = DEFAULT_COMBO;

export const COMBO_CORE_IDS = ["lavagem", "interna", "cera"] as const;

export const SLOTS = ["08:00", "10:30", "13:30", "16:00"] as const;

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

/** Formata um valor numérico em Real brasileiro (BRL). */
export function brl(value: number): string {
  return brlFormatter.format(value);
}

/** Formata uma duração em minutos para texto legível (ex.: "1h 30min"). */
export function fmtDur(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
}

/** Calcula preço, duração e economia quando os serviços do combo são selecionados. */
export function calculateBookingSummary(
  size: VehicleSize,
  selectedIds: readonly ServiceId[],
  servicesList: readonly ServiceItem[] = DEFAULT_SERVICES,
  comboTable: Record<VehicleSize, PriceDuration> = DEFAULT_COMBO,
): { price: number; min: number; discount: number; isCombo: boolean } {
  const uniqueIds = Array.from(new Set(selectedIds));
  const coreAvailable = COMBO_CORE_IDS.every((coreId) =>
    servicesList.some((s) => s.id === coreId),
  );
  const hasCoreCombo =
    coreAvailable && COMBO_CORE_IDS.every((coreId) => uniqueIds.includes(coreId));

  const regularTotal = uniqueIds.reduce(
    (acc, id) => {
      const service = servicesList.find((item) => item.id === id);
      if (!service) return acc;
      return {
        price: acc.price + service.table[size].price,
        min: acc.min + service.table[size].min,
      };
    },
    { price: 0, min: 0 },
  );

  if (hasCoreCombo) {
    const extraServices = uniqueIds.filter(
      (id) => !(COMBO_CORE_IDS as readonly string[]).includes(id),
    );
    const extraTotals = extraServices.reduce(
      (acc, id) => {
        const service = servicesList.find((item) => item.id === id);
        if (!service) return acc;
        return {
          price: acc.price + service.table[size].price,
          min: acc.min + service.table[size].min,
        };
      },
      { price: 0, min: 0 },
    );

    const combo = comboTable[size];
    const finalPrice = combo.price + extraTotals.price;
    const finalMin = combo.min + extraTotals.min;
    return {
      price: finalPrice,
      min: finalMin,
      discount: Math.max(0, regularTotal.price - finalPrice),
      isCombo: extraServices.length === 0,
    };
  }

  return {
    price: regularTotal.price,
    min: regularTotal.min,
    discount: 0,
    isCombo: false,
  };
}

/** Retorna as próximas 14 datas disponíveis (excluindo domingos) a partir de hoje. */
export function getUpcomingBookingDays(count = 14): Array<{ iso: string; label: string; weekday: string }> {
  const days: Array<{ iso: string; label: string; weekday: string }> = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  const weekdayFmt = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
  const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });

  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() === 0) continue; // Fechado aos domingos
    const iso = cursor.toISOString().slice(0, 10);
    days.push({
      iso,
      label: dateFmt.format(cursor),
      weekday: weekdayFmt.format(cursor).replace(".", ""),
    });
  }

  return days;
}
