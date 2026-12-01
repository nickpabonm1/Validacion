import { useQuery } from "@tanstack/react-query";
import { BRAND_TEXT_DEFAULTS, type BrandTexts } from "@fad-console/validation-schemas";
import { api } from "./api-client";

/** Textos de marca (login + bienvenida) resueltos para el contexto actual — ver
 * `brand-texts.routes.ts` para la herencia general < cliente. `publicPage` usa el endpoint sin
 * sesión (login, captura pública); de lo contrario usa `/me`, resuelto para el cliente del
 * usuario autenticado. Mientras carga (o si falla), se muestran los defaults de fábrica en vez
 * de una pantalla vacía. */
export function useBrandTexts(publicPage = false): BrandTexts {
  const query = useQuery({
    queryKey: ["brand-texts", publicPage ? "public" : "me"],
    queryFn: () => api.get<{ texts: BrandTexts }>(`/brand-texts/${publicPage ? "public" : "me"}`),
  });
  return query.data?.texts ?? BRAND_TEXT_DEFAULTS;
}
