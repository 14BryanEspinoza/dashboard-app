import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import { orderFormSchema, type NewOrderInput, type Product } from "@models";
import type { AddOrderResult } from "@hooks/useInventory";
import { formatCurrency } from "@utils";
import { Button, Input } from "@components/Atoms";

interface Props {
  products: Product[];
  onSubmit: (input: NewOrderInput) => AddOrderResult;
}

interface FieldErrors {
  client?: string;
  productId?: string;
  quantity?: string;
}

const styleBase = "flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 md:p-5";

const selectBase =
  "w-full rounded-lg border bg-surface-muted px-3 py-2 text-sm text-text transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40";

export const OrderForm = ({ products, onSubmit }: Props) => {
  const [client, setClient] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  if (products.length === 0) {
    return (
      <div className={styleBase}>
        <h2 className="text-lg font-bold text-text">Registrar orden</h2>
        <p className="text-sm text-text-muted">
          No hay productos registrados.{" "}
          <Link to="/inventario" className="font-semibold text-primary hover:underline">
            Agregá uno en Inventario.
          </Link>
        </p>
      </div>
    );
  }

  const selectedProduct = products.find((product) => product.id === productId);
  const parsedQuantity = Number(quantity);
  const total =
    selectedProduct && Number.isFinite(parsedQuantity) ? selectedProduct.price * parsedQuantity : 0;

  const showIssues = (issues: { path: PropertyKey[]; message: string }[]) => {
    const nextErrors: FieldErrors = {};

    for (const issue of issues) {
      const field = issue.path[0];

      if (field === "client" || field === "productId" || field === "quantity") {
        nextErrors[field] = issue.message;
      }
    }

    setErrors(nextErrors);
  };

  const clearError = (field: keyof FieldErrors) => {
    if (!errors[field]) return;

    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = orderFormSchema.safeParse({ client, productId, quantity });

    if (!result.success) {
      showIssues(result.error.issues);
      return;
    }

    const product = products.find((candidate) => candidate.id === result.data.productId);

    if (!product) {
      setErrors({ productId: "Seleccione un producto" });
      return;
    }

    if (result.data.quantity > product.stock) {
      setErrors({ quantity: `Stock insuficiente. Disponible: ${product.stock}.` });
      return;
    }

    setErrors({});

    const outcome = onSubmit(result.data);

    if (!outcome.ok) {
      if (outcome.reason === "insufficient-stock") {
        setErrors({ quantity: `Stock insuficiente. Disponible: ${product.stock}.` });
      } else {
        setErrors({ productId: "Seleccione un producto" });
      }

      return;
    }

    setClient("");
    setProductId("");
    setQuantity("");
  };

  return (
    <form className={styleBase} onSubmit={handleSubmit} noValidate>
      <h2 className="text-lg font-bold text-text">Registrar orden</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="order-client"
          label="Cliente"
          value={client}
          onChange={(event) => {
            setClient(event.target.value);
            clearError("client");
          }}
          error={errors.client}
          autoComplete="off"
        />

        <div className="flex w-full flex-col gap-1">
          <label htmlFor="order-product" className="text-sm font-medium text-text-muted">
            Producto
          </label>

          <select
            id="order-product"
            value={productId}
            onChange={(event) => {
              setProductId(event.target.value);
              clearError("productId");
            }}
            className={`${selectBase} ${errors.productId ? "border-danger" : "border-border"}`}
            aria-invalid={errors.productId ? true : undefined}
            aria-describedby={errors.productId ? "order-product-error" : undefined}
          >
            <option value="" disabled>
              Seleccione un producto
            </option>

            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {`${product.name} (${product.stock} disponibles)`}
              </option>
            ))}
          </select>

          {errors.productId && (
            <p id="order-product-error" className="text-xs text-danger">
              {errors.productId}
            </p>
          )}
        </div>

        <Input
          id="order-quantity"
          label="Cantidad"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          value={quantity}
          onChange={(event) => {
            setQuantity(event.target.value);
            clearError("quantity");
          }}
          error={errors.quantity}
        />
      </div>

      {selectedProduct && (
        <dl className="grid gap-2 rounded-lg bg-surface-muted p-3 text-sm md:grid-cols-2">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-text-muted">Precio unitario</dt>
            <dd className="font-semibold text-text">{formatCurrency(selectedProduct.price)}</dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-text-muted">Total</dt>
            <dd className="font-semibold text-text">{formatCurrency(total)}</dd>
          </div>
        </dl>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit">Registrar orden</Button>
      </div>
    </form>
  );
};
