
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      appliedCoupon: null,

      setItems: (items) =>
        set({
          items,
          ...(items.length === 0 ? { appliedCoupon: null } : {}),
        }),

      setAppliedCoupon: (coupon) =>
        set({ appliedCoupon: coupon }),

      clearAppliedCoupon: () =>
        set({ appliedCoupon: null }),

      addToCart: (product) =>
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.id === product.id
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? {
                      ...item,
                      quantity: item.quantity + 1,
                    }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              { ...product, quantity: 1 },
            ],
          };
        }),

      removeFromCart: (productId) =>
        set((state) => {
          const items = state.items.filter(
            (item) => item.id !== productId
          );

          return {
            items,
            ...(items.length === 0
              ? { appliedCoupon: null }
              : {}),
          };
        }),

      increaseQuantity: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item
          ),
        })),

      decreaseQuantity: (productId) =>
        set((state) => {
          const items = state.items
            .map((item) =>
              item.id === productId
                ? {
                    ...item,
                    quantity: item.quantity - 1,
                  }
                : item
            )
            .filter((item) => item.quantity > 0);

          return {
            items,
            ...(items.length === 0
              ? { appliedCoupon: null }
              : {}),
          };
        }),

      clearCart: () =>
        set({
          items: [],
          appliedCoupon: null,
        }),
    }),
    {
      name: "shopping-cart",
    }
  )
);
