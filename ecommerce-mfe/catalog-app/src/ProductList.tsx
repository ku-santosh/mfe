import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bus } from "@shop/event-bus";
import { Button } from "@shop/design-system";
import { fetchProducts, Product } from "./api";
import styles from "./ProductList.module.scss";

export function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (product: Product) => {
    // Catalog never talks to the cart app directly — it only broadcasts.
    // The cart micro app decides what to do with the event.
    bus.emit("mfe:cart:add", {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  };

  if (loading) return <div className={styles.state}>Loading products…</div>;
  if (error) return <div className={styles.state}>Could not load products: {error}</div>;

  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <div key={product.id} className={styles.card}>
          <Link to={`/products/${product.id}`}>
            <img src={product.imageUrl} alt={product.name} className={styles.image} />
            <h3 className={styles.title}>{product.name}</h3>
          </Link>
          <p className={styles.price}>${(product.priceCents / 100).toFixed(2)}</p>
          <Button className={styles.button} onClick={() => addToCart(product)}>
            Add to Cart
          </Button>
        </div>
      ))}
    </div>
  );
}
