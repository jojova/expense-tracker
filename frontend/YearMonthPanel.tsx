// Shared year→month selection panel used by MonthYearPicker and DatePicker
import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaPen } from "react-icons/fa";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// Build a grid of years: 5 before current year going back, 4 after, centred on viewYear
const yearGrid = (centre: number) =>
  Array.from({ length: 12 }, (_, i) => centre - 4 + i);

type Phase = "year" | "month";

interface YearMonthPanelProps {
  viewYear: number;
  viewMonth: number; // 0-indexed, only used for highlight in month phase
  onSelect: (year: number, month: number) => void; // month 0-indexed
  initialPhase?: Phase;
}

export const YearMonthPanel = ({ viewYear, viewMonth, onSelect, initialPhase = "year" }: YearMonthPanelProps) => {
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [year, setYear] = useState(viewYear);
  const [gridCentre, setGridCentre] = useState(viewYear);
  const [editingYear, setEditingYear] = useState(false);
  const [yearInput, setYearInput] = useState("");

  const commitYearInput = () => {
    const y = parseInt(yearInput, 10);
    if (!isNaN(y) && y >= 1000 && y <= 2100) {
      setYear(y);
      setGridCentre(y);
    }
    setEditingYear(false);
    setYearInput("");
    setPhase("month");
  };

  if (phase === "year") {
    const grid = yearGrid(gridCentre);
    return (
      <div>
        {/* Header */}
        <div className="mb-2 flex items-center justify-between">
          <button
            onClick={() => setGridCentre((c) => c - 12)}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
          >
            <FaChevronLeft className="h-2.5 w-2.5" />
          </button>

          {/* Typeable year field */}
          {editingYear ? (
            <input
              autoFocus
              type="text"
              inputMode="numeric"
              value={yearInput}
              placeholder={String(year)}
              onChange={(e) => setYearInput(e.target.value.replace(/\D/g, ""))}
              onBlur={commitYearInput}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitYearInput();
                if (e.key === "Escape") { setEditingYear(false); setYearInput(""); }
              }}
              className="w-20 rounded-lg border border-accent bg-muted py-0.5 text-center text-sm font-bold text-foreground focus:outline-none"
            />
          ) : (
            <button
              onClick={() => { setEditingYear(true); setYearInput(String(year)); }}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-0.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
              title="Type a year"
            >
              {year}
              <FaPen className="h-2.5 w-2.5 text-muted-fg" />
            </button>
          )}

          <button
            onClick={() => setGridCentre((c) => c + 12)}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
          >
            <FaChevronRight className="h-2.5 w-2.5" />
          </button>
        </div>

        {/* Year grid */}
        <div className="grid grid-cols-4 gap-1">
          {grid.map((y) => (
            <button
              key={y}
              onClick={() => { setYear(y); setGridCentre(y); setPhase("month"); }}
              className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition-colors ${
                y === viewYear ? "bg-accent text-white" : "text-foreground hover:bg-muted"
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // phase === "month"
  return (
    <div>
      {/* Header — click year to go back */}
      <div className="mb-2 flex items-center justify-between">
        <button
          onClick={() => setPhase("year")}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-0.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
        >
          <FaChevronLeft className="h-2.5 w-2.5 text-muted-fg" />
          {year}
        </button>
      </div>

      {/* Month grid */}
      <div className="grid grid-cols-3 gap-1">
        {MONTHS.map((name, i) => {
          const isSelected = i === viewMonth && year === viewYear;
          return (
            <button
              key={name}
              onClick={() => onSelect(year, i)}
              className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition-colors ${
                isSelected ? "bg-accent text-white" : "text-foreground hover:bg-muted"
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
