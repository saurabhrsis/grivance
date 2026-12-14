import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import { PreferencesProvider } from "./context/PreferencesContext";
import { registerServiceWorker } from "./services/pwa";
import App from "./App";
import "./index.css";

registerServiceWorker();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <PreferencesProvider>
        <App />
      </PreferencesProvider>
    </BrowserRouter>
  </React.StrictMode>
);
