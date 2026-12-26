import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/app.css";
import "./styles/site.css";
import "./styles/cv.css";
import App from "./App";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// The build writes the public pages as complete HTML, and React takes them over as they are.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
