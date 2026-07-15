import React from "react";
import { createRoot } from "react-dom/client";
import { Header } from "./Header";
import { BrowserRouter } from "react-router-dom";

// Standalone mount — lets the header team develop and test in isolation
// without needing the shell app or the other micro apps running.
const container = document.getElementById("root");
if (container) {
  createRoot(container).render(
    <BrowserRouter>
    <Header cartItemCount={2} userName="Guest" />
  </BrowserRouter>
  
);
}
