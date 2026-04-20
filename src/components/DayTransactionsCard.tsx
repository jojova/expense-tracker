import { useState } from "react";
import TransactionCard from "./TransactionCard";
import { Transaction } from "../types/transaction";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

interface DayTransactionsCardProps {
  date: string;
  isExpanded: boolean;
  transactions: Transaction[];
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
  isExpanded,
  transactions,
}: DayTransactionsCardProps) => {
  const [localOverride, setLocalOverride] = useState<boolean | null>(null);

  const expanded = localOverride !== null ? localOverride : isExpanded;

  const handleToggle = () => {
    setLocalOverride(!expanded);
  };

  const sortedTransactions = [...transactions].sort((a, b) => {
    const timeA = new Date(`1970-01-01T${a.time}`).getTime();
    const timeB = new Date(`1970-01-01T${b.time}`).getTime();
    return timeB - timeA;
  });

  const dayTotal = sortedTransactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div
      className="bg-tertiaryColor mx-auto flex h-fit w-[90%] flex-col items-center justify-center gap-y-4 rounded-2xl py-4 lg:py-8"
      onClick={handleToggle}
    >
      <h2 className="font-Jost flex w-[90%] cursor-pointer items-center justify-between text-lg font-bold text-white underline">
        {formatDate(date)} • ₹{" "}
        {dayTotal % 1 === 0 ? dayTotal.toFixed(0) : dayTotal.toFixed(2)}
        {expanded ? (
          <IoIosArrowUp className="h-6 w-6 text-white" />
        ) : (
          <IoIosArrowDown className="h-6 w-6 text-white" />
        )}
      </h2>

      {expanded && (
        <>
          {sortedTransactions.map((transaction, index) => (
            <TransactionCard
              key={index}
              entityType={transaction.entityType}
              ID={transaction.ID}
              date={transaction.date}
              time={transaction.time}
              type={transaction.type}
              category={transaction.category}
              mode={transaction.mode}
              amount={transaction.amount}
              description={transaction.description}
            />
          ))}
        </>
      )}
    </div>
  );
};

export default DayTransactionsCard;
