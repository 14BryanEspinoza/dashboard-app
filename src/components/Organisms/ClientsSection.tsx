import { useState } from "react";
import { useInventoryContext } from "@context";
import { clientSummaries, formatCurrency, formatDate, normalizeText } from "@utils";
import { FloatingInput } from "@components/Atoms";
import { KpiCard, ScreenHeader } from "@components/Molecules";

const tableClass = "w-full border-collapse text-left text-sm";

const headCell =
  "border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-wide text-text-muted";

const bodyCell = "border-b border-border px-4 py-4 align-middle";

export const ClientsSection = () => {
  const { inventory } = useInventoryContext();
  const [query, setQuery] = useState("");

  const clients = clientSummaries(inventory.orders);
  const normalizedQuery = normalizeText(query.trim());
  const visibleClients = normalizedQuery
    ? clients.filter((client) => normalizeText(client.name).includes(normalizedQuery))
    : clients;
  const totalRevenue = clients.reduce((total, client) => total + client.revenue, 0);

  return (
    <section>
      <ScreenHeader title="Clientes" />

      <section className="mb-8 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4 md:mb-12 md:gap-6">
        <KpiCard label="Clientes" value={clients.length} />
        <KpiCard label="Ingresos acumulados" value={formatCurrency(totalRevenue)} />
      </section>

      {clients.length === 0 ? (
        <p className="w-full py-10 text-center text-sm text-text-muted">
          Todavía no hay clientes: aparecen cuando registrás una orden.
        </p>
      ) : (
        <>
          <div className="mb-8 max-w-[400px]">
            <FloatingInput
              id="client-filter"
              label="Buscar cliente"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
          </div>

          {visibleClients.length === 0 ? (
            <p className="w-full py-10 text-center text-sm text-text-muted">
              Ningún cliente coincide con la búsqueda.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
              <table className={tableClass}>
                <caption className="sr-only">
                  Clientes derivados de las órdenes, con cantidad de compras, ingresos y última
                  compra.
                </caption>

                <thead>
                  <tr>
                    <th scope="col" className={headCell}>
                      Cliente
                    </th>
                    <th scope="col" className={`${headCell} text-right`}>
                      Órdenes
                    </th>
                    <th scope="col" className={`${headCell} text-right`}>
                      Ingresos
                    </th>
                    <th scope="col" className={`${headCell} text-right`}>
                      Última compra
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {visibleClients.map((client) => (
                    <tr key={client.name} className="transition-colors hover:bg-bg">
                      <td className={`${bodyCell} font-semibold text-text`}>{client.name}</td>
                      <td className={`${bodyCell} text-right text-text-muted`}>
                        {client.orderCount}
                      </td>
                      <td className={`${bodyCell} text-right font-bold text-text`}>
                        {formatCurrency(client.revenue)}
                      </td>
                      <td className={`${bodyCell} text-right text-text-muted`}>
                        {formatDate(client.lastOrderAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
};
