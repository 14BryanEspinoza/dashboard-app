import type { Order } from "@models";
import { formatCurrency, formatDateTime, orderTotal } from "@utils";
import { Button } from "@components/Atoms";

interface Props {
  order: Order;
  isConfirming: boolean;
  onRequestRemove: () => void;
  onCancelRemove: () => void;
  onConfirmRemove: () => void;
}

const styleBase =
  "flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md";

const detailRow = "flex items-center justify-between gap-4 text-sm text-text-muted";

export const OrderCard = ({
  order,
  isConfirming,
  onRequestRemove,
  onCancelRemove,
  onConfirmRemove,
}: Props) => {
  return (
    <article className={styleBase}>
      <div>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold text-text">{order.client}</h2>
          <span className="text-xs text-text">{formatCurrency(orderTotal(order))}</span>
        </div>

        <div className="flex flex-col gap-2">
          <p className={detailRow}>
            <span>Artículo:</span>
            <strong className="text-text">{order.productName}</strong>
          </p>

          <p className={detailRow}>
            <span>Cantidad:</span>
            <strong className="text-text">{order.quantity}</strong>
          </p>

          <p className={detailRow}>
            <span>Precio unitario:</span>
            <strong className="text-text">{formatCurrency(order.unitPrice)}</strong>
          </p>

          <p className={detailRow}>
            <span>Fecha:</span>
            <strong className="text-text">{formatDateTime(order.createdAt)}</strong>
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        {isConfirming ? (
          <>
            <p className="text-xs text-danger">¿Eliminar esta orden? El stock se repone.</p>

            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="danger" className="px-2 py-1 text-xs" onClick={onConfirmRemove}>
                Eliminar
              </Button>

              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={onCancelRemove}>
                Cancelar
              </Button>
            </div>
          </>
        ) : (
          <div className="flex justify-end">
            <Button variant="danger" className="px-2 py-1 text-xs" onClick={onRequestRemove}>
              Eliminar
            </Button>
          </div>
        )}
      </div>
    </article>
  );
};
