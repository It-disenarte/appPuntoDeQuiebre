import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  list: [] as { id: string; status: string }[],
  listError: null as unknown,
  retrieve: {} as Record<string, string>,
  cancelError: null as unknown,
  canceled: [] as string[],
  configured: true,
}));
const missing = () => Object.assign(new Error("No such resource"), { code: "resource_missing" });

vi.mock("@/lib/billing/stripe", () => {
  class BillingNotConfiguredError extends Error {}
  return {
    BillingNotConfiguredError,
    stripe: () => {
      if (!h.configured) throw new BillingNotConfiguredError();
      return {
        subscriptions: {
          list: async () => {
            if (h.listError) throw h.listError;
            return { data: h.list };
          },
          retrieve: async (id: string) => {
            if (!h.retrieve[id]) throw missing();
            return { id, status: h.retrieve[id] };
          },
          cancel: async (id: string) => {
            if (h.cancelError) throw h.cancelError;
            h.canceled.push(id);
          },
        },
      };
    },
  };
});

const run = async (customer: string | null, sub: string | null) => (await import("@/lib/billing/cancel")).cancelAllSubscriptions(customer, sub);

beforeEach(() => {
  h.list = [];
  h.listError = null;
  h.retrieve = {};
  h.cancelError = null;
  h.canceled = [];
  h.configured = true;
});

describe("cancelar en Stripe al eliminar una cuenta", () => {
  it("cancela todas las que todavía pueden cobrar, aunque aquí solo conste una", async () => {
    h.list = [{ id: "a", status: "active" }, { id: "b", status: "past_due" }, { id: "c", status: "canceled" }, { id: "d", status: "incomplete_expired" }, { id: "e", status: "paused" }];
    expect(await run("cus_1", "a")).toEqual({ ok: true, canceled: 3, missing: false });
    expect(h.canceled).toEqual(["a", "b", "e"]);
  });
  it("cliente ya borrado en Stripe (o de modo prueba con llaves reales): se considera cancelado", async () => {
    h.listError = missing();
    expect(await run("cus_x", "sub_x")).toEqual({ ok: true, canceled: 0, missing: true });
  });
  it("si la suscripción guardada no sale en la lista, se consulta y se cancela", async () => {
    h.retrieve = { sub_2: "active" };
    expect(await run(null, "sub_2")).toEqual({ ok: true, canceled: 1, missing: false });
    expect(h.canceled).toEqual(["sub_2"]);
  });
  it("un fallo de red o de llave NO cuenta como cancelado", async () => {
    h.list = [{ id: "a", status: "active" }];
    h.cancelError = new Error("Invalid API Key provided");
    const r = await run("cus_1", null);
    expect(!r.ok && r.error).toMatch(/no eliminé nada/);
    h.cancelError = null;
    h.listError = Object.assign(new Error("timeout"), { code: "api_connection_error" });
    expect((await run("cus_1", null)).ok).toBe(false);
  });
  it("sin pagos configurados lo dice aparte", async () => {
    h.configured = false;
    const r = await run("cus_1", "a");
    expect(!r.ok && r.notConfigured).toBe(true);
  });
});
