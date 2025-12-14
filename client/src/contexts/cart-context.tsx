import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Sweet } from "@shared/schema";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  category: string;
};

const STORAGE_KEY = "sweetShopCart";

function readCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

type CartContextType = {
  items: CartItem[];
  addSweet: (sweet: Sweet) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  totalItems: number;
  subtotal: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readCart());

  // Update localStorage when items change
  useEffect(() => {
    writeCart(items);
  }, [items]);

  const addSweet = (sweet: Sweet) => {
    const price = typeof sweet.price === 'string' ? parseFloat(sweet.price) : Number(sweet.price);

    setItems((prev) => {
      const existing = prev.find((i) => i.id === sweet.id);
      if (existing) {
        return prev.map((i) =>
          i.id === sweet.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: sweet.id,
          name: sweet.name,
          price,
          quantity: 1,
          imageUrl: sweet.imageUrl,
          category: sweet.category,
        },
      ];
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.id !== id);
      return prev.map((i) => (i.id === id ? { ...i, quantity } : i));
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clear = () => setItems([]);

  const { totalItems, subtotal } = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { totalItems, subtotal };
  }, [items]);

  const value = {
    items,
    addSweet,
    updateQuantity,
    removeItem,
    clear,
    totalItems,
    subtotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
