import { FaSearch, FaTimes, FaSlidersH } from "react-icons/fa";
import { useState } from "react";

export interface FilterState {
  query: string;
  allMonths: boolean;
  types: string[];
  modes: string[];
  categories: string[];
}

export const defaultFilters: FilterState = {
  query: "",
  allMonths: false,
  types: [],
  modes: [],
  categories: [],
};

const ALL_TYPES = ["Expense", "Income"];
const ALL_MODES = ["UPI", "Cash", "Card"];
const ALL_CATEGORIES = [
  "Food", "Shopping", "Petrol", "Travel", "Phone",
  "Rent", "Misc", "Salary", "Refund", "Borrow",
];

interface FilterBarProps {
  filters: FilterState;
  onChange: (f: FilterState) => void;
}

type ChipColor = "accent" | "expense" | "income";

const CHIP_BASE = "cursor-pointer select-none rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-150 border";

const chipClass = (active: boolean, color: ChipColor = "accent") => {
  if (!active) return `${CHIP_BASE} border-border text-muted-fg hover:border-accent/40 hover:text-foreground`;
  const styles: Record<ChipColor, string> = {
    accent:  `${CHIP_BASE} border-accent/40  bg-accent/10  text-accent  font-semibold`,
    expense: `${CHIP_BASE} border-expense/40 bg-expense/10 text-expense font-semibold`,
    income:  `${CHIP_BASE} border-income/40  bg-income/10  text-income  font-semibold`,
  };
  return styles[color];
};

interface ChipGroupProps {
  label: string;
  children: React.ReactNode;
}

const ChipGroup = ({ label, children }: ChipGroupProps) => (
  <div className="flex flex-col gap-1.5">
    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-fg/50">{label}</p>
    <div className="flex flex-wrap gap-1.5">{children}</div>
  </div>
);

const FilterBar = ({ filters, onChange }: FilterBarProps) => {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });

  const toggle = (key: "types" | "modes" | "categories", value: string) => {
    const cur = filters[key];
    set({ [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] });
  };

  const activeCount =
    filters.types.length + filters.modes.length +
    filters.categories.length + (filters.allMonths ? 1 : 0);
  const hasActive = !!(filters.query || activeCount);

  return (
    <div className="border-b border-border bg-surface">
      {/* Search row */}
      <div className="flex items-center gap-2 px-3 py-2">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 h-2.75 w-2.75 -translate-y-1/2 text-muted-fg/60" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Search…"
            className="w-full rounded-xl border border-border bg-muted py-1.5 pl-8 pr-7 text-[13px] text-foreground placeholder-muted-fg/60 focus:border-accent focus:outline-none transition-colors"
          />
          {filters.query && (
            <button onClick={() => set({ query: "" })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-fg hover:text-foreground transition-colors">
              <FaTimes className="h-2.5 w-2.5" />
            </button>
          )}
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all ${
            open || activeCount > 0
              ? "border-accent/40 bg-accent/10 text-accent shadow-sm"
              : "border-border bg-muted text-muted-fg hover:border-accent/40 hover:text-accent"
          }`}
        >
          <FaSlidersH className="h-3 w-3" />
          {activeCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[8px] font-bold text-white shadow">
              {activeCount}
            </span>
          )}
        </button>

        {hasActive && (
          <button
            onClick={() => { onChange(defaultFilters); setOpen(false); }}
            className="shrink-0 cursor-pointer text-[11px] font-medium text-muted-fg hover:text-expense transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Filter panel */}
      {open && (
        <div className="mx-3 mb-3 flex flex-col gap-3 rounded-xl border border-border bg-muted/50 px-3 py-3">
          {/* Top row: Type · Mode · Scope */}
          <div className="grid grid-cols-3 gap-3">
            <ChipGroup label="Type">
              {ALL_TYPES.map((t) => (
                <button key={t} onClick={() => toggle("types", t)}
                  className={chipClass(filters.types.includes(t), t === "Expense" ? "expense" : "income")}>
                  {t}
                </button>
              ))}
            </ChipGroup>

            <ChipGroup label="Mode">
              {ALL_MODES.map((m) => (
                <button key={m} onClick={() => toggle("modes", m)} className={chipClass(filters.modes.includes(m))}>
                  {m}
                </button>
              ))}
            </ChipGroup>

            <ChipGroup label="Scope">
              <button onClick={() => set({ allMonths: !filters.allMonths })} className={chipClass(filters.allMonths)}>
                All months
              </button>
            </ChipGroup>
          </div>

          {/* Divider */}
          <div className="border-t border-border/60" />

          {/* Category row */}
          <ChipGroup label="Category">
            {ALL_CATEGORIES.map((c) => (
              <button key={c} onClick={() => toggle("categories", c)} className={chipClass(filters.categories.includes(c))}>
                {c}
              </button>
            ))}
          </ChipGroup>
        </div>
      )}
    </div>
  );
};

export default FilterBar;
