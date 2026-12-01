import { describe, it, expect } from "vitest";
import { StepsMapSchema } from "@fad-console/validation-schemas";
import { builderReducer } from "./useBuilderState";
import { emptyBuilderConfig } from "./defaults";

describe("Numeración aceptada por el servidor", () => {
  it("permite ocultar, mover, agregar, eliminar y reactivar sin saltos ni pérdida de configuración", () => {
    let state = emptyBuilderConfig();
    for (const stepKey of ["location", "privacyNotice", "captureId"]) {
      state = builderReducer(state, { type: "ADD_STEP", stepKey });
    }
    state = builderReducer(state, { type: "UPDATE_STEP", stepKey: "privacyNotice", patch: { configuration: { title: "Consentimiento" } } });
    state = builderReducer(state, { type: "TOGGLE_SHOW", stepKey: "privacyNotice" });
    expect(StepsMapSchema.safeParse(state.steps).success).toBe(true);
    expect(state.steps.captureId!.order).toBe(2);

    state = builderReducer(state, { type: "REORDER_STEPS", orderedKeys: ["captureId", "privacyNotice", "location"] });
    expect(state.steps.captureId!.order).toBe(1);
    expect(StepsMapSchema.safeParse(state.steps).success).toBe(true);

    state = builderReducer(state, { type: "ADD_STEP", stepKey: "liveness" });
    state = builderReducer(state, { type: "REMOVE_STEP", stepKey: "captureId" });
    state = builderReducer(state, { type: "TOGGLE_SHOW", stepKey: "privacyNotice" });
    expect(StepsMapSchema.safeParse(state.steps).success).toBe(true);
    expect(state.steps.privacyNotice!.configuration.title).toBe("Consentimiento");
  });

  it("repara numeraciones duplicadas en una plantilla cargada", () => {
    const config = emptyBuilderConfig();
    config.steps = {
      location: { order: 3, show: true, configuration: {}, features: {} },
      captureId: { order: 3, show: true, configuration: {}, features: {} },
    };
    const state = builderReducer(emptyBuilderConfig(), { type: "LOAD_CONFIG", config });
    expect(StepsMapSchema.safeParse(state.steps).success).toBe(true);
  });
});
