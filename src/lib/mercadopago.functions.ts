import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { preferenceInputSchema, buildCardPreference } from "@/lib/payments";
import { safeExternalUrl } from "@/lib/wedding-rules";

export const getPaymentAvailability = createServerFn({method:"GET"}).handler(async()=>{
  const { mercadopago } = await import("@/lib/mercadopago.server");
  if(!process.env["MERCADOPAGO_CONNECTION_KEY"] || !process.env["LOVABLE_API_KEY"]) return {automatic:false,isTest:false};
  const account=await mercadopago("users/me") as {site_id?:string;tags?:string[]};
  return {automatic:account.site_id==="MLB",isTest:account.tags?.includes("test_user") ?? false};
});

export const createMercadoPagoPreference=createServerFn({method:"POST"}).inputValidator((input:unknown)=>preferenceInputSchema.parse(input)).handler(async({data})=>{
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { mercadopago, returnOrigin, notificationUrl } = await import("@/lib/mercadopago.server");
  const gifts=await supabaseAdmin.from("gifts").select("id,title,price").in("id",data.items.map(i=>i.id));
  if(gifts.error || !gifts.data || gifts.data.length!==data.items.length)throw new Error("Confira os presentes da sacola.");
  if(gifts.data.some(g=>Number(g.price)!==data.items.find(i=>i.id===g.id)?.price))throw new Error("Um presente mudou de preço.");
  const items=gifts.data.map(g=>({id:g.id,title:g.title,price:Number(g.price)}));
  const total=Math.round(items.reduce((s,i)=>s+i.price,0)*100)/100;
  const orderId=crypto.randomUUID();
  const insert=await supabaseAdmin.from("contributions").insert({id:orderId,guest:data.guest,contact:data.contact,items,total,method:"Cartão",status:"awaiting_payment",message_text:data.text,card_style:data.cardStyle});
  if(insert.error){console.error(insert.error);throw new Error("Não foi possível iniciar o pagamento.");}
  let result:{init_point?:string};
  try { result=await mercadopago("checkout/preferences",{method:"POST",body:buildCardPreference(items,{orderId,origin:returnOrigin(data.origin),notificationUrl:notificationUrl(data.origin)})}) as {init_point?:string}; }
  catch { await supabaseAdmin.from("contributions").delete().eq("id",orderId); throw new Error("Não foi possível abrir o pagamento. Tente novamente ou pague por Pix."); }
  const checkout=safeExternalUrl(result.init_point ?? "");
  if(!checkout || !["mercadopago.com.br","www.mercadopago.com.br"].includes(new URL(checkout).hostname))throw new Error("O Mercado Pago não retornou um checkout válido. Tente novamente ou pague por Pix.");
  return {automatic:true,url:checkout,orderId};
});

export const checkMercadoPagoOrder=createServerFn({method:"POST"}).inputValidator((input:unknown)=>z.object({orderId:z.string().uuid()}).parse(input)).handler(async({data})=>{
  const { checkOrder } = await import("@/lib/mercadopago.server");
  const status=await checkOrder(data.orderId);
  return {paid:status==="confirmed"};
});
