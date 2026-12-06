import "@fontsource-variable/schibsted-grotesk";
import "@fontsource/redaction/700.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { BoardsProvider } from "./boards";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BoardsProvider>
      <App />
    </BoardsProvider>
  </StrictMode>,
);
