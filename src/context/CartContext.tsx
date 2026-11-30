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
  clearActiveCartOnLogout: () => void;
  cartCount: number;
  cartTotal: number;
};

export const CART_STORAGE_KEY = 'punyam_cart';
export const CART_OWNER_KEY = 'punyam_cart_owner';

export function getCartStorageKey(owner: string): string {
  if (owner && owner !== 'guest') {
    return `${CART_STORAGE_KEY}_${owner}`;
  }
  return CART_STORAGE_KEY;
}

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

export function clearCartStorage(owner?: string): void {
  if (typeof window === 'undefined') return;
  const keysToRemove = new Set<string>([CART_STORAGE_KEY, CART_OWNER_KEY]);
  if (owner && owner !== 'guest') {
    keysToRemove.add(getCartStorageKey(owner));
  }
  for (const key of keysToRemove) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
    try {
      sessionStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}

export function clearGuestCartStorage(): void {
  clearCartStorage('guest');
}

export function readCartItemsForOwner(owner: string): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const key = getCartStorageKey(owner);
    const saved = localStorage.getItem(key);
    if (!saved) return [];
    return normalizeCartItems(JSON.parse(saved));
  } catch {
    return [];
  }
}

function persistCartItems(items: CartItem[], owner: string): void {
  if (typeof window === 'undefined') return;
  const key = getCartStorageKey(owner);
  if (items.length === 0) {
    try {
      localStorage.removeItem(key);
      if (owner === 'guest') {
        localStorage.removeItem(CART_OWNER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(items));
    localStorage.setItem(CART_OWNER_KEY, owner);
  } catch {
    // Ignore storage quota/access errors
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const ownerRef = useRef<string>('guest');
  const hydratedRef = useRef<boolean>(false);

  // Hydrate safely from the active user's own cart key on mount
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      const currentOwner = getCurrentAuthOwner();
      ownerRef.current = currentOwner;

      try {
        // Never leak another user's legacy shared cart into a logged-in or logged-out session
        const storedOwner = localStorage.getItem(CART_OWNER_KEY) || '';
        if (currentOwner === 'guest' && storedOwner && storedOwner !== 'guest') {
          clearGuestCartStorage();
        }

        const loaded = readCartItemsForOwner(currentOwner);
        setItems(loaded);
        if (loaded.length > 0) {
          persistCartItems(loaded, currentOwner);
        }
      } catch {
        setItems([]);
      } finally {
        hydratedRef.current = true;
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Switch active cart immediately on login, logout, or account switch:
  // - On logout -> active cart becomes empty (user's own saved cart stays stored for when THEY log back in)
  // - On login as same user -> restores THAT user's saved cart
  // - On login as another user -> loads THAT user's cart (empty if none), never previous user's cart
  useEffect(() => {
    const syncAuthCart = () => {
      if (!hydratedRef.current) return;
      const nextOwner = getCurrentAuthOwner();
      const prevOwner = ownerRef.current;

      if (nextOwner === prevOwner) return;

      ownerRef.current = nextOwner;

      if (nextOwner === 'guest') {
        clearGuestCartStorage();
        setItems([]);
        return;
      }

      const nextUserItems = readCartItemsForOwner(nextOwner);
      setItems(nextUserItems);
    };

    const handleStorage = (e: StorageEvent) => {
      const currentOwner = getCurrentAuthOwner();
      const activeKey = getCartStorageKey(currentOwner);
      if (e.key === activeKey) {
        setItems(readCartItemsForOwner(currentOwner));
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
    // Permanently clear the active user's cart (e.g., after checkout completion)
    const currentOwner = getCurrentAuthOwner();
    clearCartStorage(currentOwner);
    ownerRef.current = currentOwner;
    hydratedRef.current = true;
    setItems([]);
  }, []);

  const clearActiveCartOnLogout = useCallback(() => {
    // Clear active in-memory & guest/shared cart synchronously on logout while preserving
    // the logged-out user's own per-user cart so it restores when THEY log back in.
    clearGuestCartStorage();
    ownerRef.current = 'guest';
    hydratedRef.current = true;
    setItems([]);
  }, []);

  const { cartCount, subtotal: cartTotal } = calculateCartTotals(items);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        clearActiveCartOnLogout,
        cartCount,
        cartTotal,
      }}
    >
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
