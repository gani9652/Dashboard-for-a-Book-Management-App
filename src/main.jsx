import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ToastContainer } from "react-toastify";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.jsx";
const queryClinet = new QueryClient();
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClinet}>
    <StrictMode>
      <App />
      <ToastContainer />
    </StrictMode>
  </QueryClientProvider>
);
