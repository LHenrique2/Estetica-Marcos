import { createFileRoute } from "@tanstack/react-router";
import { CtaSection } from "@/components/CtaSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { HeroSection } from "@/components/HeroSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { ServicesSection } from "@/components/ServicesSection";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Estética do Marcos — Cuidado nos detalhes, brilho de carro novo" },
      { name: "description", content: "Lavagem detalhada, limpeza interna e aplicação de cera. Agende online em poucos toques e pague na retirada." },
      { property: "og:title", content: "Estética do Marcos" },
      { property: "og:description", content: "Cuidado nos detalhes, brilho de carro novo. Agende online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <main>
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <FeaturesSection />
      <CtaSection />
      <footer className="mx-auto max-w-5xl px-4 pb-20 text-center text-xs text-muted-foreground">
        <p>© Estética do Marcos · Cuidado nos detalhes, brilho de carro novo</p>
      </footer>
    </main>
  );
}

