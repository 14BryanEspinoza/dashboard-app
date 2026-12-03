import { useState, type SubmitEvent } from "react";
import type { Product, ProductId } from "@models";
import { formatCurrency } from "@utils";
import { Button } from "@components/Atoms";

interface Props {
  product: Product;
  onRestock: (productId: ProductId, quantity: number) => void;
  onEdit: (product: Product) => void;
  onRemove: (productId: ProductId) => void;
}

const styleBase =
  "block rounded-xl border border-border bg-surface p-4 md:table-row md:rounded-none md:border-0 md:bg-transparent md:p-0";

const cellBase = "block px-0 py-1 text-sm text-text md:table-cell md:px-4 md:py-3";

const restockInputBase =
  "w-24 rounded-lg border border-border bg-surface-muted px-2 py-1 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40";

export const ProductRow = ({ product, onRestock, onEdit, onRemove }: Props) => {
  const [isRestocking, setIsRestocking] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState<string | null>(null);

  const startRestock = () => {
    setQuantity("");
    setError(null);
    setIsRestocking(true);
  };

  const cancelRestock = () => {
    setQuantity("");
    setError(null);
    setIsRestocking(false);
  };

  const handleRestock = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const value = Number(quantity);

    if (!Number.isInteger(value) || value <= 0) {
      setError("La cantidad debe ser un número entero mayor que cero.");
      return;
    }

    onRestock(product.id, value);
    cancelRestock();
  };

  return (
    <tr className={styleBase}>
      <td className={cellBase}>
        <p className="font-semibold text-text">{product.name}</p>
        <p className="text-xs text-text-muted">{product.category}</p>
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Stock: </span>
        {product.stock}
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Precio: </span>
        {formatCurrency(product.price)}
      </td>

      <td className={cellBase}>
        {isRestocking ? (
          <form className="flex flex-col gap-2" onSubmit={handleRestock}>
            <div className="flex items-center gap-2">
              <label htmlFor={`restock-${product.id}`} className="sr-only">
                Cantidad a reponer
              </label>

              <input
                id={`restock-${product.id}`}
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                  if (error) setError(null);
                }}
                className={restockInputBase}
                autoFocus
              />

              <Button type="submit" className="px-2 py-1 text-xs">
                Sumar
              </Button>

              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={cancelRestock}>
                Cancelar
              </Button>
            </div>

            {error && <p className="text-xs text-danger">{error}</p>}
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              className="px-2 py-1 text-xs"
              onClick={() => onEdit(product)}
            >
              Editar
            </Button>

            <Button variant="secondary" className="px-2 py-1 text-xs" onClick={startRestock}>
              Reponer
            </Button>

            <Button
              variant="danger"
              className="px-2 py-1 text-xs"
              onClick={() => onRemove(product.id)}
            >
              Eliminar
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
};
