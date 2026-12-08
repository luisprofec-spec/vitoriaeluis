import { supabaseAdmin } from "@/integrations/supabase/client.server";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/mercadopago";
export const PUBLISHED_ORIGIN = "https://vitoriaeluis.lovable.app";
const PROJECT = "09c4bb7b-f510-422e-ba67-ebd3b989f3f7";

export function returnOrigin(origin: string) {
  try { const u = new URL(origin); if (u.protocol === "https:" && u.host === new URL(PUBLISHED_ORIGIN).host) return u.origin; } catch { /* ignore */ }
  return PUBLISHED_ORIGIN;
}
export function notificationUrl(origin: string) {
  let published = false;
  try { published = new URL(origin).host === new URL(PUBLISHED_ORIGIN).host; } catch { /* ignore */ }
  return `https://project--${PROJECT}${published ? "" : "-dev"}.lovable.app/api/public/mercadopago-webhook`;
}

export async function mercadopago(path: string, init: { method?: string; body?: unknown; idempotencyKey?: string } = {}) {
  const projectKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["MERCADOPAGO_CONNECTION_KEY"];
  if (!projectKey || !connectionKey) throw new Error("Mercado Pago is not configured");
  const response = await fetch(`${GATEWAY_URL}/${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${projectKey}`, "X-Connection-Api-Key": connectionKey, "Content-Type": "application/json", ...(init.idempotencyKey ? { "X-Idempotency-Key": init.idempotencyKey } : {}) },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  });
  if (!response.ok) { const body = await response.text(); console.error(`Mercado Pago ${path} failed [${response.status}]: ${body}`); throw new Error(`Mercado Pago [${response.status}]`); }
  return response.json();
}

type MpPayment = { id: number | string; status?: string; currency_id?: string; transaction_amount?: number; external_reference?: string };

/** Marks the order confirmed once, publishing the guest's message on the wall. Returns order status. */
export async function confirmPayment(payment: MpPayment) {
  const orderId = payment.external_reference ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return "unknown";
  const { data: order, error } = await supabaseAdmin.from("contributions").select("id,guest,total,status,items,message_text,card_style,mp_payment_id").eq("id", orderId).maybeSingle();
  if (error) throw error;
  if (!order) return "unknown";
  const pid = String(payment.id);
  if (payment.status === "approved") {
    if (payment.currency_id !== "BRL" || Math.abs(Number(payment.transaction_amount) - Number(order.total)) > 0.001) return order.status;
    const { data: changed, error: upErr } = await supabaseAdmin.from("contributions").update({ status: "confirmed", mp_payment_id: pid, transaction_id: pid }).eq("id", orderId).eq("status", "awaiting_payment").select("id");
    if (upErr) throw upErr;
    if (changed?.length && order.message_text.trim()) {
      const titles = (order.items as { title: string }[]).map(i => i.title).join(", ");
      const { error: msgErr } = await supabaseAdmin.from("messages").insert({ guest: order.guest, text: order.message_text, card_style: order.card_style, gifts: titles });
      if (msgErr) console.error("message insert failed", msgErr);
    }
    return "confirmed";
  }
  if ((payment.status === "refunded" || payment.status === "charged_back") && order.mp_payment_id === pid) {
    await supabaseAdmin.from("contributions").update({ status: "cancelled" }).eq("id", orderId);
    return "cancelled";
  }
  return order.status;
}

export async function confirmPaymentById(id: string) {
  const payment = await mercadopago(`v1/payments/${id}`) as MpPayment;
  return confirmPayment(payment);
}

export async function checkOrder(orderId: string) {
  const result = await mercadopago(`v1/payments/search?external_reference=${orderId}&sort=date_created&criteria=desc`) as { results?: MpPayment[] };
  const approved = result.results?.find(p => p.status === "approved");
  if (approved) return confirmPayment(approved);
  const { data } = await supabaseAdmin.from("contributions").select("status").eq("id", orderId).maybeSingle();
  return data?.status ?? "unknown";
}
