import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { Product } from "@models";
import { ProductForm } from "@components/Molecules/ProductForm";

const products: Product[] = [{ id: "p1", name: "Café", category: "Bebidas", stock: 10, price: 50 }];

afterEach(() => {
  cleanup();
});

describe("ProductForm", () => {
  it("shows the duplicate message and does not call the submit handler", () => {
    const onSubmit = vi.fn();

    render(<ProductForm mode="add" products={products} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText("Nombre del Producto"), { target: { value: "cafe" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar" }));

    expect(
      screen.getByText("Ya existe un producto con ese nombre. Usá Reponer para sumar unidades."),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("does not render a stock field in edit mode", () => {
    render(
      <ProductForm
        mode="edit"
        product={products[0]}
        products={products}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText("Stock")).not.toBeInTheDocument();
  });

  it("validates edit mode on its own fields, without a placeholder stock", () => {
    const onSubmit = vi.fn();

    render(
      <ProductForm
        mode="edit"
        product={products[0]}
        products={products}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Precio del Producto"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(screen.getByText("El precio es obligatorio")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits edit mode without a stock value", () => {
    const onSubmit = vi.fn();

    render(
      <ProductForm
        mode="edit"
        product={products[0]}
        products={products}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Precio del Producto"), { target: { value: "75" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(onSubmit).toHaveBeenCalledWith({ name: "Café", category: "Bebidas", price: 75 });
  });
});
