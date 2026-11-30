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
        name: normalized.name || existing.name,
        image: normalized.image || existing.image,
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

/**
 * Safely decodes the payload of a JWT token (base64url) to extract a stable
 * user identity (user_id / id / sub / email) across logins instead of relying
 * on a rotating token signature.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function isValidStoredValue(val: string | null): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  return trimmed.length > 0 && trimmed !== 'undefined' && trimmed !== 'null';
}

export function getCurrentAuthOwner(): string {
  if (typeof window === 'undefined') return 'guest';
  try {
    const rawUserId = localStorage.getItem('user_id');
    if (isValidStoredValue(rawUserId)) {
      return `user:${rawUserId.trim()}`;
    }

    const rawToken = localStorage.getItem('token');
    if (isValidStoredValue(rawToken)) {
      const payload = decodeJwtPayload(rawToken.trim());
      const jwtUserId = payload?.user_id ?? payload?.id ?? payload?.sub;
      if (jwtUserId !== undefined && jwtUserId !== null && isValidStoredValue(String(jwtUserId))) {
        return `user:${String(jwtUserId).trim()}`;
      }
      const jwtEmail = typeof payload?.email === 'string' ? payload.email.trim().toLowerCase() : '';
      if (jwtEmail) {
        return `email:${jwtEmail}`;
      }
    }

    const rawEmail = localStorage.getItem('user_email');
    if (isValidStoredValue(rawEmail)) {
      return `email:${rawEmail.trim().toLowerCase()}`;
    }

    if (isValidStoredValue(rawToken)) {
      return `token:${rawToken.trim().slice(-16)}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'guest';
}

function getSecondaryEmailOwner(primaryOwner: string): string | null {
  if (typeof window === 'undefined' || primaryOwner === 'guest' || primaryOwner.startsWith('email:')) {
    return null;
  }
  try {
    const rawEmail = localStorage.getItem('user_email');
    if (isValidStoredValue(rawEmail)) {
      return `email:${rawEmail.trim().toLowerCase()}`;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function clearCartStorage(owner?: string): void {
  if (typeof window === 'undefined') return;
  const keysToRemove = new Set<string>([CART_STORAGE_KEY, CART_OWNER_KEY]);
  if (owner && owner !== 'guest') {
    keysToRemove.add(getCartStorageKey(owner));
    const secondary = getSecondaryEmailOwner(owner);
    if (secondary) {
      keysToRemove.add(getCartStorageKey(secondary));
    }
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

/**
 * Loads the cart for a logged-in user and merges any items they added while
 * browsing as a guest before logging in (plus any secondary email-keyed items),
 * then clears the guest key so those items stay tied strictly to this user.
 */
function loadAndMergeUserCart(owner: string): CartItem[] {
  const primaryItems = readCartItemsForOwner(owner);
  const secondaryOwner = getSecondaryEmailOwner(owner);
  const secondaryItems = secondaryOwner ? readCartItemsForOwner(secondaryOwner) : [];

  // Only merge guest cart items that truly belong to an unauthenticated guest session
  // (never absorb a stale shared key from another logged-in account).
  const storedOwner =
    typeof window !== 'undefined' ? (localStorage.getItem(CART_OWNER_KEY) || '').trim() : '';
  const shouldMergeGuest = !storedOwner || storedOwner === 'guest' || storedOwner === owner;
  const guestItems = shouldMergeGuest ? readCartItemsForOwner('guest') : [];

  const merged = normalizeCartItems([...primaryItems, ...secondaryItems, ...guestItems]);

  if (guestItems.length > 0 || secondaryItems.length > 0 || merged.length > 0) {
    persistCartItems(merged, owner);
  }
  if (guestItems.length > 0) {
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
      sessionStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  if (secondaryOwner && secondaryItems.length > 0) {
    try {
      localStorage.removeItem(getCartStorageKey(secondaryOwner));
    } catch {
      // Ignore storage errors
    }
  }

  return merged;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const itemsRef = useRef<CartItem[]>([]);
  const ownerRef = useRef<string>('guest');
  const initializedRef = useRef<boolean>(false);

  const commitItems = useCallback((next: CartItem[]) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  const syncCartWithAuth = useCallback((forceReload = false) => {
    const nextOwner = getCurrentAuthOwner();
    const prevOwner = ownerRef.current;

    if (initializedRef.current && !forceReload && nextOwner === prevOwner) {
      return;
    }

    ownerRef.current = nextOwner;
    initializedRef.current = true;

    try {
      if (nextOwner === 'guest') {
        const storedOwner = (localStorage.getItem(CART_OWNER_KEY) || '').trim();
        // If transitioning from a logged-in user to guest (logout), hide cart and
        // never leak another user's legacy shared cart into the logged-out session.
        if ((prevOwner && prevOwner !== 'guest') || (storedOwner && storedOwner !== 'guest')) {
          clearGuestCartStorage();
          commitItems([]);
          return;
        }
        const guestItems = readCartItemsForOwner('guest');
        commitItems(guestItems);
        return;
      }

      // Logged-in user: load their saved cart AND merge any items added before login.
      const userItems = loadAndMergeUserCart(nextOwner);
      commitItems(userItems);
    } catch {
      commitItems([]);
    }
  }, [commitItems]);

  // Hydrate safely on mount and resync on route change, login/logout, tab focus, or cross-tab storage
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      syncCartWithAuth(!initializedRef.current);
    });

    const handleAuthChange = () => {
      syncCartWithAuth(true);
    };

    const handleStorage = (e: StorageEvent) => {
      const currentOwner = getCurrentAuthOwner();
      const activeKey = getCartStorageKey(currentOwner);
      if (e.key === activeKey || e.key === CART_STORAGE_KEY) {
        syncCartWithAuth(true);
        return;
      }
      if (e.key === 'token' || e.key === 'user_id' || e.key === 'user_email' || e.key === CART_OWNER_KEY) {
        syncCartWithAuth(true);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncCartWithAuth(false);
      }
    };

    window.addEventListener('auth-change', handleAuthChange);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleAuthChange);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleAuthChange);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [pathname, syncCartWithAuth]);

  const addToCart = useCallback((rawItem: CartItem) => {
    const normalized = normalizeCartItem(rawItem);
    if (!normalized) return;

    const currentOwner = getCurrentAuthOwner();
    const baseItems =
      initializedRef.current && ownerRef.current === currentOwner
        ? itemsRef.current
        : currentOwner === 'guest'
          ? readCartItemsForOwner('guest')
          : loadAndMergeUserCart(currentOwner);

    ownerRef.current = currentOwner;
    initializedRef.current = true;

    const existing = baseItems.find((i) => String(i.id) === normalized.id);
    const next = existing
      ? baseItems.map((i) =>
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
      : [...baseItems, normalized];

    persistCartItems(next, currentOwner);
    commitItems(next);
  }, [commitItems]);

  const removeFromCart = useCallback((id: string) => {
    const targetId = String(id).trim();
    const currentOwner = getCurrentAuthOwner();
    const baseItems =
      initializedRef.current && ownerRef.current === currentOwner
        ? itemsRef.current
        : readCartItemsForOwner(currentOwner);

    ownerRef.current = currentOwner;
    initializedRef.current = true;

    const next = baseItems.filter((i) => String(i.id) !== targetId);
    persistCartItems(next, currentOwner);
    commitItems(next);
  }, [commitItems]);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    const parsedQty = Math.floor(Number(quantity));
    if (!Number.isFinite(parsedQty) || parsedQty < 1) return;

    const targetId = String(id).trim();
    const currentOwner = getCurrentAuthOwner();
    const baseItems =
      initializedRef.current && ownerRef.current === currentOwner
        ? itemsRef.current
        : readCartItemsForOwner(currentOwner);

    ownerRef.current = currentOwner;
    initializedRef.current = true;

    const next = baseItems.map((i) =>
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
    commitItems(next);
  }, [commitItems]);

  const clearCart = useCallback(() => {
    // Permanently clear the active user's cart (e.g., after checkout completion)
    const currentOwner = getCurrentAuthOwner();
    clearCartStorage(currentOwner);
    ownerRef.current = currentOwner;
    initializedRef.current = true;
    commitItems([]);
  }, [commitItems]);

  const clearActiveCartOnLogout = useCallback(() => {
    // Save the logged-in user's current cart before hiding it so it is never lost
    // on logout and restores automatically when THIS user logs back in.
    const currentOwner = getCurrentAuthOwner();
    if (currentOwner !== 'guest' && itemsRef.current.length > 0) {
      persistCartItems(itemsRef.current, currentOwner);
    }
    clearGuestCartStorage();
    ownerRef.current = 'guest';
    initializedRef.current = true;
    commitItems([]);
  }, [commitItems]);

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
