import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createMercadoPagoPreference, getPaymentAvailability } from "@/lib/mercadopago.functions";
import { brl, type CartItem, type PaymentMethod } from "@/lib/wedding";

export function MercadoPagoPayment({ items, total, onMethod }: { items: CartItem[]; total: number; onMethod: (method: PaymentMethod) => void }) {
  const availability = useQuery({ queryKey: ["payment-availability"], queryFn: () => getPaymentAvailability() });
  const preference = useServerFn(createMercadoPagoPreference);
  const [busy, setBusy] = useState(false);
  const [checkout, setCheckout] = useState<{ url: string; cart: string } | null>(null);
  const cartKey = JSON.stringify(items.map(item => [item.id, item.price]));
  const pay = async () => {
    if (busy) return;
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    setBusy(true);
    setCheckout(null);
    try {
      const result = await preference({ data: { items: items.map(item => ({ id: item.id, price: item.price })), method: "card" } });
      onMethod("Cartão");
      setCheckout({ url: result.url, cart: cartKey });
      if (popup) popup.location.href = result.url;
    } catch (error) {
      popup?.close();
      toast.error(error instanceof Error ? error.message : "Não foi possível abrir o pagamento. Tente novamente ou pague por Pix.");
    } finally {
      setBusy(false);
    }
  };
  return <div className="space-y-3 border-t pt-4">
    <Button variant="outline" className="h-auto w-full whitespace-normal py-3" disabled={busy || !items.length || !availability.data?.automatic} onClick={pay}>
      <CreditCard className="h-4 w-4 shrink-0" />{busy ? "Gerando pagamento…" : `Pagar com cartão de crédito · ${brl(total)}`}
    </Button>
    {availability.data?.isTest && <p className="text-sm text-muted-foreground" role="status">Mercado Pago em ambiente de testes. Este cartão não realiza cobranças reais.</p>}
    {availability.isError || (availability.data && !availability.data.automatic) ? <p className="text-sm text-muted-foreground">Cartão indisponível no momento. O pagamento por Pix continua disponível.</p> : null}
    {checkout?.cart === cartKey && <Button asChild variant="outline" className="w-full"><a href={checkout.url} target="_blank" rel="noopener noreferrer">Abrir pagamento de {brl(total)}<ExternalLink className="h-4 w-4" /></a></Button>}
  </div>;
}