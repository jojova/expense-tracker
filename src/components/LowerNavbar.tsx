import { useState, useEffect } from "react";
import { FaHome, FaChartPie, FaPlusCircle, FaPen } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";

const LowerNavbar = () => {
  const navigate = useNavigate();
  let location = useLocation();
  const [selectedTab, setSelectedTab] = useState(location.pathname);

  useEffect(() => {
    setSelectedTab(location.pathname);
  }, [location.pathname]);

  return (
    <>
      <div className="items-align bg-secondaryColor flex h-fit w-full flex-row justify-evenly rounded-tl-3xl rounded-tr-3xl p-2">
        {/* Home Button */}
        <button
          onClick={() => {
            navigate("/");
            setSelectedTab("/");
          }}
          className={`btn-circle btn-md ${
            selectedTab === "/" ? "bg-accentColor" : ""
          } flex items-center justify-center`}
        >
          <FaHome className="h-[24px] w-[24px] text-white" />
        </button>

        {/* Edit Transaction Button */}
        <button
          className={`btn-circle btn-md bg-accentColor flex items-center justify-center ${selectedTab !== "/edit-transaction" ? "hidden" : ""}`}
        >
          <FaPen className="h-[24px] w-[24px] text-white" />
        </button>

        {/* Add Transaction Button */}
        <button
          onClick={() => {
            navigate("/add-transaction");
            setSelectedTab("/add-transaction");
          }}
          className={`btn-circle btn-md ${
            selectedTab === "/add-transaction" ? "bg-accentColor" : ""
          } flex items-center justify-center`}
        >
          <FaPlusCircle className="h-[24px] w-[24px] text-white" />
        </button>

        {/* Analysis Button */}
        <button
          onClick={() => {
            navigate("/analysis");
            setSelectedTab("/analysis");
          }}
          className={`btn-circle btn-md ${
            selectedTab === "/analysis" ? "bg-accentColor" : ""
          } flex items-center justify-center`}
        >
          <FaChartPie className="h-[24px] w-[24px] text-white" />
        </button>
      </div>
    </>
  );
};

export default LowerNavbar;
