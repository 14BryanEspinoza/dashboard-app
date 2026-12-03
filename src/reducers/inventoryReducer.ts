import type { InventoryState, Order, OrderId, Product, ProductId } from "@models";
import { normalizeText } from "@utils/search";

export type InventoryAction =
  | { type: "product/add"; product: Product }
  | { type: "product/remove"; productId: ProductId }
  | { type: "order/add"; order: Order }
  | { type: "order/remove"; orderId: OrderId }
  | { type: "inventory/replace"; state: InventoryState };

export const inventoryReducer = (
  state: InventoryState,
  action: InventoryAction,
): InventoryState => {
  switch (action.type) {
    case "product/add": {
      const normalizedName = normalizeText(action.product.name);
      const existing = state.products.find(
        (product) => normalizeText(product.name) === normalizedName,
      );

      if (!existing) {
        return { ...state, products: [...state.products, action.product] };
      }

      return {
        ...state,
        products: state.products.map((product) =>
          product.id === existing.id
            ? {
                ...product,
                category: action.product.category,
                stock: product.stock + action.product.stock,
                price: action.product.price,
              }
            : product,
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
      const exists = state.orders.some((order) => order.id === action.orderId);

      if (!exists) return state;

      return {
        ...state,
        orders: state.orders.filter((order) => order.id !== action.orderId),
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
