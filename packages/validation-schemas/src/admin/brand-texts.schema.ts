import { z } from "zod";

/**
 * Textos de marca que se muestran en el login y en la pantalla de bienvenida de la consola —
 * nunca secretos. Configurables en dos niveles (ver `brand-texts.routes.ts`): "generales" (sin
 * `clientId`, públicos, se usan en el login y como respaldo de cualquier cliente sin textos
 * propios) y "por cliente" (heredan de su cliente padre más cercano que sí tenga, y si ninguno
 * define, de los generales — mismo patrón de herencia que `Client.logoDataUrl`/`primaryColor`).
 */
export const BRAND_TEXT_DEFAULTS = {
  consoleName: "Biometric Console",
  subtitle: "Identidad digital",
  signature: "Sovos + AutenTIC · Identidad digital",
  headline: "La confianza empieza con una identidad.",
  description: "Configura tus procesos de validación y consulta sus resultados desde un solo lugar.",
  featureIdentity: "Validación de identidad",
  featureFlows: "Flujos a tu medida",
  featureTrace: "Trazabilidad del proceso",
  welcome: "Bienvenido",
  loginDescription: "Ingresa con tu cuenta para continuar",
  footer: "Tu espacio de gestión de identidad.",
};

export const BRAND_TEXT_LABELS: Record<keyof typeof BRAND_TEXT_DEFAULTS, string> = {
  consoleName: "Nombre de la consola",
  subtitle: "Subtítulo",
  signature: "Firma de marca",
  headline: "Título de bienvenida",
  description: "Descripción",
  featureIdentity: "Característica 1",
  featureFlows: "Característica 2",
  featureTrace: "Característica 3",
  welcome: "Título del formulario",
  loginDescription: "Descripción del formulario",
  footer: "Pie de página",
};

export type BrandTexts = typeof BRAND_TEXT_DEFAULTS;

export const BrandTextsSchema = z
  .object({
    consoleName: z.string().trim().max(500).min(1),
    subtitle: z.string().trim().max(500),
    signature: z.string().trim().max(500),
    headline: z.string().trim().max(500),
    description: z.string().trim().max(500),
    featureIdentity: z.string().trim().max(500),
    featureFlows: z.string().trim().max(500),
    featureTrace: z.string().trim().max(500),
    welcome: z.string().trim().max(500),
    loginDescription: z.string().trim().max(500),
    footer: z.string().trim().max(500),
  })
  .strict();
