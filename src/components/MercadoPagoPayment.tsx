import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, ExternalLink, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkMercadoPagoOrder, createMercadoPagoPreference, getPaymentAvailability } from "@/lib/mercadopago.functions";
import { brl, type CardStyle, type CartItem, type PaymentMethod } from "@/lib/wedding";

type Props = { items: CartItem[]; total: number; guest: string; contact: string; text: string; cardStyle: CardStyle; onMethod: (method: PaymentMethod) => void; onPaid: () => void };
export function MercadoPagoPayment({ items, total, guest, contact, text, cardStyle, onMethod, onPaid }: Props) {
  const availability = useQuery({ queryKey: ["payment-availability"], queryFn: () => getPaymentAvailability() });
  const preference = useServerFn(createMercadoPagoPreference);
  const check = useServerFn(checkMercadoPagoOrder);
  const [busy, setBusy] = useState(false);
  const [checkout, setCheckout] = useState<{ url: string; cart: string; orderId: string } | null>(null);
  const cartKey = JSON.stringify([items.map(item => [item.id, item.price]), guest, text, cardStyle]);
  const pay = async () => {
    if (busy || !guest.trim()) return;
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    setBusy(true);
    setCheckout(null);
    try {
      const result = await preference({ data: { items: items.map(item => ({ id: item.id, price: item.price })), method: "card", guest, contact, text, cardStyle, origin: window.location.origin } });
      onMethod("Cartão");
      setCheckout({ url: result.url, cart: cartKey, orderId: result.orderId });
      if (popup) popup.location.href = result.url;
    } catch (error) {
      popup?.close();
      toast.error(error instanceof Error ? error.message : "Não foi possível abrir o pagamento. Tente novamente ou pague por Pix.");
    } finally { setBusy(false); }
  };
  const verify = async () => {
    if (!checkout || busy) return;
    setBusy(true);
    try {
      const r = await check({ data: { orderId: checkout.orderId } });
      if (r.paid) { toast.success("Pagamento aprovado! Obrigado pelo presente 💛"); onPaid(); }
      else toast.info("Ainda não recebemos a aprovação do Mercado Pago. Tente de novo em instantes.");
    } catch { toast.error("Não foi possível verificar agora. Tente novamente."); }
    finally { setBusy(false); }
  };
  const current = checkout?.cart === cartKey;
  return <div className="space-y-3 border-t pt-4">
    <Button variant="outline" className="h-auto w-full whitespace-normal py-3" disabled={busy || !items.length || !availability.data?.automatic} onClick={pay}>
      <CreditCard className="h-4 w-4 shrink-0" />{busy && !current ? "Gerando pagamento…" : `Pagar com cartão de crédito · ${brl(total)}`}
    </Button>
    {availability.data?.isTest && <p className="text-sm text-muted-foreground" role="status">Mercado Pago em ambiente de testes. Este cartão não realiza cobranças reais.</p>}
    {availability.isError || (availability.data && !availability.data.automatic) ? <p className="text-sm text-muted-foreground">Cartão indisponível no momento. O pagamento por Pix continua disponível.</p> : null}
    {current && <><Button asChild variant="outline" className="w-full"><a href={checkout.url} target="_blank" rel="noopener noreferrer">Abrir pagamento de {brl(total)}<ExternalLink className="h-4 w-4" /></a></Button>
      <Button className="w-full" disabled={busy} onClick={verify}><RefreshCw className="h-4 w-4" />Já paguei no cartão</Button></>}
  </div>;
}
