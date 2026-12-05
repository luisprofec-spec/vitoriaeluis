import { describe, expect, it } from "vitest";
import { moveEntry, publishedFaq, publishedMoments, venueMaps } from "@/lib/wedding-content";

describe("Conteúdo administrado pelos noivos", () => {
  it("preserva a ordem escolhida para os acontecimentos", () => {
    expect(moveEntry(["encontro", "pedido", "casamento"], 1, -1)).toEqual(["pedido", "encontro", "casamento"]);
  });
  it("não move um acontecimento para fora da lista", () => {
    expect(moveEntry(["encontro", "pedido"], 0, -1)).toEqual(["encontro", "pedido"]);
  });
  it("não publica perguntas ocultas ou sem resposta", () => {
    const entries = [
      { id: "1", question: "Estacionamento?", answer: "No local.", visible: true },
      { id: "2", question: "Traje?", answer: "Social.", visible: false },
      { id: "3", question: "Horário?", answer: "", visible: true },
    ];
    expect(publishedFaq(entries).map(entry => entry.id)).toEqual(["1"]);
  });
  it("não publica acontecimentos sem título", () => {
    expect(publishedMoments([{ id: "1", title: "", date: "", text: "", image: "", caption: "" }])).toEqual([]);
  });
  it("não inventa destino quando não há local cadastrado", () => {
    expect(venueMaps("", "")).toBeNull();
  });
  it("usa o local e endereço cadastrados na rota", () => {
    expect(venueMaps("Igreja", "Rua Um, 10")?.directions).toBe("https://www.google.com/maps/dir/?api=1&destination=Igreja%2C%20Rua%20Um%2C%2010");
  });
});