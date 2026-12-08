import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { checkMercadoPagoOrder } from "@/lib/mercadopago.functions";

const CART_KEY = "wedding-cart-v1";
export function PaymentReturn() {
  const check = useServerFn(checkMercadoPagoOrder);
  const qc = useQueryClient();
  const [state, setState] = useState<"idle" | "checking" | "paid" | "pending" | "failed">("idle");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("pedido");
    const kind = params.get("pagamento");
    if (!orderId || !kind) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    if (kind === "failure") { setState("failed"); return; }
    setState("checking");
    let tries = 0;
    const run = async () => {
      try {
        const r = await check({ data: { orderId } });
        if (r.paid) { localStorage.removeItem(CART_KEY); setState("paid"); void qc.invalidateQueries({ queryKey: ["messages"] }); return; }
      } catch { /* retry */ }
      if (++tries < 5) setTimeout(run, 3000); else setState("pending");
    };
    void run();
  }, [check, qc]);
  if (state === "idle") return null;
  const copy = {
    checking: ["Confirmando seu pagamento…", "Estamos conferindo com o Mercado Pago."],
    paid: ["Obrigado pelo presente! 💛", "Seu pagamento foi aprovado e os noivos já foram avisados no painel. Seu recado aparece no mural."],
    pending: ["Pagamento em análise", "O Mercado Pago ainda não aprovou. Assim que aprovar, o presente é confirmado automaticamente."],
    failed: ["Pagamento não concluído", "O Mercado Pago não aprovou o pagamento. Você pode tentar de novo ou pagar por Pix."],
  }[state];
  return <Dialog open onOpenChange={o => { if (!o && state !== "checking") { if (state === "paid") window.location.reload(); setState("idle"); } }}>
    <DialogContent className="text-center sm:max-w-md"><DialogHeader><Heart className="mx-auto h-10 w-10 text-terracotta" /><DialogTitle className="text-center font-serif text-2xl">{copy[0]}</DialogTitle><DialogDescription className="text-center">{copy[1]}</DialogDescription></DialogHeader>
      {state !== "checking" && <Button onClick={() => { if (state === "paid") window.location.reload(); setState("idle"); }}>Voltar ao site</Button>}
    </DialogContent></Dialog>;
}
