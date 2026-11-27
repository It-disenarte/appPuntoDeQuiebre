import "server-only";
import { BillingNotConfiguredError, stripe } from "./stripe";

/** Estados en los que una suscripción ya no puede volver a cobrar. */
const ENDED = ["canceled", "incomplete_expired"];
/** Stripe ya no tiene ese cliente o suscripción (borrado, o creado en el otro modo: prueba/real). */
const isMissing = (e: unknown) => (e as { code?: string } | null)?.code === "resource_missing";

export type CancelResult = { ok: true; canceled: number; missing: boolean } | { ok: false; error: string; notConfigured?: boolean };

/**
 * Cancela YA (sin reembolso) todas las suscripciones de un cliente en Stripe; se usa al eliminar su cuenta.
 * Se mira lo que Stripe tiene (no solo lo que guardamos), por si un aviso del webhook no llegó.
 * Lo que Stripe ya no tiene cuenta como cancelado; cualquier otro error se devuelve para no borrar a alguien a quien se le sigue cobrando.
 */
export async function cancelAllSubscriptions(customerId: string | null, knownSubscriptionId: string | null): Promise<CancelResult> {
  let missing = false;
  try {
    const api = stripe();
    const found = new Map<string, string>(); // id → estado
    if (customerId) {
      try {
        for (const s of (await api.subscriptions.list({ customer: customerId, status: "all", limit: 100 })).data) found.set(s.id, s.status);
      } catch (e) {
        if (!isMissing(e)) throw e;
        missing = true;
      }
    }
    if (knownSubscriptionId && !found.has(knownSubscriptionId)) {
      try {
        found.set(knownSubscriptionId, (await api.subscriptions.retrieve(knownSubscriptionId)).status);
      } catch (e) {
        if (!isMissing(e)) throw e;
        missing = true;
      }
    }
    let canceled = 0;
    for (const [id, status] of found) {
      if (ENDED.includes(status)) continue;
      try {
        await api.subscriptions.cancel(id);
        canceled++;
      } catch (e) {
        if (!isMissing(e)) throw e;
        missing = true;
      }
    }
    return { ok: true, canceled, missing };
  } catch (e) {
    if (e instanceof BillingNotConfiguredError) return { ok: false, notConfigured: true, error: "Los pagos no están configurados: no puedo cancelar su suscripción en Stripe." };
    return { ok: false, error: `No pude cancelar su suscripción en Stripe, así que no eliminé nada. ${e instanceof Error ? e.message.slice(0, 160) : ""}`.trim() };
  }
}
