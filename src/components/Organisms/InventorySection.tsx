import { useState } from "react";
import type { Product, ProductId } from "@models";
import { normalizeText } from "@utils";
import { useInventoryContext, useToast } from "@context";
import { Button, FloatingInput } from "@components/Atoms";
import { ProductCard, ProductForm, ScreenHeader } from "@components/Molecules";

interface ProductFormValues {
  name: string;
  category: string;
  price: number;
  stock?: number;
}

const panelBase =
  "mb-8 rounded-lg border border-glass-border bg-glass p-6 shadow-md backdrop-blur-md";

const panelTitleRow = "mb-6 flex items-center justify-between gap-4";

const togglerClass =
  "cursor-pointer rounded-lg bg-primary px-4 py-1.5 text-lg font-bold text-white transition-all hover:scale-105 hover:bg-primary-hover";

const productsGrid = "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6";

export const InventorySection = () => {
  const { inventory, addProduct, restockProduct, updateProduct, removeProduct, undoLastDelete } =
    useInventoryContext();
  const { showToast } = useToast();
  const [filter, setFilter] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const normalizedFilter = normalizeText(filter.trim());
  const visibleProducts = normalizedFilter
    ? inventory.products.filter((product) => normalizeText(product.name).includes(normalizedFilter))
    : inventory.products;

  const openAddForm = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setEditingProduct(null);
    setIsFormOpen(false);
  };

  const startEditing = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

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
    closeForm();
  };

  const handleRemove = (productId: ProductId) => {
    if (!removeProduct(productId)) return;

    if (editingProduct?.id === productId) closeForm();

    showToast({
      message: "Producto eliminado.",
      duration: 6000,
      action: {
        label: "Deshacer",
        onAction: () => {
          if (!undoLastDelete()) {
            showToast({ kind: "info", message: "Ya no se puede deshacer: hubo otros cambios." });
          }
        },
      },
    });
  };

  return (
    <section>
      <ScreenHeader title="Inventario" />

      <div className={panelBase}>
        <div className={panelTitleRow}>
          <h2 className="text-xl font-bold text-text">
            {editingProduct ? "Editar Producto" : "Agregar Productos"}
          </h2>

          <button
            type="button"
            onClick={isFormOpen ? closeForm : openAddForm}
            aria-expanded={isFormOpen}
            aria-controls="product-form"
            aria-label={
              isFormOpen ? "Cerrar formulario de producto" : "Abrir formulario de producto"
            }
            className={togglerClass}
          >
            {isFormOpen ? "×" : "+"}
          </button>
        </div>

        {isFormOpen && (
          <div id="product-form">
            <ProductForm
              key={editingProduct?.id ?? "add"}
              mode={editingProduct ? "edit" : "add"}
              product={editingProduct ?? undefined}
              products={inventory.products}
              onSubmit={editingProduct ? handleUpdate : handleAdd}
              onCancel={closeForm}
            />
          </div>
        )}
      </div>

      <form className="mb-8 flex items-center gap-4" onSubmit={(event) => event.preventDefault()}>
        <div className="max-w-[400px] flex-1">
          <FloatingInput
            id="product-filter"
            label="Buscar"
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            autoComplete="off"
          />
        </div>

        <Button type="submit" className="px-6 py-3">
          Buscar
        </Button>
      </form>

      {visibleProducts.length === 0 ? (
        <p className="w-full py-10 text-center text-sm text-text-muted">
          {inventory.products.length === 0
            ? "No hay productos registrados."
            : "Ningún producto coincide con la búsqueda."}
        </p>
      ) : (
        <div className={productsGrid}>
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onRestock={restockProduct}
              onEdit={startEditing}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </section>
  );
};
