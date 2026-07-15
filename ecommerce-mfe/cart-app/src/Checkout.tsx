import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { bus } from "@shop/event-bus";
import { CartLine, PricingResult, calculatePricing } from "./api";
import styles from "./Cart.module.scss";

interface CheckoutProps {
  items: CartLine[];
  onOrderComplete: () => void;
}

export function Checkout({ items, onOrderComplete }: CheckoutProps) {
  const [pricing, setPricing] = useState<PricingResult | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (items.length === 0) return;
    calculatePricing(items, promoCode || undefined).then(setPricing).catch(console.error);
  }, [items, promoCode]);

  const placeOrder = async () => {
    setPlacing(true);
    try {
      // In a full build this hits an /api/orders endpoint on product-service
      // (or a dedicated order-service). Simulated here for brevity.
      const orderId = `order_${Date.now()}`;
      bus.emit("mfe:order:created", { orderId, total: pricing?.total ?? 0 });
      onOrderComplete();
      navigate("/", { state: { orderId } });
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) return <div className={styles.empty}>Nothing to check out.</div>;

  return (
    <div className={styles.cart}>
      <h2>Checkout</h2>
      <input
        className={styles.promoInput}
        placeholder="Promo code"
        value={promoCode}
        onChange={(e) => setPromoCode(e.target.value)}
      />
      {pricing ? (
        <div className={styles.summary}>
          <div>Subtotal: ${pricing.subtotal.toFixed(2)}</div>
          <div>Discount: -${pricing.discount.toFixed(2)}</div>
          <div>Tax: ${pricing.tax.toFixed(2)}</div>
          <div className={styles.total}>Total: ${pricing.total.toFixed(2)}</div>
        </div>
      ) : (
        <div>Calculating price…</div>
      )}
      <button className={styles.checkoutButton} disabled={placing || !pricing} onClick={placeOrder}>
        {placing ? "Placing order…" : "Place Order"}
      </button>
    </div>
  );
}
