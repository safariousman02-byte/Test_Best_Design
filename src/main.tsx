import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css"; // Add this
import "./styles/global.css";
import Hero from "./components/Hero";
import Login from "./login";
import "./login.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Hero />
  </StrictMode>,
);
