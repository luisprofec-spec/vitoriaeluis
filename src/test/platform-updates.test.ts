import { describe,it,expect } from "vitest";
import { parseGuestText,parseGuestRows } from "@/lib/guest-import";
import { normalizeMenuImages,menuPageOrder } from "@/lib/menu-layout";
import { buildPreferenceItems,DEFAULT_MERCADO_PAGO_LINK,preferenceInputSchema } from "@/lib/payments";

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
 it("uses the requested default payment URL",()=>{expect(DEFAULT_MERCADO_PAGO_LINK).toBe("https://link.mercadopago.com.br/kaquesstore");});
 it("rejects duplicate gifts before creating a checkout",()=>{const item={id:"00000000-0000-4000-8000-000000000001",price:270};expect(preferenceInputSchema.safeParse({items:[item,item],method:"card"}).success).toBe(false);});
});