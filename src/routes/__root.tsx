import { HeadContent, Link, Outlet, createRootRoute } from "@tanstack/react-router";
import { CalendarCheck, LayoutDashboard, Sparkles } from "lucide-react";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeadContent />
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-base font-extrabold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-primary/15 text-primary-glow"
            >
              <Sparkles className="size-4" />
            </span>
            Estética do Marcos
          </Link>
          <nav aria-label="Navegação principal" className="flex items-center gap-3 text-sm font-semibold sm:gap-4">
            <Link
              to="/"
              className="text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground"
            >
              Início
            </Link>
            <Link
              to="/painel"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/70 px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground [&.active]:border-primary/50 [&.active]:text-foreground"
            >
              <LayoutDashboard aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Painel da loja</span>
              <span className="sm:hidden">Painel</span>
            </Link>
            <Link
              to="/agendar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-primary-foreground shadow-glow transition-opacity hover:opacity-95"
            >
              <CalendarCheck aria-hidden="true" className="size-4" />
              Agendar
            </Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
