import React from "react";
import { Routes, Route } from "react-router-dom";
import { ProductList } from "./ProductList";
import { ProductDetail } from "./ProductDetail";

// The shell app mounts this micro app under "/products/*" and hands off
// all further routing decisions to us. We only know about our own domain.
export function CatalogApp() {
  return (
    <Routes>
      <Route index element={<ProductList />} />
      <Route path=":id" element={<ProductDetail />} />
    </Routes>
  );
}

export default CatalogApp;
