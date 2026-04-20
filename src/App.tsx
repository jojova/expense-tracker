import { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AddTransactionPage from "./pages/AddTransactionPage";
import AnalysisPage from "./pages/AnalysisPage";
import UpperNavbar from "./components/UpperNavbar";
import LowerNavbar from "./components/LowerNavbar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { checkUserAuthState } from "./firebase.utils";
import SignIn from "./components/SignIn";
import EditTransactionPage from "./pages/EditTransactionPage";
import MainLayout from "./components/MainLayout";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    checkUserAuthState((authState: boolean) => {
      setIsAuthenticated(authState);
    });
  }, []);

  return (
    <div className="bg-primaryColor flex h-screen w-screen flex-col overflow-hidden">
      <BrowserRouter>
        {isAuthenticated ? (
          <>
            <UpperNavbar />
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
        <ToastContainer position="bottom-left" />
      </BrowserRouter>
    </div>
  );
}

export default App;
