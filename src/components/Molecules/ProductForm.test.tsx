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

    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "cafe" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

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
});
