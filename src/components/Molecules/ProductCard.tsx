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
  "flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md";

const detailRow = "flex items-center justify-between gap-4 text-sm text-text-muted";

const restockInputBase =
  "w-24 rounded-lg border border-border bg-surface px-2 py-1 text-sm text-text focus:border-primary focus:outline-none";

export const ProductCard = ({ product, onRestock, onEdit, onRemove }: Props) => {
  const [isRestocking, setIsRestocking] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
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
    <article className={styleBase}>
      <div>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold text-text">{product.name}</h2>
          <span className="text-xs text-text">{formatCurrency(product.price)}</span>
        </div>

        <div className="flex flex-col gap-2">
          <p className={detailRow}>
            <span>Categoría:</span>
            <strong className="text-text">{product.category}</strong>
          </p>

          <p className={detailRow}>
            <span>Stock:</span>
            <strong className="text-text">{product.stock}</strong>
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2">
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
        ) : isConfirming ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-danger">¿Eliminar este producto del inventario?</p>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="danger"
                className="px-2 py-1 text-xs"
                onClick={() => onRemove(product.id)}
              >
                Eliminar
              </Button>

              <Button
                variant="secondary"
                className="px-2 py-1 text-xs"
                onClick={() => setIsConfirming(false)}
              >
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2">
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
              onClick={() => setIsConfirming(true)}
            >
              Eliminar
            </Button>
          </div>
        )}
      </div>
    </article>
  );
};
