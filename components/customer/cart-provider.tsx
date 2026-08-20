"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartModifier = { id: string; name: string; price: number };
export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  modifiers: CartModifier[];
  notes: string;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      const stored = window.localStorage.getItem("nusa-table-cart");
      if (stored) {
        try { setItems(JSON.parse(stored) as CartItem[]); } catch { window.localStorage.removeItem("nusa-table-cart"); }
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("nusa-table-cart", JSON.stringify(items));
  }, [hydrated, items]);

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + (item.price + item.modifiers.reduce((modifierSum, modifier) => modifierSum + modifier.price, 0)) * item.quantity, 0),
    addItem: (item: Omit<CartItem, "key">) => setItems((current) => [...current, { ...item, key: `${item.productId}-${item.modifiers.map((modifier) => modifier.id).sort().join("-")}-${Date.now()}` }]),
    updateQuantity: (key: string, quantity: number) => setItems((current) => current.map((item) => item.key === key ? { ...item, quantity: Math.max(1, Math.min(20, quantity)) } : item)),
    removeItem: (key: string) => setItems((current) => current.filter((item) => item.key !== key)),
    clearCart: () => setItems([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
