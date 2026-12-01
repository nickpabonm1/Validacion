import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { cn } from "@fad-console/ui";
import { useAuth } from "../../lib/auth-context";
import { useTheme } from "../../lib/theme-context";
import { useMyClientBranding } from "../../features/clients/useClients";
import { applyClientBranding } from "../../lib/client-branding";
import { useBrandTexts } from "../../lib/use-brand-texts";
import { NAV_ITEMS } from "./nav-items";
import { Button } from "../ui/button";
import { BrandLockup } from "./BrandLockup";

/** Shell de navegación de la consola: sidebar fija en escritorio, menú de hamburguesa (drawer)
 * en móvil/tablet — antes `<aside>` solo existía con `md:flex`, así que en pantallas angostas no
 * había NINGUNA forma de navegar fuera de la página actual. */
export function AppShell() {
  const texts = useBrandTexts();
  useEffect(() => {
    document.title = texts.consoleName;
  }, [texts.consoleName]);

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: branding } = useMyClientBranding();

  useEffect(() => {
    if (branding) applyClientBranding(branding);
  }, [branding]);

  if (!user) return null;

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const currentLabel = items.find((item) => (item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to)))?.label;

  const navigation = (
    <>
      <div className="shrink-0 border-b border-border px-4 pb-5 pt-16 md:pt-7">
        <BrandLockup compact logoDataUrl={branding?.logoDataUrl} clientName={branding?.clientName} />
        <p className="mt-4 text-sm font-semibold tracking-wide">{texts.consoleName}</p>
        <p className="mt-1 text-sm text-muted-foreground">{texts.subtitle}</p>
        {texts.signature ? <p className="mt-3 text-xs text-muted-foreground">{texts.signature}</p> : null}
      </div>
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navegación principal">
        {items.map((item) => (
          <NavLink
            key={item.to}
            onClick={() => setMenuOpen(false)}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="shrink-0 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between rounded-md px-2 py-1.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.role}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon" aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"} onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Cerrar sesión" onClick={() => logout()}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al contenido principal
      </a>

      <aside className="console-navigation sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
        {navigation}
      </aside>

      <header className="sticky top-0 z-30 flex min-h-[4rem] items-center gap-3 border-b border-border bg-card px-4 pt-[env(safe-area-inset-top)] md:hidden">
        <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogPrimitive.Trigger asChild>
            <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label="Abrir menú de navegación">
              <Menu className="h-6 w-6" aria-hidden="true" />
            </Button>
          </DialogPrimitive.Trigger>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50" />
            <DialogPrimitive.Content
              aria-describedby={undefined}
              className="console-navigation fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(20rem,calc(100vw-2rem))] flex-col border-r border-border bg-card pt-[env(safe-area-inset-top)] shadow-xl focus:outline-none"
            >
              <DialogPrimitive.Title className="sr-only">Menú de {texts.consoleName}</DialogPrimitive.Title>
              {navigation}
              <DialogPrimitive.Close asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-[max(0.625rem,env(safe-area-inset-top))] h-11 w-11"
                  aria-label="Cerrar menú"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Button>
              </DialogPrimitive.Close>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
        <div className="min-w-0 flex-1">
          <BrandLockup compact className="brand-lockup--mobile" logoDataUrl={branding?.logoDataUrl} clientName={branding?.clientName} />
          <p className="truncate text-sm text-muted-foreground">{currentLabel ?? "Consola"}</p>
        </div>
      </header>

      <main id="main-content" className="min-w-0 flex-1 overflow-y-auto">
        <div className="hidden items-center justify-between gap-4 border-b border-border bg-card px-6 py-4 md:flex">
          <span className="text-sm font-medium">
            {texts.consoleName} <span className="mx-2 text-muted-foreground">/</span> {texts.subtitle}
          </span>
          <span className="text-sm text-muted-foreground">{user.name}</span>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
