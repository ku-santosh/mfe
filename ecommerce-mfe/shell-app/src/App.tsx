import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

// Each remote is lazy-loaded so its bundle is only fetched when the route
// is actually visited. If a micro app fails to load, its own bundle is the
// only thing that breaks — the rest of the shell keeps working.
const Header = lazy(() => import("headerApp/Header"));
const CatalogApp = lazy(() => import("catalogApp/CatalogApp"));
const CartApp = lazy(() => import("cartApp/CartApp"));

function Fallback({ name }: { name: string }) {
  return <div className="mfe-skeleton">{name} loading…</div>;
}

class MicroAppErrorBoundary extends React.Component<
  { name: string; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    console.error(`Micro app "${this.props.name}" crashed:`, error);
  }
  render() {
    if (this.state.hasError) {
      return <div className="mfe-error">{this.props.name} is temporarily unavailable.</div>;
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <BrowserRouter>
      <MicroAppErrorBoundary name="Header">
        <Suspense fallback={<Fallback name="Header" />}>
          <Header />
        </Suspense>
      </MicroAppErrorBoundary>

      <main>
        <Routes>
          <Route
            path="/products/*"
            element={
              <MicroAppErrorBoundary name="Catalog">
                <Suspense fallback={<Fallback name="Products" />}>
                  <CatalogApp />
                </Suspense>
              </MicroAppErrorBoundary>
            }
          />
          <Route
            path="/cart/*"
            element={
              <MicroAppErrorBoundary name="Cart">
                <Suspense fallback={<Fallback name="Cart" />}>
                  <CartApp />
                </Suspense>
              </MicroAppErrorBoundary>
            }
          />
          <Route path="/" element={<Home />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

function Home() {
  return (
    <div style={{ padding: "2rem", fontFamily: "var(--font-family)" }}>
      <h1>Welcome to ShopMFE</h1>
      <p>Browse the <Link to="/products">catalog</Link> or check your <Link to="/cart">cart</Link>.</p>
    </div>
  );
}

export default App;
