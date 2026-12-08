import { describe,it,expect } from "vitest";
import { parseGuestText,parseGuestRows } from "@/lib/guest-import";
import { normalizeMenuImages,menuPageOrder } from "@/lib/menu-layout";
import { buildPreferenceItems,buildCardPreference,preferenceInputSchema } from "@/lib/payments";

describe("Local guest import",()=>{
 it("accepts comma and semicolon files with companions",()=>{expect(parseGuestText("Maria Souza, 2\nJoão Silva; 1").map(g=>[g.full_name,g.allowed_companions])).toEqual([["Maria Souza",2],["João Silva",1]]);});
 it("accepts Excel columns Nome and Acompanhantes",()=>{expect(parseGuestRows([["Nome","Acompanhantes"],["Maria Souza",2]])[0]?.allowed_companions).toBe(2);});
 it("accepts Nome Completo headers and quoted CSV names",()=>{expect(parseGuestText('Nome Completo;Acompanhantes\n"Maria Souza";2')[0]?.full_name).toBe("Maria Souza");});
});
describe("Menu media and placement",()=>{
 it("preserves legacy URL arrays and individual links",()=>{expect(normalizeMenuImages(["https://example.com/one.jpg",{url:"https://example.com/two.jpg",link_url:"https://example.com/hotel",caption:"Hotel"}])).toEqual([{url:"https://example.com/one.jpg",link_url:"",caption:""},{url:"https://example.com/two.jpg",link_url:"https://example.com/hotel",caption:"Hotel"}]);});
 it("places menus in actual page order before gifts, RSVP and wall",()=>{expect(menuPageOrder([{id:"b",title:"Hospedagem",display_order:1},{id:"a",title:"Dress Code",display_order:0}]).map(s=>s.title)).toEqual(["Capa","Nossa História","Onde e Quando","Dress Code","Hospedagem","Presentes","RSVP","Mural"]);});
});
describe("Mercado Pago exact amounts",()=>{
 it("uses exact gift title and unit_price with quantity one",()=>{expect(buildPreferenceItems([{id:"gift",title:"Jantar Romântico",price:270}])).toEqual([{id:"gift",title:"Jantar Romântico",quantity:1,currency_id:"BRL",unit_price:270}]);});
 it("sets the requested R$ 1000 amount without buyer input",()=>{expect(buildCardPreference([{id:"gift",title:"Presente",price:1000}]).items).toEqual([{id:"gift",title:"Presente",quantity:1,currency_id:"BRL",unit_price:1000}]);});
 it("excludes boleto from card checkout",()=>{expect(buildCardPreference([{id:"gift",title:"Presente",price:1000}]).payment_methods.excluded_payment_types).toContainEqual({id:"ticket"});});
 it("rejects boleto checkout requests",()=>{expect(preferenceInputSchema.safeParse({items:[{id:"00000000-0000-4000-8000-000000000001",price:1000}],method:"boleto"}).success).toBe(false);});
 it("sums all catalog items in a single preference",()=>{const result=buildCardPreference([{id:"a",title:"A",price:1000},{id:"b",title:"B",price:250.5}]);expect(result.items.reduce((sum,item)=>sum+item.unit_price*item.quantity,0)).toBe(1250.5);});
 it("rejects duplicate gifts before creating a checkout",()=>{const item={id:"00000000-0000-4000-8000-000000000001",price:270};expect(preferenceInputSchema.safeParse({items:[item,item],method:"card"}).success).toBe(false);});
 it("never excludes account_money, which Mercado Pago rejects",()=>{const excluded=buildCardPreference([{id:"gift",title:"Presente",price:1000}]).payment_methods.excluded_payment_types;expect(excluded).not.toContainEqual({id:"account_money"});expect(excluded).toEqual(expect.arrayContaining([{id:"ticket"},{id:"bank_transfer"},{id:"atm"},{id:"debit_card"},{id:"prepaid_card"}]));});
 it("returns guests to the site automatically after approval",()=>{const r=buildCardPreference([{id:"g",title:"P",price:10}],{orderId:"o1",origin:"https://vitoriaeluis.lovable.app",notificationUrl:"https://x/api/public/mercadopago-webhook"}) as Record<string,unknown>;expect(r["auto_return"]).toBe("approved");expect(r["external_reference"]).toBe("o1");expect((r["back_urls"] as Record<string,string>)["success"]).toBe("https://vitoriaeluis.lovable.app/?pagamento=success&pedido=o1#presentes");});
});