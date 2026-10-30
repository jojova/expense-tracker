import { useState, useEffect } from "react";
import { FaHome, FaChartPie, FaPlus, FaCheck } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";

const LowerNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedTab, setSelectedTab] = useState(location.pathname);

  useEffect(() => {
    setSelectedTab(location.pathname);
  }, [location.pathname]);

  const isAdd = selectedTab === "/add-transaction";

  return (
    <div className="border-t border-border bg-surface px-6 pb-2 pt-1">
      <div className="flex items-end justify-around">
        {/* Home */}
        <button
          onClick={() => {
            navigate("/");
            setSelectedTab("/");
          }}
          className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl px-5 py-2 transition-colors ${
            selectedTab === "/"
              ? "text-accent"
              : "text-muted-fg hover:text-foreground"
          }`}
        >
          <FaHome className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        {/* Add — circular gradient FAB; submits form when already on add-transaction */}
        <button
          onClick={() => {
            if (isAdd) {
              window.dispatchEvent(new CustomEvent("fab-submit-transaction"));
            } else {
              navigate("/add-transaction");
              setSelectedTab("/add-transaction");
            }
          }}
          className="relative -mt-7 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90"
          style={{
            background: "linear-gradient(145deg, #818cf8 0%, #6366f1 45%, #7c3aed 100%)",
            boxShadow: isAdd
              ? "0 0 0 4px rgba(99,102,241,0.25), 0 6px 20px rgba(99,102,241,0.5)"
              : "0 4px 16px rgba(99,102,241,0.45), 0 2px 6px rgba(0,0,0,0.12)",
          }}
          title={isAdd ? "Submit transaction" : "Add transaction"}
        >
          {isAdd ? (
            <FaCheck className="h-5 w-5 text-white" />
          ) : (
            <FaPlus className="h-5 w-5 text-white" />
          )}
        </button>

        {/* Analysis */}
        <button
          onClick={() => {
            navigate("/analysis");
            setSelectedTab("/analysis");
          }}
          className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl px-5 py-2 transition-colors ${
            selectedTab === "/analysis"
              ? "text-accent"
              : "text-muted-fg hover:text-foreground"
          }`}
        >
          <FaChartPie className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Analysis</span>
        </button>
      </div>
    </div>
  );
};

export default LowerNavbar;
