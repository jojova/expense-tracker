import { Transaction } from "../types/transaction";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";

interface CategoryTotalCardProps {
  category: string;
  transactions: Transaction[];
  isSelected: boolean;
  onClick: () => void;
  color: string;
}

const imageModules = import.meta.glob("../assets/*.png", {
  eager: true,
  import: "default",
});

const getImage = (category: string): string => {
  const key = `../assets/${category.toLowerCase().replace(/\s+/g, "-")}.png`;
  return (imageModules[key] as string) ?? "";
};

const CategoryTotalCard = ({
  category,
  transactions,
  isSelected,
  onClick,
  color,
}: CategoryTotalCardProps) => {
  const [latestMonthAndYear] = useAtom(latestMonthAndYearAtom);

  const totalAmount = transactions
    .filter(
      (t) =>
        t.date &&
        t.date.startsWith(latestMonthAndYear) &&
        t.category === category,
    )
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div
      onClick={onClick}
      className={`flex min-h-24 w-fit min-w-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 lg:min-h-28 lg:min-w-28`}
      style={{
        borderColor: isSelected ? color : "rgba(83,92,145,0.2)",
        backgroundColor: isSelected ? `${color}55` : "rgba(83,92,145,0.4)",
      }}
    >
      <img
        src={getImage(category)}
        alt=""
        className="pointer-events-none h-8 w-8"
      />
      <label className="font-Jost w-full truncate text-center text-sm font-semibold text-white underline lg:text-base">
        {category}
      </label>
      <h2 className="font-Jost text-expenseRed text-center text-sm font-semibold lg:text-lg">
        - ₹ {totalAmount.toFixed(2)}
      </h2>
    </div>
  );
};

export default CategoryTotalCard;
