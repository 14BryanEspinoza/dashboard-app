import { describe, expect, it } from "vite-plus/test";
import { normalizeText } from "@utils/search";

describe("normalizeText", () => {
  it("lowercases text", () => {
    expect(normalizeText("CAFÉ")).toBe("cafe");
  });

  it("strips diacritics", () => {
    expect(normalizeText("Piña")).toBe("pina");
    expect(normalizeText("ÁRBOL")).toBe("arbol");
    expect(normalizeText("Über")).toBe("uber");
  });

  it("keeps non-diacritic characters intact", () => {
    expect(normalizeText("Producto 1")).toBe("producto 1");
  });
});
