export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  priceCents: number;
  imageUrl: string;
  image: string;
  stock: number;
}

// In production this is injected per-environment (e.g. via an env.js file
// served alongside the micro app, or via runtime config) rather than baked
// into the bundle at build time.
const PRODUCT_SERVICE_URL =
  (window as any).__ENV__?.PRODUCT_SERVICE_URL || "http://localhost:8080/api/products";
const PRODUCT_SERVICE_URL_New =
  (window as any).__ENV__?.PRODUCT_SERVICE_URL || "https://kolzsticks.github.io/Free-Ecommerce-Products-Api/main/products.json"

const PRODUCT_SERVICE_URL_Two =
  (window as any).__ENV__?.PRODUCT_SERVICE_URL || "https://fakestoreapi.com/products"

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(PRODUCT_SERVICE_URL);
  if (!res.ok) throw new Error(`Failed to load products: ${res.status}`);
  return res.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`${PRODUCT_SERVICE_URL}/${id}`);
  if (!res.ok) throw new Error(`Failed to load product ${id}: ${res.status}`);
  return res.json();
}
