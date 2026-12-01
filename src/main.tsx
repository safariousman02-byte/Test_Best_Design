import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/global.css";
import Hero from "./components/Hero";
// import Cursor from "./components/Cursor"; // Uncomment when you build Cursor.tsx

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Hero />
    {/* <Cursor /> */}
  </StrictMode>,
);
