import { useState, type SubmitEvent } from "react";
import { productEditFormSchema, productFormSchema, type Product } from "@models";
import { findProductByName } from "@utils";
import { Button, Input } from "@components/Atoms";

interface Props {
  mode: "add" | "edit";
  product?: Product;
  products: Product[];
  onSubmit: (values: { name: string; category: string; price: number; stock?: number }) => void;
  onCancel?: () => void;
}

interface FieldErrors {
  name?: string;
  category?: string;
  stock?: string;
  price?: string;
}

const DUPLICATE_MESSAGE = "Ya existe un producto con ese nombre. Usá Reponer para sumar unidades.";

const styleBase = "flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 md:p-5";

export const ProductForm = ({ mode, product, products, onSubmit, onCancel }: Props) => {
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [errors, setErrors] = useState<FieldErrors>({});

  const showIssue = (issue: { path: PropertyKey[]; message: string } | undefined) => {
    const nextErrors: FieldErrors = {};
    const field = issue?.path[0];

    if (
      issue &&
      (field === "name" || field === "category" || field === "stock" || field === "price")
    ) {
      nextErrors[field] = issue.message;
    }

    setErrors(nextErrors);
  };

  const resetAddForm = () => {
    setName("");
    setCategory("");
    setStock("");
    setPrice("");
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const duplicate = findProductByName(products, name.trim());
    const duplicateIsAnotherProduct =
      duplicate !== undefined && (mode === "add" || duplicate.id !== product?.id);

    if (name.trim() !== "" && duplicateIsAnotherProduct) {
      setErrors({ name: DUPLICATE_MESSAGE });
      return;
    }

    if (mode === "add") {
      const result = productFormSchema.safeParse({ name, category, price, stock });

      if (!result.success) {
        showIssue(result.error.issues[0]);
        return;
      }

      setErrors({});
      onSubmit({
        name: result.data.name,
        category: result.data.category,
        price: result.data.price,
        stock: result.data.stock,
      });
      resetAddForm();
      return;
    }

    const result = productEditFormSchema.safeParse({ name, category, price });

    if (!result.success) {
      showIssue(result.error.issues[0]);
      return;
    }

    setErrors({});
    onSubmit({
      name: result.data.name,
      category: result.data.category,
      price: result.data.price,
    });
  };

  const clearError = (field: keyof FieldErrors) => {
    if (!errors[field]) return;

    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  return (
    <form className={styleBase} onSubmit={handleSubmit} noValidate>
      <h2 className="text-lg font-bold text-text">
        {mode === "add" ? "Agregar producto" : "Editar producto"}
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="product-name"
          label="Nombre"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError("name");
          }}
          error={errors.name}
          autoComplete="off"
        />

        <Input
          id="product-category"
          label="Categoría"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            clearError("category");
          }}
          error={errors.category}
          autoComplete="off"
        />

        {mode === "add" && (
          <Input
            id="product-stock"
            label="Stock"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={stock}
            onChange={(event) => {
              setStock(event.target.value);
              clearError("stock");
            }}
            error={errors.stock}
          />
        )}

        <Input
          id="product-price"
          label="Precio"
          type="number"
          min={0}
          step={0.01}
          inputMode="decimal"
          value={price}
          onChange={(event) => {
            setPrice(event.target.value);
            clearError("price");
          }}
          error={errors.price}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit">Guardar</Button>

        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
};
