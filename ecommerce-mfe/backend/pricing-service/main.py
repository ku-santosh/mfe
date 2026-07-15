"""
pricing-service — calculates cart totals (subtotal, discount, tax) for the
cart micro app. Kept as a separate service so pricing/promo rules can
change and deploy independently of both the frontend and product-service.
"""
import uvicorn
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="pricing-service", version="1.0.0")

# In production, restrict this to the shell app's actual origin(s) via
# an environment variable rather than "*".
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TAX_RATE = 0.08

PROMO_CODES = {
    "SAVE10": 0.10,
    "SAVE20": 0.20,
}


class CartLineItem(BaseModel):
    product_id: str
    price: float = Field(gt=0)
    quantity: int = Field(gt=0)


class PricingRequest(BaseModel):
    items: List[CartLineItem]
    promo_code: Optional[str] = None


class PricingResponse(BaseModel):
    subtotal: float
    discount: float
    tax: float
    total: float


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/pricing/calculate", response_model=PricingResponse)
def calculate_pricing(request: PricingRequest) -> PricingResponse:
    if not request.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    subtotal = sum(item.price * item.quantity for item in request.items)

    discount_rate = 0.0
    if request.promo_code:
        code = request.promo_code.strip().upper()
        discount_rate = PROMO_CODES.get(code, 0.0)

    discount = round(subtotal * discount_rate, 2)
    taxable_amount = subtotal - discount
    tax = round(taxable_amount * TAX_RATE, 2)
    total = round(taxable_amount + tax, 2)

    return PricingResponse(
        subtotal=round(subtotal, 2),
        discount=discount,
        tax=tax,
        total=total,
    )


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
