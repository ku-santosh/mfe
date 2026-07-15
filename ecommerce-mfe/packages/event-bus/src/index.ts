/**
 * @shop/event-bus
 *
 * A minimal, dependency-free pub/sub bus built on the browser's native
 * CustomEvent API. Because it lives on `window`, events emitted from one
 * micro app's bundle are visible to every other micro app's bundle on the
 * same page — no shared instance or singleton wiring required.
 *
 * Naming convention for event names: `mfe:{domain}:{action}`
 *   e.g. "mfe:cart:add", "mfe:order:created", "mfe:auth:logout"
 */

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface ShopEventMap {
  "mfe:cart:add": CartLine;
  "mfe:cart:remove": { productId: string };
  "mfe:cart:clear": Record<string, never>;
  "mfe:cart:updated": { itemCount: number; total: number };
  "mfe:order:created": { orderId: string; total: number };
  "mfe:auth:login": { userId: string; name: string };
  "mfe:auth:logout": Record<string, never>;
}

export type ShopEventName = keyof ShopEventMap;

type Handler<K extends ShopEventName> = (payload: ShopEventMap[K]) => void;

function emit<K extends ShopEventName>(event: K, payload: ShopEventMap[K]): void {
  window.dispatchEvent(new CustomEvent(event, { detail: payload }));
}

function on<K extends ShopEventName>(event: K, handler: Handler<K>): () => void {
  const wrapper = (e: Event) => handler((e as CustomEvent<ShopEventMap[K]>).detail);
  window.addEventListener(event, wrapper);
  return () => window.removeEventListener(event, wrapper);
}

export const bus = { emit, on };

interface CartStoreState {
  items: CartLine[];
  listeners: Set<(items: CartLine[]) => void>;
  initialized: boolean;
}

declare global {
  interface Window {
    __shopCartStore?: CartStoreState;
  }
}

function getCartStoreState(): CartStoreState {
  if (!window.__shopCartStore) {
    window.__shopCartStore = { items: [], listeners: new Set(), initialized: false };
  }
  return window.__shopCartStore;
}

function emitCartUpdated(items: CartLine[]): void {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  window.dispatchEvent(new CustomEvent("mfe:cart:updated", { detail: { itemCount, total } }));
}

function applyCartAdd(payload: CartLine): void {
  const state = getCartStoreState();
  const existing = state.items.find((item) => item.productId === payload.productId);
  state.items = existing
    ? state.items.map((item) => (item.productId === payload.productId ? { ...item, quantity: item.quantity + payload.quantity } : item))
    : [...state.items, { ...payload }];
  state.listeners.forEach((listener) => listener(state.items));
  emitCartUpdated(state.items);
}

function applyCartRemove(payload: { productId: string }): void {
  const state = getCartStoreState();
  state.items = state.items.filter((item) => item.productId !== payload.productId);
  state.listeners.forEach((listener) => listener(state.items));
  emitCartUpdated(state.items);
}

function applyCartClear(): void {
  const state = getCartStoreState();
  state.items = [];
  state.listeners.forEach((listener) => listener(state.items));
  emitCartUpdated(state.items);
}

function initCartStore(): void {
  const state = getCartStoreState();
  if (state.initialized) return;

  state.initialized = true;
  window.addEventListener("mfe:cart:add", ((event: Event) => {
    const payload = (event as CustomEvent<CartLine>).detail;
    applyCartAdd(payload);
  }) as EventListener);

  window.addEventListener("mfe:cart:remove", ((event: Event) => {
    const payload = (event as CustomEvent<{ productId: string }>).detail;
    applyCartRemove(payload);
  }) as EventListener);

  window.addEventListener("mfe:cart:clear", (() => {
    applyCartClear();
  }) as EventListener);
}

initCartStore();

export const cartStore = {
  getItems: () => getCartStoreState().items.slice(),
  subscribe: (listener: (items: CartLine[]) => void) => {
    const state = getCartStoreState();
    state.listeners.add(listener);
    return () => {
      state.listeners.delete(listener);
    };
  },
  clear: () => {
    window.dispatchEvent(new CustomEvent("mfe:cart:clear", { detail: {} }));
  },
};
