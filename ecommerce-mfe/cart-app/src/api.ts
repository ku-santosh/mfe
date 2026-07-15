export interface CartLine {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface PricingResult {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

const PRICING_SERVICE_URL =
  (window as any).__ENV__?.PRICING_SERVICE_URL || "http://localhost:8000/api/pricing/calculate";

// The cart micro app owns no pricing logic itself — discounts, tax rules,
// and promo codes live in the pricing-service so every client (web, mobile,
// future storefronts) gets consistent numbers.
export async function calculatePricing(items: CartLine[], promoCode?: string): Promise<PricingResult> {
  const res = await fetch(PRICING_SERVICE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((i) => ({ product_id: i.productId, price: i.price, quantity: i.quantity })),
      promo_code: promoCode ?? null,
    }),
  });
  if (!res.ok) throw new Error(`Pricing service error: ${res.status}`);
  return res.json();
}
