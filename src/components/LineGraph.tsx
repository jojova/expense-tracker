import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  LabelList,
  DotProps,
} from "recharts";
import { Transaction } from "../types/transaction";

interface LineGraphProps {
  transactions: Transaction[];
  yearMonth: string;
  selectedCategories: string[];
  colorPalette: string[];
  sortedCategories: string[];
}

const LineGraph = ({
  transactions,
  yearMonth,
  selectedCategories,
  colorPalette,
  sortedCategories,
}: LineGraphProps) => {
  const [year, month] = yearMonth.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();

  const categories = Array.from(
    new Set(
      transactions
        .filter((t) => t.category)
        .map((transaction) => transaction.category),
    ),
  );

  const data = Array.from({ length: daysInMonth }, (_, i) => {
    const dataPoint: { [key: string]: number } = { Day: i + 1 };
    categories.forEach((category) => {
      dataPoint[category] = 0;
    });
    return dataPoint;
  });

  const filteredTransactions = transactions.filter(
    (transaction) =>
      transaction.date &&
      transaction.date.startsWith(yearMonth) &&
      transaction.type === "Expense",
  );

  function addAmounts(amount1: number, amount2: number): number {
    return parseFloat((amount1 + amount2).toFixed(2));
  }

  filteredTransactions.forEach((transaction) => {
    const day = new Date(transaction.date).getDate();
    if (data[day - 1] && data[day - 1][transaction.category] !== undefined) {
      data[day - 1][transaction.category] = addAmounts(
        data[day - 1][transaction.category],
        parseFloat(transaction.amount.toString()),
      );
    }
  });

  const getDotColor = (value: number): string => {
    return value > 200 ? "#FF0000" : "#328730";
  };

  const CustomDot = (props: DotProps & { dataKey: string }) => {
    const { cx, cy, dataKey } = props;
    const value = (props as unknown as { payload: Record<string, number> })
      .payload[dataKey];
    return (
      <circle cx={cx} cy={cy} r={4} fill={getDotColor(value)} stroke="none" />
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        width={500}
        height={300}
        data={data}
        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        className="cursor-pointer"
      >
        <CartesianGrid
          stroke="#FFFFFF"
          strokeOpacity={0.15}
          strokeDasharray="3 3"
        />
        <XAxis dataKey="Day" stroke="#FFFFFF" strokeOpacity={0.15} />
        <YAxis stroke="#FFFFFF" strokeOpacity={0.15} />
        <Legend />
        {selectedCategories.includes("Food") &&
        selectedCategories.length === 1 ? (
          <ReferenceLine
            y={200}
            stroke="#FF0000"
            label={{ value: "200", position: "left", fill: "#FF0000" }}
          />
        ) : null}
        {selectedCategories.map((category) => {
          const color =
            colorPalette[
              sortedCategories.indexOf(category) % colorPalette.length
            ];
          return (
            <Line
              key={category}
              type="monotone"
              dataKey={category}
              stroke={color}
              dot={
                category === "Food" ? (
                  <CustomDot dataKey={category} />
                ) : undefined
              }
            >
              <LabelList
                dataKey={category}
                position="right"
                stroke={color}
                fontSize={10}
              />
            </Line>
          );
        })}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default LineGraph;
