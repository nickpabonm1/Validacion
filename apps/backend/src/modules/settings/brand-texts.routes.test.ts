import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { BRAND_TEXT_DEFAULTS } from "@fad-console/validation-schemas";
import { createApp } from "../../app";
import { prisma } from "../../lib/prisma";
import { hashPassword } from "../auth/password";

const app = createApp();

async function login(email: string, password = "SuperSegura123!"): Promise<string> {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  return res.headers["set-cookie"];
}

describe("brand-texts.routes: textos de marca generales y por cliente, con herencia", () => {
  let platformAdminCookie: string;
  let clientAAdminCookie: string;
  let clientAId: string;
  let clientBId: string; // hijo de A
  let clientDId: string; // raíz sin relación con A

  beforeAll(async () => {
    await prisma.systemSetting.deleteMany({ where: { key: { startsWith: "brand-texts:" } } });
    await prisma.user.deleteMany();
    await prisma.client.deleteMany();

    await request(app).post("/api/auth/bootstrap/admin").send({
      name: "Admin de Plataforma",
      email: "platform.admin.brand@example.com",
      password: "SuperSegura123!",
    });
    platformAdminCookie = await login("platform.admin.brand@example.com");

    const clientARes = await request(app).post("/api/clients").set("Cookie", platformAdminCookie).send({ name: "Cliente A" });
    clientAId = clientARes.body.client.id;
    const clientBRes = await request(app)
      .post("/api/clients")
      .set("Cookie", platformAdminCookie)
      .send({ name: "Cliente B", parentClientId: clientAId });
    clientBId = clientBRes.body.client.id;
    const clientDRes = await request(app).post("/api/clients").set("Cookie", platformAdminCookie).send({ name: "Cliente D" });
    clientDId = clientDRes.body.client.id;

    await prisma.user.create({
      data: {
        name: "Admin de Cliente A",
        email: "admin.clientea.brand@example.com",
        passwordHash: await hashPassword("SuperSegura123!"),
        role: "ADMIN",
        active: true,
        clientId: clientAId,
      },
    });
    clientAAdminCookie = await login("admin.clientea.brand@example.com");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("GET /public no requiere sesión y devuelve los defaults de fábrica sin configuración", async () => {
    const res = await request(app).get("/api/brand-texts/public");
    expect(res.status).toBe(200);
    expect(res.body.texts).toMatchObject(BRAND_TEXT_DEFAULTS);
  });

  it("un admin de plataforma configura los textos generales y /public los refleja", async () => {
    const texts = { ...BRAND_TEXT_DEFAULTS, consoleName: "Consola Demo", signature: "Firma General" };
    const putRes = await request(app).put("/api/brand-texts").set("Cookie", platformAdminCookie).send(texts);
    expect(putRes.status).toBe(200);
    expect(putRes.body.texts.consoleName).toBe("Consola Demo");

    const publicRes = await request(app).get("/api/brand-texts/public");
    expect(publicRes.body.texts.consoleName).toBe("Consola Demo");
    expect(publicRes.body.texts.signature).toBe("Firma General");
  });

  it("un cliente sin textos propios hereda los del cliente padre más cercano, y si ninguno tiene, los generales", async () => {
    // Cliente B hereda de su padre A, que a su vez no tiene propios -> hereda los generales.
    const beforeRes = await request(app)
      .get("/api/brand-texts")
      .query({ clientId: clientBId })
      .set("Cookie", platformAdminCookie);
    expect(beforeRes.body.inherited).toBe(true);
    expect(beforeRes.body.texts.consoleName).toBe("Consola Demo");

    // El padre A define los suyos: B debe heredar de A, no de los generales.
    await request(app)
      .put("/api/brand-texts")
      .query({ clientId: clientAId })
      .set("Cookie", platformAdminCookie)
      .send({ ...BRAND_TEXT_DEFAULTS, consoleName: "Marca de A" });

    const afterParentRes = await request(app)
      .get("/api/brand-texts")
      .query({ clientId: clientBId })
      .set("Cookie", platformAdminCookie);
    expect(afterParentRes.body.texts.consoleName).toBe("Marca de A");

    // B define los suyos: ya no hereda de A.
    await request(app)
      .put("/api/brand-texts")
      .query({ clientId: clientBId })
      .set("Cookie", platformAdminCookie)
      .send({ ...BRAND_TEXT_DEFAULTS, consoleName: "Marca de B" });
    const ownRes = await request(app)
      .get("/api/brand-texts")
      .query({ clientId: clientBId })
      .set("Cookie", platformAdminCookie);
    expect(ownRes.body.inherited).toBe(false);
    expect(ownRes.body.texts.consoleName).toBe("Marca de B");

    // Restaurar B: vuelve a heredar de A.
    const deleteRes = await request(app)
      .delete("/api/brand-texts")
      .query({ clientId: clientBId })
      .set("Cookie", platformAdminCookie);
    expect(deleteRes.body.texts.consoleName).toBe("Marca de A");
  });

  it("GET /me del usuario autenticado resuelve los textos de SU propio cliente", async () => {
    const res = await request(app).get("/api/brand-texts/me").set("Cookie", clientAAdminCookie);
    expect(res.body.texts.consoleName).toBe("Marca de A");
  });

  it("un admin de un cliente no puede leer ni escribir los textos de un cliente fuera de su subárbol", async () => {
    const getRes = await request(app).get("/api/brand-texts").query({ clientId: clientDId }).set("Cookie", clientAAdminCookie);
    expect(getRes.status).toBe(403);

    const putRes = await request(app)
      .put("/api/brand-texts")
      .query({ clientId: clientDId })
      .set("Cookie", clientAAdminCookie)
      .send(BRAND_TEXT_DEFAULTS);
    expect(putRes.status).toBe(403);
  });

  it("rechaza un clientId inexistente y un cuerpo que no cumple el schema", async () => {
    const notFoundRes = await request(app)
      .get("/api/brand-texts")
      .query({ clientId: "no-existe" })
      .set("Cookie", platformAdminCookie);
    expect(notFoundRes.status).toBe(404);

    const invalidRes = await request(app)
      .put("/api/brand-texts")
      .set("Cookie", platformAdminCookie)
      .send({ ...BRAND_TEXT_DEFAULTS, consoleName: "" });
    expect(invalidRes.status).toBe(400);
  });

  it("sin sesión, los endpoints administrativos rechazan con 401", async () => {
    const res = await request(app).get("/api/brand-texts/me");
    expect(res.status).toBe(401);
  });
});
