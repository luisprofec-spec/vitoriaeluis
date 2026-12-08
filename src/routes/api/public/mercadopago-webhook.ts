import { createFileRoute } from "@tanstack/react-router";

async function handle(request: Request) {
  const url = new URL(request.url);
  let type = url.searchParams.get("type") ?? url.searchParams.get("topic");
  let id = url.searchParams.get("data.id") ?? url.searchParams.get("id");
  if (request.method === "POST") {
    try { const body = await request.json() as { type?: string; data?: { id?: string | number } }; type ??= body.type ?? null; id ??= body.data?.id != null ? String(body.data.id) : null; } catch { /* ignore */ }
  }
  if (type !== "payment" || !id || !/^\d{1,30}$/.test(id)) return new Response("ok");
  try {
    const { confirmPaymentById } = await import("@/lib/mercadopago.server");
    await confirmPaymentById(id);
    return new Response("ok");
  } catch (error) {
    if (error instanceof Error && error.message.includes("[404]")) return new Response("ok");
    console.error("Mercado Pago webhook failed", error);
    return new Response("error", { status: 500 });
  }
}

export const Route = createFileRoute("/api/public/mercadopago-webhook")({
  server: { handlers: { POST: ({ request }) => handle(request), GET: ({ request }) => handle(request) } },
});
