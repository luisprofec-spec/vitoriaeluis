import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, CreditCard, ExternalLink, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createMercadoPagoPreference, getPaymentAvailability } from "@/lib/mercadopago.functions";
import { DEFAULT_MERCADO_PAGO_LINK } from "@/lib/payments";
import { safeExternalUrl } from "@/lib/wedding-rules";
import { brl, type CartItem, type Settings, type PaymentMethod } from "@/lib/wedding";

export function MercadoPagoPayment({ items,total,settings,onMethod }: {items:CartItem[];total:number;settings:Settings;onMethod:(method:PaymentMethod)=>void}) {
  const availability=useQuery({queryKey:["payment-availability"],queryFn:()=>getPaymentAvailability()});
  const preference=useServerFn(createMercadoPagoPreference);
  const [busy,setBusy]=useState(false);const [fallback,setFallback]=useState<string | null>(null);
  const link=safeExternalUrl(settings.mercadoPagoLink) || DEFAULT_MERCADO_PAGO_LINK;
  const copy=async()=>{try{await navigator.clipboard.writeText(total.toFixed(2).replace(".",","));toast.success("Valor exato copiado!");}catch{toast.error("Não foi possível copiar o valor.");}};
  const pay=async(method:"card"|"boleto")=>{
    onMethod(method==="boleto" ? "Boleto" : "Cartão");
    if(!availability.data?.automatic){const destination=method==="boleto" ? safeExternalUrl(settings.boletoLink) || link : link;setFallback(destination);window.open(destination,"_blank","noopener,noreferrer");return;}
    const popup=window.open("about:blank","_blank");if(popup)popup.opener=null;
    setBusy(true);try{const result=await preference({data:{items:items.map(i=>({id:i.id,price:i.price})),method}});if(result.automatic){if(popup)popup.location.href=result.url;else setFallback(result.url);}else{popup?.close();setFallback(result.url);if(result.error)toast.error("Checkout automático indisponível. Use o pagamento por link.");}}catch{popup?.close();toast.error("Confira os presentes da sacola e tente novamente.");}finally{setBusy(false);}
  };
  return <div className="space-y-3 border-t pt-4"><Button variant="outline" className="h-auto w-full whitespace-normal py-3" disabled={busy} onClick={()=>pay("card")}><CreditCard className="h-4 w-4 shrink-0"/>Mercado Pago (Cartão ou Boleto)</Button><Button variant="outline" className="w-full" disabled={busy} onClick={()=>pay("boleto")}><Receipt className="h-4 w-4"/>Boleto Bancário</Button>{(fallback || !availability.data?.automatic) && <div className="space-y-3"><Button variant="secondary" className="h-auto w-full whitespace-normal py-3" onClick={copy}><Copy className="h-4 w-4 shrink-0"/>Copiar valor exato ({brl(total)})</Button><p className="text-xs text-muted-foreground">No pagamento por link, cole o valor exato da sacola: {brl(total)}.</p><Button asChild variant="outline" className="w-full"><a href={fallback || link} target="_blank" rel="noopener noreferrer">Abrir Mercado Pago<ExternalLink className="h-4 w-4"/></a></Button></div>}{settings.bankDetails && <p className="whitespace-pre-line break-words text-sm text-muted-foreground">{settings.bankDetails}</p>}</div>;
}