import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { preferenceInputSchema, buildPreferenceItems, DEFAULT_MERCADO_PAGO_LINK } from "@/lib/payments";
import { safeExternalUrl } from "@/lib/wedding-rules";

export const getPaymentAvailability = createServerFn({method:"GET"}).handler(async()=>({automatic:Boolean(process.env["MERCADO_PAGO_ACCESS_TOKEN"])}));
export const createMercadoPagoPreference=createServerFn({method:"POST"}).inputValidator((input:unknown)=>preferenceInputSchema.parse(input)).handler(async({data})=>{
  const url=process.env["SUPABASE_URL"];const key=process.env["SUPABASE_PUBLISHABLE_KEY"];
  if(!url || !key) throw new Error("Pagamento indisponível.");
  const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith("sb_") && headers.get("Authorization")===`Bearer ${key}`)headers.delete("Authorization");headers.set("apikey",key);return fetch(input,{...init,headers});}}});
  const [gifts,settings,reserved]=await Promise.all([client.from("gifts").select("id,title,price").in("id",data.items.map(i=>i.id)),client.from("site_settings").select("data").eq("id",1).single(),client.rpc("unavailable_gift_ids")]);
  if(gifts.error || settings.error || reserved.error || gifts.data.length!==data.items.length)throw new Error("Confira os presentes da sacola.");
  if(gifts.data.some(g=>reserved.data?.includes(g.id) || Number(g.price)!==data.items.find(i=>i.id===g.id)?.price))throw new Error("Um presente mudou de preço ou não está disponível.");
  const config=settings.data.data as {mercadoPagoLink?:string;boletoLink?:string};
  const fallback=safeExternalUrl(data.method==="boleto" ? config.boletoLink || config.mercadoPagoLink || DEFAULT_MERCADO_PAGO_LINK : config.mercadoPagoLink || DEFAULT_MERCADO_PAGO_LINK);
  const token=process.env["MERCADO_PAGO_ACCESS_TOKEN"];
  if(!token)return {automatic:false,url:fallback || DEFAULT_MERCADO_PAGO_LINK,error:false};
  const response=await fetch("https://api.mercadopago.com/checkout/preferences",{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json","X-Idempotency-Key":crypto.randomUUID()},body:JSON.stringify({items:buildPreferenceItems(gifts.data),...(data.method==="boleto" ? {payment_methods:{excluded_payment_types:[{id:"credit_card"},{id:"debit_card"},{id:"prepaid_card"},{id:"bank_transfer"},{id:"atm"}]}} : {})})});
  if(!response.ok)return {automatic:false,url:fallback || DEFAULT_MERCADO_PAGO_LINK,error:true};
  const result=await response.json() as {init_point?:string};
  const checkout=safeExternalUrl(result.init_point ?? "");
  if(!checkout || !["mercadopago.com.br", "www.mercadopago.com.br"].includes(new URL(checkout).hostname))return {automatic:false,url:fallback || DEFAULT_MERCADO_PAGO_LINK,error:true};
  return {automatic:true,url:checkout,error:false};
});