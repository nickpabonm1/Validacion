import { afterEach, describe, expect, it, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppShell } from "./AppShell";

vi.mock("../../lib/auth-context", () => ({ useAuth: () => ({ user: { name: "Usuario", role: "ADMIN" }, logout: vi.fn() }) }));
vi.mock("../../lib/theme-context", () => ({ useTheme: () => ({ theme: "light", toggleTheme: vi.fn() }) }));
vi.mock("../../features/clients/useClients", () => ({ useMyClientBranding: () => ({ data: null }) }));

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
}

describe("AppShell: navegación móvil", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("permite abrir, navegar y cerrar el menú con Escape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ texts: null })));
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);

    const click = async (element: Element | null) => {
      expect(element).not.toBeNull();
      await act(async () => {
        (element as HTMLElement).click();
      });
    };

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <AppShell />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });

    await click(document.querySelector('[aria-label="Abrir menú de navegación"]'));
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain("Configuración");

    await click(document.querySelector('[role="dialog"] a[href="/environments"]'));
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    await click(document.querySelector('[aria-label="Abrir menú de navegación"]'));
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    await act(async () => {
      root.unmount();
    });
    host.remove();
  });
});
