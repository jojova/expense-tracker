import { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AddTransactionPage from "./pages/AddTransactionPage";
import AnalysisPage from "./pages/AnalysisPage";
import UpperNavbar from "./components/UpperNavbar";
import LowerNavbar from "./components/LowerNavbar";
import { Toaster } from "sonner";
import { checkUserAuthState } from "./firebase.utils";
import SignIn from "./components/SignIn";
import EditTransactionPage from "./pages/EditTransactionPage";
import MainLayout from "./components/MainLayout";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(false);

  // Bootstrap dark mode from localStorage or system preference
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = saved === "dark" || (!saved && prefersDark);
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  useEffect(() => {
    checkUserAuthState((authState: boolean) => {
      setIsAuthenticated(authState);
    });
  }, []);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background font-Jost">
      <BrowserRouter>
        {isAuthenticated ? (
          <>
            <UpperNavbar isDark={isDark} onToggleDark={toggleDark} />
            <div className="flex-1 overflow-hidden">
              <Routes>
                <Route path="/" element={<MainLayout />}>
                  <Route
                    path="add-transaction"
                    element={<AddTransactionPage />}
                  />
                  <Route
                    path="edit-transaction"
                    element={<EditTransactionPage />}
                  />
                </Route>
                <Route path="/analysis" element={<AnalysisPage />} />
              </Routes>
            </div>
            <LowerNavbar />
          </>
        ) : (
          <Routes>
            <Route path="/" element={<SignIn />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        )}
        <Toaster
          position="top-center"
          theme={isDark ? "dark" : "light"}
          toastOptions={{
            style: {
              fontFamily: "var(--font-Jost)",
              background: "var(--color-surface)",
              color: "var(--color-foreground)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              fontSize: "14px",
            },
          }}
          richColors
          closeButton
        />
      </BrowserRouter>
    </div>
  );
}

export default App;
