import { z } from "zod";
export const preferenceInputSchema = z.object({ items: z.array(z.object({ id:z.string().uuid(),price:z.number().positive() })).min(1).max(100), method:z.literal("card") }).refine(input=>new Set(input.items.map(i=>i.id)).size===input.items.length,"Presentes repetidos");
export function buildPreferenceItems(gifts:{id:string;title:string;price:number}[]) { return gifts.map(g=>({ id:g.id,title:g.title,quantity:1,currency_id:"BRL",unit_price:Number(g.price) })); }
export function buildCardPreference(gifts:{id:string;title:string;price:number}[]) {
  return {
    items: buildPreferenceItems(gifts),
    payment_methods: { excluded_payment_types: ["ticket", "bank_transfer", "atm", "debit_card", "prepaid_card", "account_money"].map(id => ({ id })) },
  };
}