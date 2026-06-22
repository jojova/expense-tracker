import { useState, useEffect, useRef } from "react";
import TransactionCard from "./TransactionCard";
import { Transaction } from "../types/transaction";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

interface DayTransactionsCardProps {
  date: string;
  transactions: Transaction[];
  highlightId?: string;
  highlightDate?: string;
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const DayTransactionsCard = ({
  date,
  transactions,
  highlightId,
  highlightDate,
}: DayTransactionsCardProps) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const cardRef = useRef<HTMLDivElement>(null);

  // Scroll this day card into view when it's the target date (add case: no specific ID)
  useEffect(() => {
    if (!highlightDate) return;
    const el = cardRef.current;
    if (!el) return;
    const container = document.getElementById("home-scroll");
    if (!container) return;
    setTimeout(() => {
      const cardTop = el.offsetTop;
      container.scrollTo({ top: cardTop - 12, behavior: "smooth" });
    }, 150);
  }, [highlightDate]);

  const sortedTransactions = [...transactions].sort((a, b) => {
    const timeA = new Date(`1970-01-01T${a.time ?? "00:00:00"}`).getTime();
    const timeB = new Date(`1970-01-01T${b.time ?? "00:00:00"}`).getTime();
    return timeB - timeA;
  });

  const dayExpense = sortedTransactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const dayIncome = sortedTransactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const formatAmount = (n: number) =>
    n % 1 === 0 ? n.toLocaleString("en-IN") : n.toFixed(2);

  return (
    <div ref={cardRef} className="mx-4">
      {/* Date header */}
      <button
        className="flex w-full cursor-pointer items-center justify-between py-2"
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <IoIosArrowUp className="h-3.5 w-3.5 text-muted-fg" />
          ) : (
            <IoIosArrowDown className="h-3.5 w-3.5 text-muted-fg" />
          )}
          <span className="text-sm font-semibold text-foreground">
            {formatDate(date)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {dayIncome > 0 && (
            <span className="text-xs font-semibold text-income">
              +₹{formatAmount(dayIncome)}
            </span>
          )}
          {dayExpense > 0 && (
            <span className="text-xs font-semibold text-expense">
              −₹{formatAmount(dayExpense)}
            </span>
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="mb-4 overflow-hidden rounded-xl border border-border bg-surface">
          {sortedTransactions.map((transaction, index) => {
            const isHighlighted = highlightDate
              ? (highlightId ? transaction.ID === highlightId : index === 0)
              : false;
            return (
              <div key={transaction.ID || index}>
                <TransactionCard {...transaction} highlight={isHighlighted} />
                {index < sortedTransactions.length - 1 && (
                  <div className="mx-4 border-b border-border" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DayTransactionsCard;
