import { Outlet, useLocation } from "react-router-dom";
import HomePage from "../pages/HomePage";

const MainLayout = () => {
  const location = useLocation();

  const isHomePage = location.pathname === "/";
  const isSidebarVisible = ["/add-transaction", "/edit-transaction"].includes(
    location.pathname,
  );

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {isHomePage && (
        <div className="h-full w-full">
          <HomePage />
        </div>
      )}

      {isSidebarVisible && (
        <div className="h-full w-full">
          <Outlet />
        </div>
      )}
    </div>
  );
};

export default MainLayout;
