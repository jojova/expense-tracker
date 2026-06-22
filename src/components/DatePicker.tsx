import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { format, parse, isValid, setMonth, setYear } from "date-fns";
import { FaCalendarAlt, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "react-day-picker/style.css";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

interface DatePickerProps {
  value: string; // "YYYY-MM-DD"
  onChange: (value: string) => void;
  className?: string;
}

type View = "day" | "month" | "year";

const DatePicker = ({ value, onChange, className = "" }: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("day");
  const [viewDate, setViewDate] = useState<Date>(() => {
    const d = value ? parse(value, "yyyy-MM-dd", new Date()) : new Date();
    return isValid(d) ? d : new Date();
  });
  const [yearInput, setYearInput] = useState("");

  const parsed = value ? parse(value, "yyyy-MM-dd", new Date()) : null;
  const safeSelected = parsed && isValid(parsed) ? parsed : undefined;
  const display = safeSelected ? format(safeSelected, "dd MMM yyyy") : "Pick a date";

  const handleDaySelect = (day: Date | undefined) => {
    if (!day) return;
    onChange(format(day, "yyyy-MM-dd"));
    setOpen(false);
    setView("day");
  };

  const pickMonth = (mIdx: number) => {
    const next = setMonth(viewDate, mIdx);
    setViewDate(next);
    setView("day");
  };

  const commitYear = () => {
    const y = parseInt(yearInput, 10);
    if (!isNaN(y) && y >= 1900 && y <= 2100) {
      setViewDate(setYear(viewDate, y));
    }
        setYearInput("");
    setView("day");
  };

  const handleOpenChange = (o: boolean) => {
    setOpen(o);
    if (!o) { setView("day"); setYearInput(""); }
  };

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <button className={`flex w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-accent/60 focus:border-accent focus:outline-none ${className}`}>
          <span className={safeSelected ? "text-foreground" : "text-muted-fg"}>{display}</span>
          <FaCalendarAlt className="h-3.5 w-3.5 shrink-0 text-muted-fg" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom" align="start" sideOffset={6}
          className="z-50 w-72 rounded-2xl border border-border bg-surface p-3 shadow-xl outline-none"
          style={{ fontFamily: "var(--font-Jost)" }}
        >
          {/* ── Month grid view ── */}
          {view === "month" && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">{viewDate.getFullYear()}</span>
                <button onClick={() => setView("day")} className="cursor-pointer rounded-lg px-2 py-0.5 text-xs text-muted-fg hover:bg-muted hover:text-foreground transition-colors">✕ close</button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {MONTH_SHORT.map((name, i) => (
                  <button key={name} onClick={() => pickMonth(i)}
                    className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition-colors ${
                      i === viewDate.getMonth() ? "bg-accent text-white" : "text-foreground hover:bg-muted"
                    }`}
                  >{name}</button>
                ))}
              </div>
            </div>
          )}

          {/* ── Year input view ── */}
          {view === "year" && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">Select year</span>
                <button onClick={() => { setView("day"); setYearInput(""); }} className="cursor-pointer rounded-lg px-2 py-0.5 text-xs text-muted-fg hover:bg-muted hover:text-foreground transition-colors">✕ close</button>
              </div>
              <div className="flex gap-2">
                <input
                  autoFocus
                  type="number"
                  value={yearInput}
                  onChange={(e) => setYearInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") commitYear(); if (e.key === "Escape") { setView("day"); setYearInput(""); } }}
                  placeholder={String(viewDate.getFullYear())}
                  className="flex-1 rounded-xl border border-accent bg-muted px-3 py-2 text-sm text-foreground focus:outline-none"
                />
                <button onClick={commitYear} className="cursor-pointer rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90">Go</button>
              </div>
              {/* Quick jump grid */}
              <div className="mt-3 grid grid-cols-4 gap-1">
                {Array.from({ length: 12 }, (_, i) => {
                  const y = new Date().getFullYear() - 5 + i;
                  return (
                    <button key={y} onClick={() => { setViewDate(setYear(viewDate, y)); setView("day"); }}
                      className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                        y === viewDate.getFullYear() ? "bg-accent text-white" : "text-foreground hover:bg-muted"
                      }`}
                    >{y}</button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Day calendar view ── */}
          {view === "day" && (
            <DayPicker
              mode="single"
              selected={safeSelected}
              onSelect={handleDaySelect}
              month={viewDate}
              onMonthChange={setViewDate}
              components={{
                PreviousMonthButton: ({ onClick }) => (
                  <button onClick={onClick} className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground">
                    <FaChevronLeft className="h-2.5 w-2.5" />
                  </button>
                ),
                NextMonthButton: ({ onClick }) => (
                  <button onClick={onClick} className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-fg transition-colors hover:bg-muted hover:text-foreground">
                    <FaChevronRight className="h-2.5 w-2.5" />
                  </button>
                ),
                CaptionLabel: () => (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setView("month")}
                      className="cursor-pointer rounded-lg px-2 py-0.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
                    >
                      {MONTH_NAMES[viewDate.getMonth()]}
                    </button>
                    <button
                      onClick={() => { setView("year"); setYearInput(String(viewDate.getFullYear())); }}
                      className="cursor-pointer rounded-lg px-2 py-0.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
                    >
                      {viewDate.getFullYear()}
                    </button>
                  </div>
                ),
              }}
              classNames={{
                months: "flex flex-col",
                month: "space-y-1",
                month_caption: "flex items-center justify-between mb-1 px-0.5",
                nav: "flex items-center gap-1",
                weekdays: "flex",
                weekday: "w-9 text-center text-[11px] font-semibold text-muted-fg pb-1",
                weeks: "space-y-0.5",
                week: "flex",
                day: "w-9 h-9 flex items-center justify-center p-0",
                day_button: "w-8 h-8 flex items-center justify-center rounded-lg text-sm cursor-pointer transition-colors hover:bg-muted text-foreground focus:outline-none",
                selected: "!bg-accent !text-white !rounded-lg",
                today: "font-bold text-accent",
                outside: "opacity-30",
                disabled: "opacity-30 cursor-not-allowed",
              }}
            />
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default DatePicker;
