import { z } from "zod";
export const preferenceInputSchema = z.object({
  items: z.array(z.object({ id:z.string().uuid(),price:z.number().positive() })).min(1).max(100),
  method:z.literal("card"),
  guest: z.string().trim().min(1).max(120),
  contact: z.string().trim().max(160).default(""),
  text: z.string().trim().max(1000).default(""),
  cardStyle: z.enum(["floral","honeymoon","minimal","party"]).default("floral"),
  origin: z.string().max(200).default(""),
}).refine(input=>new Set(input.items.map(i=>i.id)).size===input.items.length,"Presentes repetidos");
export function buildPreferenceItems(gifts:{id:string;title:string;price:number}[]) { return gifts.map(g=>({ id:g.id,title:g.title,quantity:1,currency_id:"BRL",unit_price:Number(g.price) })); }
export function buildCardPreference(gifts:{id:string;title:string;price:number}[], opts?:{orderId:string;origin:string;notificationUrl:string}) {
  return {
    items: buildPreferenceItems(gifts),
    payment_methods: { excluded_payment_types: ["ticket", "bank_transfer", "atm", "debit_card", "prepaid_card"].map(id => ({ id })) },
    ...(opts ? {
      external_reference: opts.orderId,
      notification_url: opts.notificationUrl,
      back_urls: Object.fromEntries((["success","pending","failure"] as const).map(k => [k, `${opts.origin}/?pagamento=${k}&pedido=${opts.orderId}#presentes`])),
      auto_return: "approved",
    } : {}),
  };
}
