import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { Product } from "@models";
import type { AddOrderResult } from "@hooks/useInventory";
import { formatCurrency } from "@utils";
import { OrderForm } from "@components/Molecules/OrderForm";

const products: Product[] = [
  { id: "p1", name: "Café", category: "Bebidas", stock: 2, price: 50 },
  { id: "p2", name: "Té", category: "Bebidas", stock: 8, price: 20 },
];

const okSubmit = () => vi.fn((): AddOrderResult => ({ ok: true }));

const renderForm = (onSubmit = okSubmit(), list: Product[] = products) =>
  render(
    <MemoryRouter>
      <OrderForm products={list} onSubmit={onSubmit} />
    </MemoryRouter>,
  );

const fillValid = () => {
  fireEvent.change(screen.getByLabelText("Nombre del Cliente"), { target: { value: "Ana Pérez" } });
  fireEvent.change(screen.getByLabelText("Producto"), { target: { value: "p1" } });
  fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "2" } });
};

const submit = () => {
  fireEvent.click(screen.getByRole("button", { name: "Agregar" }));
};

afterEach(() => {
  cleanup();
});

describe("OrderForm", () => {
  it("shows the empty state and no form when there are no products", () => {
    renderForm(okSubmit(), []);

    expect(screen.getByText(/No hay productos registrados\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Agregá uno en Inventario." })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Agregar" })).not.toBeInTheDocument();
  });

  it("requires a product before submitting", () => {
    const onSubmit = okSubmit();
    renderForm(onSubmit);

    fireEvent.change(screen.getByLabelText("Nombre del Cliente"), {
      target: { value: "Ana Pérez" },
    });
    fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "1" } });
    submit();

    expect(screen.getByText("Seleccione un producto", { selector: "p" })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a short client name", () => {
    const onSubmit = okSubmit();
    renderForm(onSubmit);

    fireEvent.change(screen.getByLabelText("Nombre del Cliente"), { target: { value: "ab" } });
    fireEvent.change(screen.getByLabelText("Producto"), { target: { value: "p1" } });
    fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "1" } });
    submit();

    expect(screen.getByText("El cliente debe tener al menos 3 caracteres")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects zero and fractional quantities", () => {
    const onSubmit = okSubmit();
    renderForm(onSubmit);

    fireEvent.change(screen.getByLabelText("Nombre del Cliente"), {
      target: { value: "Ana Pérez" },
    });
    fireEvent.change(screen.getByLabelText("Producto"), { target: { value: "p1" } });

    fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "0" } });
    submit();
    expect(screen.getByText("La cantidad debe ser mayor que cero")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "2.5" } });
    submit();
    expect(screen.getByText("La cantidad debe ser un número entero")).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a quantity above the available stock without calling the handler", () => {
    const onSubmit = okSubmit();
    renderForm(onSubmit);

    fillValid();
    fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "5" } });
    submit();

    expect(screen.getByText("Stock insuficiente. Disponible: 2.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("previews the unit price and the total", () => {
    renderForm();

    fireEvent.change(screen.getByLabelText("Producto"), { target: { value: "p1" } });
    fireEvent.change(screen.getByLabelText("Cantidad Total"), { target: { value: "3" } });

    expect(screen.getByLabelText("Precio del Producto")).toHaveValue(formatCurrency(50));
    expect(screen.getByLabelText("Precio Total")).toHaveValue(formatCurrency(150));
  });

  it("submits the parsed values and resets the form", () => {
    const onSubmit = okSubmit();
    renderForm(onSubmit);

    fillValid();
    submit();

    expect(onSubmit).toHaveBeenCalledWith({
      client: "Ana Pérez",
      productId: "p1",
      quantity: 2,
    });

    const client = screen.getByLabelText("Nombre del Cliente") as HTMLInputElement;
    const product = screen.getByLabelText("Producto") as HTMLSelectElement;
    const quantity = screen.getByLabelText("Cantidad Total") as HTMLInputElement;

    expect(client.value).toBe("");
    expect(product.value).toBe("");
    expect(quantity.value).toBe("");
  });
});
