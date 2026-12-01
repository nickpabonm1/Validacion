import { Router } from "express";
import { BRAND_TEXT_DEFAULTS, BrandTextsSchema, type BrandTexts } from "@fad-console/validation-schemas";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";
import { requireAuth, requireRole, auditContextFrom } from "../auth/auth.middleware";
import { buildClientScope, assertWithinScope } from "../clients/client-scope";
import { logAudit } from "../audit/audit.service";

export const brandTextsRouter = Router();

/** Reutiliza la tabla genérica `SystemSetting` (ver settings.routes.ts) bajo un prefijo propio:
 * no hace falta una tabla nueva. `id === null` son los textos generales (sin cliente). */
const settingKey = (clientId: string | null) => `brand-texts:${clientId ?? "global"}`;

async function readOwn(clientId: string | null): Promise<BrandTexts | null> {
  const row = await prisma.systemSetting.findUnique({ where: { key: settingKey(clientId) } });
  if (!row || row.encrypted || !row.value) return null;
  try {
    const parsed = BrandTextsSchema.safeParse(JSON.parse(row.value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Resuelve los textos efectivos de un cliente: los propios si los tiene, si no los del padre
 * más cercano que sí tenga, y si ninguno define, los generales (o los defaults de fábrica si
 * tampoco los generales están configurados) — mismo patrón de herencia que
 * `Client.logoDataUrl`/`primaryColor`/plantilla de correo. */
async function resolveBrandTexts(clientId: string | null): Promise<BrandTexts> {
  const globalDefaults = (await readOwn(null)) ?? BRAND_TEXT_DEFAULTS;
  const visited = new Set<string>();
  let current = clientId;
  while (current && !visited.has(current)) {
    visited.add(current);
    const own = await readOwn(current);
    if (own) return own;
    const client = await prisma.client.findUnique({ where: { id: current }, select: { parentClientId: true } });
    current = client?.parentClientId ?? null;
  }
  return globalDefaults;
}

/** Sin sesión: el login y la pantalla pública de captura necesitan los textos generales antes de
 * que exista cualquier contexto de usuario/cliente. */
brandTextsRouter.get("/public", async (_req, res, next) => {
  try {
    res.set("Cache-Control", "no-store").json({ texts: await resolveBrandTexts(null) });
  } catch (error) {
    next(error);
  }
});

brandTextsRouter.use(requireAuth);

/** Textos efectivos del cliente del usuario autenticado (o los generales si es de plataforma). */
brandTextsRouter.get("/me", async (req, res, next) => {
  try {
    res.json({ texts: await resolveBrandTexts(req.user!.clientId) });
  } catch (error) {
    next(error);
  }
});

brandTextsRouter.use(requireRole("ADMIN"));

/** `clientId` en la query (opcional) + el scope de cliente del operador — mismo control de
 * acceso que el resto de endpoints administrativos por cliente (ver client-scope.ts). */
brandTextsRouter.use(async (req, _res, next) => {
  try {
    const targetClientId = typeof req.query.clientId === "string" ? req.query.clientId : null;
    assertWithinScope(targetClientId, await buildClientScope(req.user!));
    if (targetClientId && !(await prisma.client.findUnique({ where: { id: targetClientId } }))) {
      throw AppError.notFound("Cliente no encontrado");
    }
    next();
  } catch (error) {
    next(error);
  }
});

brandTextsRouter.get("/", async (req, res, next) => {
  try {
    const clientId = typeof req.query.clientId === "string" ? req.query.clientId : null;
    res.json({ texts: await resolveBrandTexts(clientId), inherited: !(await readOwn(clientId)) });
  } catch (error) {
    next(error);
  }
});

brandTextsRouter.put("/", async (req, res, next) => {
  try {
    const clientId = typeof req.query.clientId === "string" ? req.query.clientId : null;
    const texts = BrandTextsSchema.parse(req.body);
    const key = settingKey(clientId);
    await prisma.systemSetting.upsert({
      where: { key },
      create: { key, value: JSON.stringify(texts), encrypted: false, updatedById: req.user!.sub },
      update: { value: JSON.stringify(texts), encrypted: false, updatedById: req.user!.sub },
    });
    await logAudit("UPDATE", "BrandTexts", key, auditContextFrom(req));
    res.json({ texts });
  } catch (error) {
    next(error);
  }
});

/** Restaura los textos (vuelven a heredarse del cliente padre o de los generales). */
brandTextsRouter.delete("/", async (req, res, next) => {
  try {
    const clientId = typeof req.query.clientId === "string" ? req.query.clientId : null;
    const key = settingKey(clientId);
    await prisma.systemSetting.deleteMany({ where: { key } });
    await logAudit("DELETE", "BrandTexts", key, auditContextFrom(req));
    res.json({ texts: await resolveBrandTexts(clientId) });
  } catch (error) {
    next(error);
  }
});
