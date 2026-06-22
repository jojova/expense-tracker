import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaSignOutAlt } from "react-icons/fa";
import { MdDarkMode, MdLightMode } from "react-icons/md";
import cashLogo from "../assets/cash.png";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";
import { signOutUser } from "../firebase.utils";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getAllTransactions } from "../service/transactionServices";
import { useAuth } from "../context/AuthContext";
import { Transaction } from "../types/transaction";
import MonthYearPicker from "./MonthYearPicker";

interface UpperNavbarProps {
  isDark: boolean;
  onToggleDark: () => void;
}

const UpperNavbar = ({ isDark, onToggleDark }: UpperNavbarProps) => {
  const navigate = useNavigate();
  const { idToken } = useAuth();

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

  const handleMonthChange = (value: string) => {
    setSelectedMonthAndYear(value);
    setLatestMonthAndYear(value);
  };

  const decrementMonthAndYear = () => {
    const [year, month] = selectedMonthAndYear.split("-").map(Number);
    if (month === 1) {
      const v = `${year - 1}-12`;
      setLatestMonthAndYear(v);
      setSelectedMonthAndYear(v);
    } else {
      const m = month - 1;
      const v = `${year}-${m < 10 ? "0" + m : m}`;
      setLatestMonthAndYear(v);
      setSelectedMonthAndYear(v);
    }
  };

  const incrementMonthAndYear = () => {
    const [year, month] = selectedMonthAndYear.split("-").map(Number);
    if (month === 12) {
      const v = `${year + 1}-01`;
      setLatestMonthAndYear(v);
      setSelectedMonthAndYear(v);
    } else {
      const m = month + 1;
      const v = `${year}-${m < 10 ? "0" + m : m}`;
      setLatestMonthAndYear(v);
      setSelectedMonthAndYear(v);
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const currentMonthAndYear = new Date().toLocaleDateString("en-CA", options).slice(0, 7);
  const isCurrentMonth = latestMonthAndYear === currentMonthAndYear;

  const resetToCurrentMonth = () => {
    setSelectedMonthAndYear(currentMonthAndYear);
    setLatestMonthAndYear(currentMonthAndYear);
  };

  const formattedMonth = new Date(
    latestMonthAndYear + "-01",
  ).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="border-b border-border bg-surface px-4 pb-3 pt-3 shadow-sm">
      {/* Row 1: Logo · Month selector · Actions */}
      <div className="flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-opacity hover:opacity-70"
        >
          <img
            src={cashLogo}
            alt="Expense Tracker"
            className="h-8 w-8 object-contain"
          />
        </button>

        {/* Month selector */}
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              decrementMonthAndYear();
            }}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
          >
            <FaChevronLeft className="text-xs" />
          </button>

          <MonthYearPicker value={latestMonthAndYear} onChange={handleMonthChange}>
            <button className="cursor-pointer px-2 text-sm font-semibold text-foreground hover:text-accent transition-colors min-w-36 text-center">
              {formattedMonth}
            </button>
          </MonthYearPicker>

          <button
            onClick={(e) => {
              e.stopPropagation();
              incrementMonthAndYear();
            }}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
          >
            <FaChevronRight className="text-xs" />
          </button>

          {!isCurrentMonth && (
            <button
              onClick={resetToCurrentMonth}
              title="Go to current month"
              className="ml-0.5 flex h-6 cursor-pointer items-center rounded-full bg-accent/10 px-2 text-[10px] font-semibold text-accent transition-colors hover:bg-accent/20"
            >
              Today
            </button>
          )}
        </div>

        {/* Actions: dark mode + logout */}
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleDark}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? (
              <MdLightMode className="text-base" />
            ) : (
              <MdDarkMode className="text-base" />
            )}
          </button>
          <button
            onClick={handleLogout}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
            title="Logout"
          >
            <FaSignOutAlt className="text-sm" />
          </button>
        </div>
      </div>

      {/* Row 2: Income / Expense summary */}
      <div className="mt-2.5 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-income" />
          <span className="text-xs text-muted-fg">Income</span>
          <span className="text-sm font-bold text-income">
            +₹{monthlyIncome.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-expense" />
          <span className="text-xs text-muted-fg">Expenses</span>
          <span className="text-sm font-bold text-expense">
            −₹{monthlyExpense.toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UpperNavbar;
