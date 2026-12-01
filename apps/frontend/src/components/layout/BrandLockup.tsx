import { cn } from "@fad-console/ui";

/**
 * Logo que se muestra en el header y el login: el del cliente (`Client.logoDataUrl`, ya
 * resuelto con herencia por `useMyClientBranding`) si tiene uno configurado, o si no, la marca
 * por defecto de la consola (Sovos + AutenTIC) — ver `.brand-lockup`/`.client-brand-lockup` en
 * `styles/globals.css`.
 */
export function BrandLockup({
  compact = false,
  className,
  logoDataUrl,
  clientName,
}: {
  compact?: boolean;
  className?: string;
  logoDataUrl?: string | null;
  clientName?: string | null;
}) {
  if (logoDataUrl) {
    return (
      <div className={cn("client-brand-lockup", compact && "client-brand-lockup--compact", className)}>
        <img src={logoDataUrl} alt={clientName || "Logo del cliente"} />
      </div>
    );
  }
  return (
    <div className={cn("brand-lockup", compact && "brand-lockup--compact", className)} aria-label="Sovos y AutenTIC">
      <span className="brand-sovos">
        <img src="/brand/sovos.jpeg" alt="Sovos" />
      </span>
      <span className="brand-divider" aria-hidden="true" />
      <span className="brand-autentic">
        <img src="/brand/autentic.png" alt="AutenTIC" />
      </span>
    </div>
  );
}
