import { Link } from "@tanstack/react-router";
import { CalendarCheck } from "lucide-react";
import hero from "@/assets/hero.jpg.asset.json";

/** Seção principal (hero) da página inicial com imagem de destaque e CTAs. */
export function HeroSection() {
  const heroSrc = hero.url.startsWith("/")
    ? `${import.meta.env.BASE_URL}${hero.url.slice(1)}`
    : hero.url;

  return (
    <section className="relative overflow-hidden">
      <img
        src={heroSrc}
        alt="Carro brilhando no estúdio da Estética do Marcos"
        fetchPriority="high"
        width={1792}
        height={1008}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-background via-background/70 to-background/20"
      />
      <div className="relative mx-auto flex min-h-[78vh] max-w-5xl flex-col justify-end px-4 pb-12 pt-32">
        <span className="w-fit rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-glow">
          Estética automotiva
        </span>
        <h1 className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">
          Cuidado nos detalhes,{" "}
          <span className="bg-gradient-primary bg-clip-text text-transparent">
            brilho de carro novo
          </span>
          .
        </h1>
        <p className="mt-4 max-w-lg text-muted-foreground sm:text-lg">
          Lavagem detalhada, limpeza interna e cera. Escolha o serviço, veja o
          preço na hora e agende em menos de um minuto.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/agendar"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-bold text-primary-foreground shadow-glow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <CalendarCheck aria-hidden="true" className="size-5" /> Agendar agora
          </Link>
          <a
            href="#servicos"
            className="flex items-center justify-center rounded-xl border border-border bg-card/60 px-6 py-4 font-semibold backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Ver serviços e preços
          </a>
        </div>
      </div>
    </section>
  );
}

