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
    <button
      onClick={onClick}
      className="flex min-w-20 flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all"
      style={{
        borderColor: isSelected ? color : "transparent",
        backgroundColor: isSelected ? `${color}20` : "#f4f4f5",
      }}
    >
      <img
        src={getImage(category)}
        alt=""
        className="h-8 w-8 object-contain"
      />
      <span className="text-xs font-semibold text-foreground">{category}</span>
      <span className="text-xs font-bold text-expense">
        ₹{totalAmount.toLocaleString("en-IN")}
      </span>
    </button>
  );
};

export default CategoryTotalCard;
