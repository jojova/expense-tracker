import { useState, useRef } from "react";
import { FaArrowCircleLeft, FaArrowCircleRight } from "react-icons/fa";
import logout from "../assets/logout.png";
import logo from "../assets/cash.png";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";
import { signOutUser } from "../firebase.utils";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getAllTransactions } from "../service/transactionServices";
import { useAuth } from "../context/AuthContext";
import { Transaction } from "../types/transaction";

const UpperNavbar = () => {
  const navigate = useNavigate();
  const { idToken } = useAuth();
  const monthInputRef = useRef<HTMLInputElement>(null);

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: () => getAllTransactions(idToken),
    enabled: !!idToken,
  });

  const [latestMonthAndYear, setLatestMonthAndYear] = useAtom(
    latestMonthAndYearAtom,
  );
  const [selectedMonthAndYear, setSelectedMonthAndYear] =
    useState<string>(latestMonthAndYear);

  const filteredTransactions = transactions.filter(
    (t) => t.date && t.date.startsWith(latestMonthAndYear),
  );

  const monthlyIncome = filteredTransactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const monthlyExpense = filteredTransactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const handleMonthChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.value) {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      setSelectedMonthAndYear(currentMonth);
      setLatestMonthAndYear(currentMonth);
      return;
    }
    setSelectedMonthAndYear(event.target.value);
    setLatestMonthAndYear(event.target.value);
  };

  const decrementMonthAndYear = () => {
    const [year, month] = selectedMonthAndYear.split("-").map(Number);
    if (month === 1) {
      const newMonthAndYear = `${year - 1}-12`;
      setLatestMonthAndYear(newMonthAndYear);
      setSelectedMonthAndYear(newMonthAndYear);
    } else {
      const newMonth = month - 1;
      const newMonthAndYear = `${year}-${newMonth < 10 ? "0" + newMonth : newMonth}`;
      setLatestMonthAndYear(newMonthAndYear);
      setSelectedMonthAndYear(newMonthAndYear);
    }
  };

  const incrementMonthAndYear = () => {
    const [year, month] = selectedMonthAndYear.split("-").map(Number);
    if (month === 12) {
      const newMonthAndYear = `${year + 1}-01`;
      setLatestMonthAndYear(newMonthAndYear);
      setSelectedMonthAndYear(newMonthAndYear);
    } else {
      const newMonth = month + 1;
      const newMonthAndYear = `${year}-${newMonth < 10 ? "0" + newMonth : newMonth}`;
      setLatestMonthAndYear(newMonthAndYear);
      setSelectedMonthAndYear(newMonthAndYear);
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const formattedMonth = new Date(
    latestMonthAndYear + "-01",
  ).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="bg-secondaryColor w-full rounded-b-3xl px-4 pt-3 pb-4 shadow-lg">
      {/* Row 1: Logo, Month Selector, Logout */}
      <div className="flex w-full items-center justify-between">
        <div className="cursor-pointer" onClick={() => navigate("/")}>
          <img src={logo} alt="logo" className="pointer-events-none h-8 w-8" />
        </div>

        <div className="flex items-center gap-x-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              decrementMonthAndYear();
            }}
            className="text-2xl text-white"
          >
            <FaArrowCircleLeft />
          </button>

          <div
            className="relative cursor-pointer"
            onClick={() => monthInputRef.current?.showPicker()}
          >
            <input
              ref={monthInputRef}
              type="month"
              value={latestMonthAndYear}
              onChange={handleMonthChange}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span className="bg-accentColor font-Jost block w-40 rounded-lg px-3 py-1 text-center text-base font-semibold text-white">
              {formattedMonth}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              incrementMonthAndYear();
            }}
            className="text-2xl text-white"
          >
            <FaArrowCircleRight />
          </button>
        </div>

        <div className="cursor-pointer" onClick={handleLogout}>
          <img
            src={logout}
            alt="logout"
            className="pointer-events-none h-8 w-8"
          />
        </div>
      </div>

      {/* Row 2: Income | Divider | Expense */}
      <div className="mt-3 flex w-full items-center justify-center">
        <div className="flex flex-1 flex-col items-end pr-4">
          <h2 className="font-Jost text-sm font-semibold text-white opacity-80">
            Income
          </h2>
          <h2 className="font-Jost text-incomeGreen text-base font-bold">
            + ₹ {monthlyIncome.toFixed(2)}
          </h2>
        </div>

        <div className="h-10 w-px bg-white opacity-30" />

        <div className="flex flex-1 flex-col items-start pl-4">
          <h2 className="font-Jost text-sm font-semibold text-white opacity-80">
            Expense
          </h2>
          <h2 className="font-Jost text-expenseRed text-base font-bold">
            - ₹ {monthlyExpense.toFixed(2)}
          </h2>
        </div>
      </div>
    </div>
  );
};

export default UpperNavbar;
