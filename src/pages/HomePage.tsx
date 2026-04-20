import { useState } from "react";
import { Transaction } from "../types/transaction";
import DayTransactionsCard from "../components/DayTransactionsCard";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";
import { useQuery } from "@tanstack/react-query";
import { getAllTransactions } from "../service/transactionServices";
import { useAuth } from "../context/AuthContext";

const HomePage = () => {
  const [latestMonthAndYear] = useAtom(latestMonthAndYearAtom); // Get global state
  const [isAllExpanded, setIsAllExpanded] = useState<boolean>(false);
  const { idToken } = useAuth();

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: () => getAllTransactions(idToken),
    enabled: !!idToken, // Only run the query if idToken is available
  });

  // Group transactions by date
  const groupedTransactions: { [date: string]: Transaction[] } = {};
  transactions.forEach((transaction: Transaction) => {
    if (!transaction.date) return;
    if (!groupedTransactions[transaction.date]) {
      groupedTransactions[transaction.date] = [];
    }
    groupedTransactions[transaction.date].push(transaction);
  });

  // Filter transactions by latest month and year
  const filteredTransactions = latestMonthAndYear
    ? Object.entries(groupedTransactions).filter(([date]) =>
        date.startsWith(latestMonthAndYear),
      )
    : Object.entries(groupedTransactions);

  // Sort dates in descending order
  const sortedDates = filteredTransactions.sort(
    (a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime(),
  );

  return (
    <div className="no-scrollbar bg-primaryColor flex h-full w-full flex-col gap-y-8 overflow-x-hidden overflow-y-auto py-8">
      <div className="mx-auto flex w-[90%] items-center justify-center gap-x-2">
        <button
          onClick={() => setIsAllExpanded(!isAllExpanded)}
          className={`font-Jost rounded-lg px-3 py-1 text-xs font-semibold text-white transition-all ${
            isAllExpanded
              ? "bg-secondaryColor border-accentColor border-2"
              : "bg-accentColor/40 border-accentColor/20 border"
          }`}
        >
          {isAllExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>
      {/* Render DayTransactionsCard for each sorted date */}
      {sortedDates.map(([date, transactions]) => (
        <DayTransactionsCard
          key={date}
          date={date}
          isExpanded={isAllExpanded}
          transactions={transactions}
        />
      ))}
    </div>
  );
};

export default HomePage;
