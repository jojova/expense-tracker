import { useState, useEffect } from "react";
import { Transaction } from "../types/transaction";
import DayTransactionsCard from "../components/DayTransactionsCard";
import FilterBar, { FilterState, defaultFilters } from "../components/FilterBar";
import { useAtom } from "jotai";
import { latestMonthAndYearAtom } from "../atoms/latestMonthAndYearAtom";
import { useQuery } from "@tanstack/react-query";
import { getAllTransactions } from "../service/transactionServices";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";

const matchesSearch = (t: Transaction, query: string): boolean => {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  return (
    (t.description ?? "").toLowerCase().includes(q) ||
    (t.amount ?? "").toString().includes(q) ||
    (t.date ?? "").includes(q) ||
    (t.time ?? "").slice(0, 5).includes(q)
  );
};

const HomePage = () => {
  const [latestMonthAndYear, setLatestMonthAndYear] = useAtom(latestMonthAndYearAtom);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const { idToken } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { highlightId, highlightDate, highlightKey } = (location.state ?? {}) as { highlightId?: string; highlightDate?: string; highlightKey?: string };

  // Snapshot highlight values at mount so refetch re-renders don't re-trigger
  const [activeHighlightId] = useState(highlightId);
  const [activeHighlightDate] = useState(highlightDate);
  const [activeHighlightKey] = useState(highlightKey);

  useEffect(() => {
    if (!activeHighlightDate) return;
    setLatestMonthAndYear(activeHighlightDate.slice(0, 7));
    // Clear router state so navigating back/forward doesn't re-highlight
    navigate("/", { replace: true, state: {} });
  }, [activeHighlightDate, setLatestMonthAndYear, navigate]);

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: () => getAllTransactions(idToken),
    enabled: !!idToken,
  });

  // 1. Scope: month or all-time
  const scoped = filters.allMonths
    ? transactions
    : transactions.filter((t) => t.date?.startsWith(latestMonthAndYear));

  // 2. Apply fixed-value filters
  const filtered = scoped.filter((t) => {
    if (filters.types.length && !filters.types.includes(t.type)) return false;
    if (filters.modes.length && !filters.modes.includes(t.mode)) return false;
    if (filters.categories.length && !filters.categories.includes(t.category)) return false;
    if (!matchesSearch(t, filters.query)) return false;
    return true;
  });

  // 3. Group by date, sort descending
  const grouped: Record<string, Transaction[]> = {};
  filtered.forEach((t) => {
    if (!t.date) return;
    (grouped[t.date] ??= []).push(t);
  });
  const sortedDates = Object.entries(grouped).sort(
    (a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime(),
  );

  const hasActiveFilters = !!(
    filters.query ||
    filters.allMonths ||
    filters.types.length ||
    filters.modes.length ||
    filters.categories.length
  );

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent" />
          <span className="text-xs text-muted-fg">Loading transactions…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <FilterBar filters={filters} onChange={setFilters} />

      <div id="home-scroll" className="no-scrollbar flex-1 overflow-y-auto pb-4 pt-2">
        {sortedDates.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
              <span className="text-2xl">₹</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {hasActiveFilters ? "No matching transactions" : "No transactions yet"}
              </p>
              <p className="mt-0.5 text-xs text-muted-fg">
                {hasActiveFilters
                  ? "Try adjusting your search or filters"
                  : "Tap + to record your first transaction"}
              </p>
            </div>
          </div>
        ) : (
          sortedDates.map(([date, txns]) => (
            <DayTransactionsCard
              key={date}
              date={date}
              transactions={txns}
              highlightId={activeHighlightDate === date ? activeHighlightId : undefined}
              highlightKey={activeHighlightDate === date ? activeHighlightKey : undefined}
              highlightDate={activeHighlightDate === date ? activeHighlightDate : undefined}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default HomePage;
