import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import { orderFormSchema, type NewOrderInput, type Product } from "@models";
import type { AddOrderResult } from "@hooks/useInventory";
import { formatCurrency } from "@utils";
import { Button, FloatingInput } from "@components/Atoms";

interface Props {
  products: Product[];
  onSubmit: (input: NewOrderInput) => AddOrderResult;
}

interface FieldErrors {
  client?: string;
  productId?: string;
  quantity?: string;
}

export const OrderForm = ({ products, onSubmit }: Props) => {
  const [client, setClient] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  if (products.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        No hay productos registrados.{" "}
        <Link to="/inventario" className="font-semibold text-primary hover:underline">
          Agregá uno en Inventario.
        </Link>
      </p>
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
    <form onSubmit={handleSubmit} noValidate>
      <FloatingInput
        id="order-client"
        label="Nombre del Cliente"
        value={client}
        onChange={(event) => {
          setClient(event.target.value);
          clearError("client");
        }}
        error={errors.client}
        autoComplete="off"
      />

      <div className="field">
        <select
          id="order-product"
          aria-label="Producto"
          value={productId}
          onChange={(event) => {
            setProductId(event.target.value);
            clearError("productId");
          }}
          className={`field__control ${errors.productId ? "field__control--invalid" : ""}`}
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
          <p id="order-product-error" className="mt-1 text-xs text-danger">
            {errors.productId}
          </p>
        )}
      </div>

      <FloatingInput
        id="order-quantity"
        label="Cantidad Total"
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

      <FloatingInput
        id="order-unit-price"
        label="Precio del Producto"
        readOnly
        tabIndex={-1}
        value={selectedProduct ? formatCurrency(selectedProduct.price) : ""}
      />

      <FloatingInput
        id="order-total"
        label="Precio Total"
        readOnly
        tabIndex={-1}
        value={selectedProduct ? formatCurrency(total) : ""}
      />

      <Button type="submit" className="w-full py-3">
        Agregar
      </Button>
    </form>
  );
};
