import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { cartStore, type CartLine } from "@shop/event-bus";
import { Cart } from "./Cart";
import { Checkout } from "./Checkout";

// Mounted by the shell app at "/cart/*". Owns all cart + checkout state —
// no other micro app is allowed to reach into this state directly; they
// only interact with it through mfe:cart:* events.
export function CartApp() {
  const [items, setItems] = useState<CartLine[]>(() => cartStore.getItems());

  useEffect(() => {
    const unsubscribe = cartStore.subscribe(setItems);
    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <Routes>
      <Route index element={<Cart items={items} onRemove={(id) => window.dispatchEvent(new CustomEvent("mfe:cart:remove", { detail: { productId: id } }))} />} />
      <Route path="checkout" element={<Checkout items={items} onOrderComplete={() => cartStore.clear()} />} />
    </Routes>
  );
}

export default CartApp;
