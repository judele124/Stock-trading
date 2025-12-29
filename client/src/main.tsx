import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { UserProvider } from "./contexts/UserContext";
import { StockProvider } from "./contexts/StockContext";
import { WatchlistProvider } from "./contexts/WatchlistContext";
import { NewsProvider } from "./contexts/NewsContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { BrowserRouter } from "react-router-dom";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <UserProvider>
      <StockProvider>
        <NewsProvider>
          <WatchlistProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </WatchlistProvider>
        </NewsProvider>
      </StockProvider>
    </UserProvider>
  </ThemeProvider>
);
