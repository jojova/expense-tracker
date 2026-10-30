import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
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

const getDotColor = (value: number): string =>
  value > 200 ? "#dc2626" : "#16a34a";

const CustomDot = (props: DotProps & { dataKey: string }) => {
  const { cx, cy, dataKey } = props;
  const value = (props as unknown as { payload: Record<string, number> })
    .payload[dataKey];
  return <circle cx={cx} cy={cy} r={3.5} fill={getDotColor(value)} stroke="none" />;
};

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
        .map((t) => t.category),
    ),
  );

  const data = Array.from({ length: daysInMonth }, (_, i) => {
    const dataPoint: { [key: string]: number } = { Day: i + 1 };
    categories.forEach((cat) => {
      dataPoint[cat] = 0;
    });
    return dataPoint;
  });

  const filteredTransactions = transactions.filter(
    (t) =>
      t.date &&
      t.date.startsWith(yearMonth) &&
      t.type === "Expense",
  );

  filteredTransactions.forEach((t) => {
    const day = new Date(t.date).getDate();
    if (data[day - 1] && data[day - 1][t.category] !== undefined) {
      data[day - 1][t.category] = parseFloat(
        (data[day - 1][t.category] + parseFloat(t.amount.toString())).toFixed(2),
      );
    }
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 8, right: 16, left: -10, bottom: 4 }}
      >
        <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis
          dataKey="Day"
          stroke="var(--color-border)"
          tick={{ fontSize: 10, fill: "var(--color-muted-fg)" }}
          tickLine={false}
        />
        <YAxis
          stroke="var(--color-border)"
          tick={{ fontSize: 10, fill: "var(--color-muted-fg)" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "10px",
            fontSize: "12px",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.15)",
          }}
          labelStyle={{ color: "var(--color-foreground)", fontWeight: 600 }}
          itemStyle={{ color: "var(--color-muted-fg)" }}
        />
        <Legend
          wrapperStyle={{ fontSize: "11px", paddingTop: "8px", color: "var(--color-muted-fg)" }}
        />
        {selectedCategories.includes("Food") &&
        selectedCategories.length === 1 ? (
          <ReferenceLine
            y={200}
            stroke="#dc2626"
            strokeDasharray="4 4"
            label={{ value: "₹200 budget", position: "insideTopLeft", fill: "#dc2626", fontSize: 10 }}
          />
        ) : null}
        {selectedCategories.map((category) => {
          const color =
            colorPalette[sortedCategories.indexOf(category) % colorPalette.length];
          return (
            <Line
              key={category}
              type="monotone"
              dataKey={category}
              stroke={color}
              strokeWidth={2}
              dot={
                category === "Food" ? (
                  <CustomDot dataKey={category} />
                ) : (
                  false
                )
              }
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          );
        })}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default LineGraph;
