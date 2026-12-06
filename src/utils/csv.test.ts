import { describe, expect, it } from "vite-plus/test";
import type { Order, Product } from "@models";
import { ordersToCsv, productsToCsv, toCsv } from "@utils/csv";

const order: Order = {
  id: "o1",
  client: "Ana, la jefa",
  productId: "p1",
  productName: 'Café "especial"',
  quantity: 2,
  unitPrice: 50,
  createdAt: "2026-12-01T12:00:00.000Z",
};

const product: Product = {
  id: "p1",
  name: "Café",
  category: "Bebidas",
  stock: 10,
  price: 50,
};

describe("toCsv", () => {
  it("adds a BOM and CRLF line endings", () => {
    const csv = toCsv(["A", "B"], [["1", "2"]]);

    expect(csv).toBe("\uFEFFA,B\r\n1,2\r\n");
  });

  it("quotes commas, quotes and line breaks", () => {
    const csv = toCsv(
      ["A", "B"],
      [
        ["with,comma", 'with"quote'],
        ["line\nbreak", "plain"],
      ],
    );

    expect(csv).toBe('\uFEFFA,B\r\n"with,comma","with""quote"\r\n"line\nbreak",plain\r\n');
  });
});

describe("ordersToCsv", () => {
  it("serializes the order columns with plain numbers", () => {
    const rows = ordersToCsv([order]).split("\r\n");

    expect(rows[0]).toBe("\uFEFFID,Fecha (ISO),Cliente,Producto,Cantidad,Precio unitario,Total");
    expect(rows[1]).toBe('o1,2026-12-01T12:00:00.000Z,"Ana, la jefa","Café ""especial""",2,50,100');
  });
});

describe("productsToCsv", () => {
  it("serializes the product columns", () => {
    const rows = productsToCsv([product]).split("\r\n");

    expect(rows[0]).toBe("\uFEFFID,Nombre,Categoría,Stock,Precio");
    expect(rows[1]).toBe("p1,Café,Bebidas,10,50");
  });
});
