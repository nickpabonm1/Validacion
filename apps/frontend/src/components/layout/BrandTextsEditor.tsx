import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BRAND_TEXT_LABELS, type BrandTexts } from "@fad-console/validation-schemas";
import { api } from "../../lib/api-client";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useToast } from "../ui/toast";

/** Editor de textos de marca (login + bienvenida) — ver `brand-texts.routes.ts`. Sin `clientId`
 * edita los textos generales (login, y respaldo de cualquier cliente sin textos propios); con
 * `clientId`, los de ese cliente puntual (solo el nombre/subtítulo/firma, que son los únicos que
 * se muestran una vez el usuario ya inició sesión — el resto de textos de marca son del login
 * general, que no cambia por cliente). "Restaurar" vuelve a heredar del padre o de los
 * generales, sin pedir confirmación aparte de un diálogo nativo simple. */
export function BrandTextsEditor({ clientId }: { clientId?: string }) {
  const path = "/brand-texts" + (clientId ? "?clientId=" + encodeURIComponent(clientId) : "");
  const cache = useQueryClient();
  const { notify } = useToast();
  const query = useQuery({
    queryKey: ["brand-texts", "editor", clientId],
    queryFn: () => api.get<{ texts: BrandTexts }>(path),
  });
  const [draft, setDraft] = useState<BrandTexts | null>(null);
  const [busy, setBusy] = useState(false);
  const value = draft ?? query.data?.texts;

  async function save(reset = false) {
    setBusy(true);
    try {
      const result = reset
        ? await api.delete<{ texts: BrandTexts }>(path)
        : await api.put<{ texts: BrandTexts }>(path, value);
      setDraft(result.texts);
      await cache.invalidateQueries({ queryKey: ["brand-texts"] });
      notify({ title: "Textos de marca guardados", tone: "success" });
    } catch (error) {
      notify({ title: "No se pudieron guardar los textos", description: (error as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  const fields = Object.entries(BRAND_TEXT_LABELS).filter(
    ([field]) => !clientId || ["consoleName", "subtitle", "signature"].includes(field),
  );

  return (
    <section className="my-6 rounded-xl border border-border p-4">
      <h2 className="text-lg font-semibold">Textos de marca{clientId ? " del cliente" : " generales"}</h2>
      <p className="my-2 text-sm text-muted-foreground">
        {clientId
          ? "Se muestran al iniciar sesión. Restaurar permite heredar los textos generales o del cliente superior."
          : "Se muestran en la pantalla de acceso y en clientes sin textos propios. Estos textos son públicos."}
      </p>
      {query.isError ? (
        <p role="alert">
          No se pudieron cargar los textos. <button type="button" onClick={() => query.refetch()}>Reintentar</button>
        </p>
      ) : !value ? (
        <p>Cargando…</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(([field, label]) => (
              <label className="text-sm" key={field}>
                {label}
                <Input
                  className="mt-1"
                  maxLength={500}
                  value={value[field as keyof BrandTexts]}
                  onChange={(e) => setDraft({ ...value, [field]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="button" disabled={busy || !value.consoleName.trim()} onClick={() => void save()}>
              Guardar textos
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm("¿Restaurar los textos predeterminados o heredados?")) void save(true);
              }}
            >
              Restaurar textos
            </Button>
          </div>
          <div className="mt-4 rounded border border-border p-3">
            <p className="text-sm text-muted-foreground">Vista previa</p>
            <strong>{value.consoleName}</strong>
            <p>{value.subtitle}</p>
            {!clientId ? (
              <>
                <h3>{value.headline}</h3>
                <p>{value.description}</p>
              </>
            ) : null}
            <small>{value.signature}</small>
          </div>
        </>
      )}
    </section>
  );
}
