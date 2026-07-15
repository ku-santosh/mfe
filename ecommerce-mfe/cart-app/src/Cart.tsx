import React from "react";
import { Link } from "react-router-dom";
import { CartLine } from "./api";
import styles from "./Cart.module.scss";

interface CartProps {
  items: CartLine[];
  onRemove: (productId: string) => void;
}

export function Cart({ items, onRemove }: CartProps) {
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (items.length === 0) {
    return <div className={styles.empty}>Your cart is empty.</div>;
  }

  return (
    <div className={styles.cart}>
      <h2>Your Cart</h2>
      {items.map((item) => (
        <div key={item.productId} className={styles.row}>
          <span className={styles.name}>{item.name}</span>
          <span className={styles.qty}>x{item.quantity}</span>
          <span className={styles.price}>${(item.price * item.quantity).toFixed(2)}</span>
          <button className={styles.remove} onClick={() => onRemove(item.productId)}>
            Remove
          </button>
        </div>
      ))}
      <div className={styles.total}>Subtotal: ${total.toFixed(2)}</div>
      <Link to="/cart/checkout" className={styles.checkoutButton}>
        Proceed to Checkout
      </Link>
    </div>
  );
}
