import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BrandLockup } from "./BrandLockup";

describe("BrandLockup: reemplazo del logo por el del cliente", () => {
  it("reemplaza los dos logos por defecto con el logo del cliente configurado, en escritorio y móvil", () => {
    for (const className of [undefined, "brand-lockup--mobile"]) {
      const html = renderToStaticMarkup(
        <BrandLockup compact className={className} logoDataUrl="data:image/png;base64,AAAA" clientName="Cliente Sovos" />,
      );
      expect(html).toContain("Cliente Sovos");
      expect(html).toContain("data:image/png;base64,AAAA");
      expect(html).not.toContain("/brand/autentic.png");
      expect(html).not.toContain("/brand/sovos.jpeg");
    }
  });

  it("conserva la identidad por defecto cuando el cliente no tiene logo propio", () => {
    const html = renderToStaticMarkup(<BrandLockup />);
    expect(html).toContain("/brand/autentic.png");
    expect(html).toContain("/brand/sovos.jpeg");
  });
});
