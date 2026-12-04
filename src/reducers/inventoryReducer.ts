import type { InventoryState, Order, OrderId, Product, ProductId } from "@models";
import { normalizeText } from "@utils/search";

export type ProductUpdateInput = Pick<Product, "name" | "category" | "price">;

export type InventoryAction =
  | { type: "product/add"; product: Product }
  | { type: "product/restock"; productId: ProductId; quantity: number }
  | { type: "product/update"; productId: ProductId; input: ProductUpdateInput }
  | { type: "product/remove"; productId: ProductId }
  | { type: "order/add"; order: Order }
  | { type: "order/remove"; orderId: OrderId }
  | { type: "inventory/replace"; state: InventoryState };

const hasName = (products: Product[], name: string, ignoredId?: ProductId): boolean => {
  const normalizedName = normalizeText(name);

  if (normalizedName === "") return false;

  return products.some(
    (product) => product.id !== ignoredId && normalizeText(product.name) === normalizedName,
  );
};

export const inventoryReducer = (
  state: InventoryState,
  action: InventoryAction,
): InventoryState => {
  switch (action.type) {
    case "product/add": {
      if (hasName(state.products, action.product.name)) return state;

      return { ...state, products: [...state.products, action.product] };
    }

    case "product/restock": {
      if (!Number.isInteger(action.quantity) || action.quantity <= 0) return state;

      const product = state.products.find((candidate) => candidate.id === action.productId);

      if (!product) return state;

      return {
        ...state,
        products: state.products.map((candidate) =>
          candidate.id === product.id
            ? { ...candidate, stock: candidate.stock + action.quantity }
            : candidate,
        ),
      };
    }

    case "product/update": {
      const product = state.products.find((candidate) => candidate.id === action.productId);

      if (!product) return state;
      if (normalizeText(action.input.name) === "") return state;
      if (hasName(state.products, action.input.name, product.id)) return state;
      if (!Number.isFinite(action.input.price) || action.input.price < 0) return state;

      return {
        ...state,
        products: state.products.map((candidate) =>
          candidate.id === product.id
            ? {
                ...candidate,
                name: action.input.name,
                category: action.input.category,
                price: action.input.price,
              }
            : candidate,
        ),
      };
    }

    case "product/remove": {
      const exists = state.products.some((product) => product.id === action.productId);

      if (!exists) return state;

      return {
        ...state,
        products: state.products.filter((product) => product.id !== action.productId),
      };
    }

    case "order/add": {
      if (!Number.isInteger(action.order.quantity) || action.order.quantity <= 0) return state;
      if (state.orders.some((order) => order.id === action.order.id)) return state;

      const product = state.products.find((candidate) => candidate.id === action.order.productId);

      if (!product || product.stock < action.order.quantity) return state;

      return {
        ...state,
        orders: [...state.orders, action.order],
        products: state.products.map((candidate) =>
          candidate.id === product.id
            ? { ...candidate, stock: candidate.stock - action.order.quantity }
            : candidate,
        ),
      };
    }

    case "order/remove": {
      const order = state.orders.find((candidate) => candidate.id === action.orderId);

      if (!order) return state;

      const product = state.products.find((candidate) => candidate.id === order.productId);

      return {
        ...state,
        orders: state.orders.filter((candidate) => candidate.id !== order.id),
        products: product
          ? state.products.map((candidate) =>
              candidate.id === product.id
                ? { ...candidate, stock: candidate.stock + order.quantity }
                : candidate,
            )
          : state.products,
      };
    }

    case "inventory/replace":
      return action.state;

    default: {
      const exhaustive: never = action;

      return exhaustive;
    }
  }
};
