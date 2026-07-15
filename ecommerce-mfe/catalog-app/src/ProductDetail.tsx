import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { bus } from "@shop/event-bus";
import { fetchProduct, Product } from "./api";
import styles from "./ProductList.module.scss";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (id) fetchProduct(id).then(setProduct).catch(console.error);
  }, [id]);

  if (!product) return <div className={styles.state}>Loading…</div>;

  return (
    <div className={styles.detail}>
      <img src={product.imageUrl} alt={product.name} className={styles.detailImage} />
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p className={styles.price}>${product.price.toFixed(2)}</p>
      <button
        className={styles.button}
        onClick={() =>
          bus.emit("mfe:cart:add", {
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
          })
        }
      >
        Add to Cart
      </button>
    </div>
  );
}
