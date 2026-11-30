"use client";
import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
};

export const CART_STORAGE_KEY = 'punyam_cart';
export const CART_OWNER_KEY = 'punyam_cart_owner';

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function parseCartPrice(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? roundCurrency(value) : 0;
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]+/g, '');
    if (!cleaned) return 0;
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? roundCurrency(parsed) : 0;
  }
  return 0;
}

export function normalizeQuantity(value: unknown): number {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

export function normalizeCartItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const id = record.id !== undefined && record.id !== null ? String(record.id).trim() : '';
  if (!id) return null;

  return {
    id,
    name: typeof record.name === 'string' ? record.name : String(record.name ?? ''),
    price: parseCartPrice(record.price),
    image: typeof record.image === 'string' ? record.image : '',
    quantity: normalizeQuantity(record.quantity),
  };
}

export function normalizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, CartItem>();

  for (const entry of raw) {
    const normalized = normalizeCartItem(entry);
    if (!normalized) continue;
    const existing = merged.get(normalized.id);
    if (existing) {
      merged.set(normalized.id, {
        ...existing,
        price: normalized.price > 0 ? normalized.price : existing.price,
        quantity: existing.quantity + normalized.quantity,
      });
    } else {
      merged.set(normalized.id, normalized);
    }
  }

  return Array.from(merged.values());
}

export function calculateCartTotals(
  items: CartItem[],
  gstRate = 0.18,
  shippingCharge = 40
): {
  cartCount: number;
  subtotal: number;
  gst: number;
  shipping: number;
  grandTotal: number;
} {
  let cartCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const qty = normalizeQuantity(item.quantity);
    const unitPrice = parseCartPrice(item.price);
    cartCount += qty;
    subtotal += unitPrice * qty;
  }

  const roundedSubtotal = roundCurrency(subtotal);
  const gst = roundCurrency(roundedSubtotal * gstRate);
  const shipping = items.length > 0 ? shippingCharge : 0;
  const grandTotal = roundCurrency(roundedSubtotal + gst + shipping);

  return {
    cartCount,
    subtotal: roundedSubtotal,
    gst,
    shipping,
    grandTotal,
  };
}

function getCurrentAuthOwner(): string {
  if (typeof window === 'undefined') return 'guest';
  try {
    const userId = localStorage.getItem('user_id');
    if (userId && userId !== 'undefined' && userId !== 'null') {
      return `user:${userId}`;
    }
    const token = localStorage.getItem('token');
    if (token && token !== 'undefined' && token !== 'null') {
      return `token:${token.slice(-16)}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'guest';
}

export function clearCartStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(CART_OWNER_KEY);
  } catch {
    // Ignore storage errors
  }
  try {
    sessionStorage.removeItem(CART_STORAGE_KEY);
    sessionStorage.removeItem(CART_OWNER_KEY);
  } catch {
    // Ignore storage errors
  }
}

function persistCartItems(items: CartItem[], owner: string): void {
  if (typeof window === 'undefined') return;
  if (items.length === 0) {
    clearCartStorage();
    return;
  }
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    localStorage.setItem(CART_OWNER_KEY, owner);
  } catch {
    // Ignore storage quota/access errors
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const ownerRef = useRef<string>('');
  const hydratedRef = useRef<boolean>(false);

  // Hydrate safely from localStorage on mount without overwriting persisted data
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      const currentOwner = getCurrentAuthOwner();
      ownerRef.current = currentOwner;

      try {
        const storedOwner = localStorage.getItem(CART_OWNER_KEY) || '';
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        // Clear any cart belonging to a different user, logged-out session, or legacy unowned storage on login
        if (saved && storedOwner !== currentOwner) {
          clearCartStorage();
          setItems([]);
          hydratedRef.current = true;
          return;
        }

        if (saved) {
          const parsed = normalizeCartItems(JSON.parse(saved));
          setItems(parsed);
          persistCartItems(parsed, currentOwner);
        }
      } catch {
        clearCartStorage();
        setItems([]);
      } finally {
        hydratedRef.current = true;
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Clear cart immediately if the active user logs out or switches accounts
  useEffect(() => {
    const syncAuthCart = () => {
      if (!hydratedRef.current) return;
      const nextOwner = getCurrentAuthOwner();
      const prevOwner = ownerRef.current;
      let storedOwner = '';
      let hasSavedCart = false;
      try {
        storedOwner = localStorage.getItem(CART_OWNER_KEY) || '';
        hasSavedCart = Boolean(localStorage.getItem(CART_STORAGE_KEY));
      } catch {
        storedOwner = '';
        hasSavedCart = false;
      }

      const loggedOutOrSwitched =
        (Boolean(prevOwner) && nextOwner !== prevOwner) ||
        (hasSavedCart && storedOwner !== nextOwner);

      ownerRef.current = nextOwner;

      if (loggedOutOrSwitched) {
        clearCartStorage();
        setItems([]);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY && !e.newValue) {
        setItems([]);
        return;
      }
      if (e.key === 'token' || e.key === 'user_id' || e.key === CART_OWNER_KEY) {
        syncAuthCart();
      }
    };

    syncAuthCart();
    window.addEventListener('auth-change', syncAuthCart);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('auth-change', syncAuthCart);
      window.removeEventListener('storage', handleStorage);
    };
  }, [pathname]);

  const addToCart = useCallback((rawItem: CartItem) => {
    const normalized = normalizeCartItem(rawItem);
    if (!normalized) return;

    const currentOwner = getCurrentAuthOwner();
    ownerRef.current = currentOwner;
    hydratedRef.current = true;

    setItems((prev) => {
      const existing = prev.find((i) => String(i.id) === normalized.id);
      const next = existing
        ? prev.map((i) =>
            String(i.id) === normalized.id
              ? {
                  ...i,
                  id: normalized.id,
                  name: normalized.name || i.name,
                  image: normalized.image || i.image,
                  price: normalized.price > 0 ? normalized.price : parseCartPrice(i.price),
                  quantity: normalizeQuantity(i.quantity) + normalized.quantity,
                }
              : i
          )
        : [...prev, normalized];
      persistCartItems(next, currentOwner);
      return next;
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    const targetId = String(id).trim();
    const currentOwner = getCurrentAuthOwner();
    ownerRef.current = currentOwner;
    hydratedRef.current = true;

    setItems((prev) => {
      const next = prev.filter((i) => String(i.id) !== targetId);
      persistCartItems(next, currentOwner);
      return next;
    });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    const parsedQty = Math.floor(Number(quantity));
    if (!Number.isFinite(parsedQty) || parsedQty < 1) return;

    const targetId = String(id).trim();
    const currentOwner = getCurrentAuthOwner();
    ownerRef.current = currentOwner;
    hydratedRef.current = true;

    setItems((prev) => {
      const next = prev.map((i) =>
        String(i.id) === targetId
          ? {
              ...i,
              id: targetId,
              price: parseCartPrice(i.price),
              quantity: parsedQty,
            }
          : i
      );
      persistCartItems(next, currentOwner);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    // Clear browser storage synchronously so immediate redirects never preserve old cart data
    clearCartStorage();
    ownerRef.current = 'guest';
    hydratedRef.current = true;
    setItems([]);
  }, []);

  const { cartCount, subtotal: cartTotal } = calculateCartTotals(items);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
