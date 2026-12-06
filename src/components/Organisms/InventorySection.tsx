import { useState } from "react";
import type { Product, ProductId } from "@models";
import { filterProducts, productCategories, sortProducts, type ProductSort } from "@utils";
import { useInventoryContext, useToast } from "@context";
import { FloatingInput, Select } from "@components/Atoms";
import { ProductCard, ProductForm, ScreenHeader } from "@components/Molecules";

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "name", label: "Nombre (A-Z)" },
  { value: "stock-asc", label: "Menor stock" },
  { value: "stock-desc", label: "Mayor stock" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
];

const isProductSort = (value: string): value is ProductSort =>
  SORT_OPTIONS.some((option) => option.value === value);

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

const toolbar = "flex flex-wrap items-end gap-4";

export const InventorySection = () => {
  const { inventory, addProduct, restockProduct, updateProduct, removeProduct, undoLastDelete } =
    useInventoryContext();
  const { showToast } = useToast();
  const [filter, setFilter] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<ProductSort>("name");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const categories = productCategories(inventory.products);
  const visibleProducts = sortProducts(
    filterProducts(inventory.products, { query: filter, category }),
    sort,
  );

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

      <div className={`${toolbar} mb-8`}>
        <div className="max-w-[400px] flex-1">
          <FloatingInput
            id="product-filter"
            label="Buscar por nombre"
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            autoComplete="off"
          />
        </div>

        <Select
          id="product-category"
          label="Categoría"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">Todas</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        <Select
          id="product-sort"
          label="Ordenar por"
          value={sort}
          onChange={(event) => {
            const next = event.target.value;

            if (isProductSort(next)) setSort(next);
          }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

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
