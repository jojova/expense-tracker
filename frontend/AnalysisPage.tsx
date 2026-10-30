import { useState } from "react";
import { Transaction } from "../types/transaction";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";
import LineGraph from "../components/LineGraph";
import { useQuery } from "@tanstack/react-query";
import { getAllTransactions } from "../service/transactionServices";
import { useAuth } from "../context/AuthContext";

const imageModules = import.meta.glob("../assets/*.png", {
  eager: true,
  import: "default",
});

const getImage = (category: string): string => {
  const key = `../assets/${category.toLowerCase().replace(/\s+/g, "-")}.png`;
  return (imageModules[key] as string) ?? "";
};

const colorPalette = [
  "#6366f1", // indigo
  "#f59e0b", // amber
  "#10b981", // emerald
  "#ef4444", // red
  "#8b5cf6", // violet
  "#0ea5e9", // sky
  "#f97316", // orange
];

const expenseCategories = [
  "Food",
  "Shopping",
  "Petrol",
  "Travel",
  "Phone",
  "Rent",
  "Miscellaneous",
];

const AnalysisPage = () => {
  const { idToken } = useAuth();
  const [latestMonthAndYear] = useAtom(latestMonthAndYearAtom);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Food",
  ]);

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: () => getAllTransactions(idToken),
    enabled: !!idToken,
  });

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const getCategoryTotal = (category: string) =>
    transactions
      .filter(
        (t) =>
          t.date &&
          t.date.startsWith(latestMonthAndYear) &&
          t.category === category,
      )
      .reduce((sum, t) => sum + Number(t.amount), 0);

  const sortedCategories = [...expenseCategories].sort(
    (a, b) => getCategoryTotal(b) - getCategoryTotal(a),
  );

  const totalExpense = sortedCategories.reduce(
    (sum, cat) => sum + getCategoryTotal(cat),
    0,
  );

  return (
    <div className="no-scrollbar h-full w-full overflow-y-auto bg-background">
      {/* Spending Breakdown */}
      <div className="p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Spending Breakdown
          </h2>
          {totalExpense > 0 && (
            <span className="text-xs text-muted-fg">
              Total: ₹{totalExpense.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          {sortedCategories.map((category, index) => {
            const total = getCategoryTotal(category);
            const percentage =
              totalExpense > 0 ? (total / totalExpense) * 100 : 0;
            const color = colorPalette[index % colorPalette.length];
            const isSelected = selectedCategories.includes(category);

            return (
              <div key={category}>
                <button
                  onClick={() => toggleCategory(category)}
                  className={`w-full px-4 py-3 text-left transition-colors ${
                    isSelected ? "bg-accent-muted" : "hover:bg-muted"
                  }`}
                >
                  <div className="mb-2 flex items-center gap-3">
                    <img
                      src={getImage(category)}
                      alt=""
                      className="h-5 w-5 object-contain"
                    />
                    <span className="flex-1 text-sm font-medium text-foreground">
                      {category}
                    </span>
                    <span className="text-sm font-bold text-expense">
                      {total > 0
                        ? `₹${total.toLocaleString("en-IN")}`
                        : "—"}
                    </span>
                    <div
                      className="h-2 w-2 rounded-full transition-colors"
                      style={{
                        backgroundColor: isSelected ? color : "#e4e4e7",
                      }}
                    />
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </button>
                {index < sortedCategories.length - 1 && (
                  <div className="border-b border-border" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Trend Chart */}
      <div className="px-4 pb-6">
        <div className="mb-3 flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-foreground">Daily Trend</h2>
          {selectedCategories.length > 0 && (
            <span className="text-xs text-muted-fg">
              · {selectedCategories.join(", ")}
            </span>
          )}
        </div>

        {selectedCategories.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-border bg-surface text-xs text-muted-fg">
            Select a category above to see the trend
          </div>
        ) : (
          <div className="h-64 rounded-xl border border-border bg-surface p-3">
            <LineGraph
              transactions={transactions}
              yearMonth={latestMonthAndYear}
              selectedCategories={selectedCategories}
              colorPalette={colorPalette}
              sortedCategories={sortedCategories}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisPage;
