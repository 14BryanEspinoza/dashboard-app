import { useState } from "react";
import type { Product, ProductId } from "@models";
import { normalizeText } from "@utils";
import { useInventoryContext } from "@context";
import { Input } from "@components/Atoms";
import { ProductForm, ProductRow } from "@components/Molecules";

interface ProductFormValues {
  name: string;
  category: string;
  price: number;
  stock?: number;
}

const styleBase = "flex flex-col gap-6";

const emptyStateBase =
  "rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center text-sm text-text-muted";

export const InventorySection = () => {
  const { inventory, addProduct, restockProduct, updateProduct, removeProduct } =
    useInventoryContext();
  const [filter, setFilter] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const normalizedFilter = normalizeText(filter.trim());
  const visibleProducts = normalizedFilter
    ? inventory.products.filter((product) => normalizeText(product.name).includes(normalizedFilter))
    : inventory.products;

  const handleAdd = (values: ProductFormValues) => {
    if (values.stock === undefined) return;

    addProduct({
      name: values.name,
      category: values.category,
      price: values.price,
      stock: values.stock,
    });
  };

  const handleUpdate = (values: ProductFormValues) => {
    if (!editingProduct) return;

    updateProduct(editingProduct.id, {
      name: values.name,
      category: values.category,
      price: values.price,
    });
    setEditingProduct(null);
  };

  const handleRemove = (productId: ProductId) => {
    const product = inventory.products.find((candidate) => candidate.id === productId);

    if (!product) return;
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;

    removeProduct(productId);
  };

  return (
    <section className={styleBase}>
      <h1 className="text-2xl font-bold text-text">Inventario</h1>

      <ProductForm
        key={editingProduct?.id ?? "add"}
        mode={editingProduct ? "edit" : "add"}
        product={editingProduct ?? undefined}
        products={inventory.products}
        onSubmit={editingProduct ? handleUpdate : handleAdd}
        onCancel={editingProduct ? () => setEditingProduct(null) : undefined}
      />

      <div className="flex flex-col gap-4">
        <Input
          id="product-filter"
          label="Buscar producto"
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          autoComplete="off"
        />

        {visibleProducts.length === 0 ? (
          <p className={emptyStateBase}>
            {inventory.products.length === 0
              ? "No hay productos registrados."
              : "Ningún producto coincide con la búsqueda."}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full border-collapse">
              <thead className="hidden md:table-header-group">
                <tr className="border-b border-border text-left text-xs font-semibold uppercase text-text-muted">
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>

              <tbody className="block md:table-row-group">
                {visibleProducts.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    onRestock={restockProduct}
                    onEdit={setEditingProduct}
                    onRemove={handleRemove}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
