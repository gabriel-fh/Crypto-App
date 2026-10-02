import { reorderFavoriteIds } from "@/utils/favorites";

describe("reorderFavoriteIds", () => {
  it("aplica a nova ordem quando todos os favoritos estão na tela", () => {
    expect(reorderFavoriteIds(["bitcoin", "ethereum", "solana"], ["solana", "bitcoin", "ethereum"])).toEqual([
      "solana",
      "bitcoin",
      "ethereum",
    ]);
  });

  // O caso que o mapeamento por slot existe para resolver: a moeda que não voltou da API
  // não aparece na lista arrastável, e não pode ser empurrada de posição por causa disso.
  it("mantém na posição o favorito que não está na tela", () => {
    const ids = ["bitcoin", "ethereum", "solana", "cardano"];
    const visibleReordered = ["cardano", "bitcoin", "solana"];

    expect(reorderFavoriteIds(ids, visibleReordered)).toEqual(["cardano", "ethereum", "bitcoin", "solana"]);
  });

  it("preserva as lacunas em qualquer posição", () => {
    const ids = ["a", "b", "c", "d", "e"];

    expect(reorderFavoriteIds(ids, ["e", "c", "a"])).toEqual(["e", "b", "c", "d", "a"]);
    expect(reorderFavoriteIds(ids, ["d", "b"])).toEqual(["a", "d", "c", "b", "e"]);
  });

  it("não muda nada quando a ordem recebida é a atual", () => {
    const ids = ["bitcoin", "ethereum", "solana"];
    expect(reorderFavoriteIds(ids, ids)).toEqual(ids);
  });

  it("devolve a lista intacta sem nada visível", () => {
    const ids = ["bitcoin", "ethereum"];
    expect(reorderFavoriteIds(ids, [])).toEqual(ids);
  });

  it("lida com lista vazia e com um favorito só", () => {
    expect(reorderFavoriteIds([], [])).toEqual([]);
    expect(reorderFavoriteIds(["bitcoin"], ["bitcoin"])).toEqual(["bitcoin"]);
  });

  // O zustand compara por referência: mutar o array da store não dispararia render.
  it("devolve um array novo, sem mutar o recebido", () => {
    const ids = ["bitcoin", "ethereum", "solana"];
    const result = reorderFavoriteIds(ids, ["solana", "ethereum", "bitcoin"]);

    expect(result).not.toBe(ids);
    expect(ids).toEqual(["bitcoin", "ethereum", "solana"]);
  });
});
