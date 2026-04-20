import { useState } from "react";
import CategoryTotalCard from "../components/CategoryTotalCard";
import { Transaction } from "../types/transaction";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";
import LineGraph from "../components/LineGraph";
import { useQuery } from "@tanstack/react-query";
import { getAllTransactions } from "../service/transactionServices";
import { useAuth } from "../context/AuthContext";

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

  const categories = [
    "Food",
    "Shopping",
    "Petrol",
    "Travel",
    "Phone",
    "Rent",
    "Miscellaneous",
  ];

  const getCategoryTotal = (category: string) =>
    transactions
      .filter(
        (t) =>
          t.date &&
          t.date.startsWith(latestMonthAndYear) &&
          t.category === category,
      )
      .reduce((sum, t) => sum + Number(t.amount), 0);

  const sortedCategories = [...categories].sort(
    (a, b) => getCategoryTotal(b) - getCategoryTotal(a),
  );

  const colorPalette = [
    "#FF6B6B", // coral red
    "#4ECDC4", // teal
    "#FFE66D", // yellow
    "#A8E6CF", // mint green
    "#C77DFF", // purple
    "#FF9F43", // orange
    "#74B9FF", // sky blue
  ];

  return (
    <div className="bg-primaryColor flex h-full w-screen flex-col overflow-hidden">
      {/* Category cards */}
      <div className="w-full shrink-0 px-4 py-3">
        {/* Mobile: 3-row grid (3+3+1), container shows 2 rows, scrollable for 3rd */}
        <div
          className="bg-tertiaryColor overflow-y-auto rounded-lg p-3 lg:hidden"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#535C91 transparent",
            maxHeight: "calc(2 * (96px + 8px) + 24px)",
          }}
        >
          {/* Mobile */}
          <div className="grid grid-cols-3 gap-2">
            {sortedCategories.slice(0, 6).map((category) => (
              <CategoryTotalCard
                key={category}
                category={category}
                transactions={transactions}
                isSelected={selectedCategories.includes(category)}
                onClick={() => toggleCategory(category)}
                color={colorPalette[sortedCategories.indexOf(category)]}
              />
            ))}
          </div>
          {sortedCategories.length > 6 && (
            <div className="mt-2 flex w-full justify-center">
              <div className="w-1/3 px-1">
                <CategoryTotalCard
                  key={sortedCategories[6]}
                  category={sortedCategories[6]}
                  transactions={transactions}
                  isSelected={selectedCategories.includes(sortedCategories[6])}
                  onClick={() => toggleCategory(sortedCategories[6])}
                  color={colorPalette[6]}
                />
              </div>
            </div>
          )}
        </div>

        {/* Desktop: centered, tight fit */}
        <div className="hidden lg:flex lg:justify-center">
          <div className="bg-tertiaryColor inline-flex gap-x-3 rounded-lg p-3">
            {sortedCategories.map((category) => (
              <CategoryTotalCard
                key={category}
                category={category}
                transactions={transactions}
                isSelected={selectedCategories.includes(category)}
                onClick={() => toggleCategory(category)}
                color={
                  colorPalette[
                    sortedCategories.indexOf(category) % colorPalette.length
                  ]
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Graph - fills remaining height */}
      <div className="min-h-0 w-full flex-1" style={{ height: 0 }}>
        <LineGraph
          transactions={transactions}
          yearMonth={latestMonthAndYear}
          selectedCategories={selectedCategories}
          colorPalette={colorPalette}
          sortedCategories={sortedCategories}
        />
      </div>
    </div>
  );
};

export default AnalysisPage;
