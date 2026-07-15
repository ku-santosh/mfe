import React, { useEffect, useState } from "react";
import { bus, cartStore } from "@shop/event-bus";
import styles from "./Header.module.scss";
import { Link } from "react-router-dom";

interface HeaderProps {
  cartItemCount?: number;
  userName?: string;
}

export function Header({ cartItemCount = 0, userName = "Guest" }: HeaderProps) {
  const [itemCount, setItemCount] = useState(() => cartStore.getItems().reduce((sum, item) => sum + item.quantity, 0));

  useEffect(() => {
    // The header owns no cart state itself — it just reflects whatever
    // the cart micro app broadcasts. This keeps the two fully decoupled.
    const unsubscribe = bus.on("mfe:cart:updated", (payload) => {
      setItemCount(payload.itemCount);
    });
    return unsubscribe;
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.logo}>ShopMFE</div>
      <nav className={styles.nav}>
        <Link to="/">Home</Link>&nbsp;&nbsp;|&nbsp;&nbsp;
        <Link to="/products">Products</Link>
      </nav>
      <div className={styles.right}>
        <span className={styles.user}>Hi, {userName}</span>
        <Link to="/cart" className={styles.cartLink}>
          🛒 Cart ({itemCount})
        </Link>
      </div>
    </header>
  );
}

export default Header;
