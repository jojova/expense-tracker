import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

interface MonthYearPickerProps {
  value: string; // "YYYY-MM"
  onChange: (value: string) => void;
  children: React.ReactNode;
}

const MonthYearPicker = ({ value, onChange, children }: MonthYearPickerProps) => {
  const [open, setOpen] = useState(false);
  const [editingYear, setEditingYear] = useState(false);
  const [yearInput, setYearInput] = useState("");

  const selectedYear = parseInt(value.split("-")[0]);
  const selectedMonth = parseInt(value.split("-")[1]) - 1;
  const [viewYear, setViewYear] = useState(selectedYear);

  const pad = (n: number) => String(n).padStart(2, "0");

  const select = (monthIdx: number) => {
    onChange(`${viewYear}-${pad(monthIdx + 1)}`);
    setOpen(false);
  };

  const commitYear = () => {
    const y = parseInt(yearInput, 10);
    if (!isNaN(y) && y >= 1900 && y <= 2100) setViewYear(y);
    setEditingYear(false);
    setYearInput("");
  };

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditingYear(false); setYearInput(""); } }}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={6}
          className="z-50 w-60 rounded-2xl border border-border bg-surface p-3 shadow-xl outline-none"
          style={{ fontFamily: "var(--font-Jost)" }}
        >
          {/* Year row */}
          <div className="mb-3 flex items-center justify-between">
            <button
              onClick={() => setViewYear((y) => y - 1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
            >
              <FaChevronLeft className="h-2.5 w-2.5" />
            </button>

            {editingYear ? (
              <input
                autoFocus
                type="number"
                value={yearInput}
                onChange={(e) => setYearInput(e.target.value)}
                onBlur={commitYear}
                onKeyDown={(e) => { if (e.key === "Enter") commitYear(); if (e.key === "Escape") { setEditingYear(false); setYearInput(""); } }}
                className="w-20 rounded-lg border border-accent bg-muted px-2 py-0.5 text-center text-sm font-bold text-foreground focus:outline-none"
                placeholder={String(viewYear)}
              />
            ) : (
              <button
                onClick={() => { setEditingYear(true); setYearInput(String(viewYear)); }}
                className="cursor-pointer rounded-lg px-3 py-0.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
                title="Click to type a year"
              >
                {viewYear}
              </button>
            )}

            <button
              onClick={() => setViewYear((y) => y + 1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground"
            >
              <FaChevronRight className="h-2.5 w-2.5" />
            </button>
          </div>

          {/* Month grid */}
          <div className="grid grid-cols-3 gap-1">
            {MONTHS.map((name, i) => {
              const isSelected = i === selectedMonth && viewYear === selectedYear;
              return (
                <button
                  key={name}
                  onClick={() => select(i)}
                  className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-accent text-white"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default MonthYearPicker;
