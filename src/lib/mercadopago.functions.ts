import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { preferenceInputSchema, buildCardPreference } from "@/lib/payments";
import { safeExternalUrl } from "@/lib/wedding-rules";

export const getPaymentAvailability = createServerFn({method:"GET"}).handler(async()=>{
  const connectionKey=process.env["MERCADOPAGO_CONNECTION_KEY"];
  const projectKey=process.env["LOVABLE_API_KEY"];
  if(!connectionKey || !projectKey)return {automatic:Boolean(process.env["MERCADO_PAGO_ACCESS_TOKEN"]),isTest:false};
  const response=await fetch("https://connector-gateway.lovable.dev/mercadopago/users/me",{headers:{Authorization:`Bearer ${projectKey}`,"X-Connection-Api-Key":connectionKey}});
  if(!response.ok){const body=await response.text();console.error(`Mercado Pago account failed [${response.status}]: ${body}`);throw new Error(`Mercado Pago [${response.status}]: ${body}`);}
  const account=await response.json() as {site_id?:string;tags?:string[]};
  return {automatic:account.site_id==="MLB",isTest:account.tags?.includes("test_user") ?? false};
});
export const createMercadoPagoPreference=createServerFn({method:"POST"}).inputValidator((input:unknown)=>preferenceInputSchema.parse(input)).handler(async({data})=>{
  const url=process.env["SUPABASE_URL"];const key=process.env["SUPABASE_PUBLISHABLE_KEY"];
  if(!url || !key) throw new Error("Pagamento indisponível.");
  const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith("sb_") && headers.get("Authorization")===`Bearer ${key}`)headers.delete("Authorization");headers.set("apikey",key);return fetch(input,{...init,headers});}}});
   const gifts=await client.from("gifts").select("id,title,price").in("id",data.items.map(i=>i.id));
   if(gifts.error || !gifts.data || gifts.data.length!==data.items.length)throw new Error("Confira os presentes da sacola.");
  if(gifts.data.some(g=>Number(g.price)!==data.items.find(i=>i.id===g.id)?.price))throw new Error("Um presente mudou de preço.");
  const token=process.env["MERCADO_PAGO_ACCESS_TOKEN"];
   const connectionKey=process.env["MERCADOPAGO_CONNECTION_KEY"];
   const projectKey=process.env["LOVABLE_API_KEY"];
   const gateway=Boolean(connectionKey && projectKey);
   if(!gateway && !token)throw new Error("Pagamento com cartão indisponível. Você pode pagar por Pix.");
   const response=await fetch(gateway ? "https://connector-gateway.lovable.dev/mercadopago/checkout/preferences" : "https://api.mercadopago.com/checkout/preferences",{method:"POST",headers:gateway ? {Authorization:`Bearer ${projectKey}`,"X-Connection-Api-Key":connectionKey ?? "","Content-Type":"application/json"} : {Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(buildCardPreference(gifts.data))});
   if(!response.ok){const body=await response.text();console.error(`Mercado Pago checkout failed [${response.status}]: ${body}`);throw new Error(`Mercado Pago [${response.status}]: ${body}`);}
  const result=await response.json() as {init_point?:string};
  const checkout=safeExternalUrl(result.init_point ?? "");
   if(!checkout || !["mercadopago.com.br", "www.mercadopago.com.br"].includes(new URL(checkout).hostname))throw new Error("O Mercado Pago não retornou um checkout válido. Tente novamente ou pague por Pix.");
   return {automatic:true,url:checkout};
});