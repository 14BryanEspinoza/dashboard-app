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
  "block rounded-xl border border-border bg-surface p-4 md:table-row md:rounded-none md:border-0 md:bg-transparent md:p-0";

const cellBase = "block px-0 py-1 text-sm text-text md:table-cell md:px-4 md:py-3";

export const OrderRow = ({
  order,
  isConfirming,
  onRequestRemove,
  onCancelRemove,
  onConfirmRemove,
}: Props) => {
  return (
    <tr className={styleBase}>
      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Cliente: </span>
        <span className="font-semibold text-text">{order.client}</span>
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Producto: </span>
        {order.productName}
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Cantidad: </span>
        {order.quantity}
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Precio unitario: </span>
        {formatCurrency(order.unitPrice)}
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Total: </span>
        {formatCurrency(orderTotal(order))}
      </td>

      <td className={cellBase}>
        <span className="text-text-muted md:hidden">Fecha: </span>
        {formatDateTime(order.createdAt)}
      </td>

      <td className={cellBase}>
        {isConfirming ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-danger">¿Eliminar esta orden? El stock se repone.</p>

            <div className="flex flex-wrap gap-2">
              <Button variant="danger" className="px-2 py-1 text-xs" onClick={onConfirmRemove}>
                Eliminar
              </Button>

              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={onCancelRemove}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="danger" className="px-2 py-1 text-xs" onClick={onRequestRemove}>
            Eliminar
          </Button>
        )}
      </td>
    </tr>
  );
};
