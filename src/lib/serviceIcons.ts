import { Car, Droplets, type LucideIcon, ShieldCheck, Sofa, Sparkles, Wrench } from "lucide-react";
import type { ServiceIconKey } from "./booking";

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  lavagem: Droplets,
  interna: Sofa,
  cera: Sparkles,
  shield: ShieldCheck,
  car: Car,
  wrench: Wrench,
};

export const SERVICE_ICON_OPTIONS: ReadonlyArray<{ key: ServiceIconKey; label: string }> = [
  { key: "lavagem", label: "Lavagem / Água" },
  { key: "interna", label: "Interna / Estofado" },
  { key: "cera", label: "Brilho / Cera" },
  { key: "shield", label: "Proteção / Vitrificação" },
  { key: "car", label: "Estética / Carro" },
  { key: "wrench", label: "Detalhamento / Técnico" },
];

export function getServiceIcon(iconKey?: string): LucideIcon {
  if (!iconKey) return Sparkles;
  return SERVICE_ICONS[iconKey] ?? Sparkles;
}

