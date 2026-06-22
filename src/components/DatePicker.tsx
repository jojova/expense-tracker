import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { format, parse, isValid, setMonth, setYear } from "date-fns";
import { FaCalendarAlt, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { YearMonthPanel } from "./YearMonthPanel";
import "react-day-picker/style.css";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

interface DatePickerProps {
  value: string; // "YYYY-MM-DD"
  onChange: (value: string) => void;
  className?: string;
}

const DatePicker = ({ value, onChange, className = "" }: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [showYearMonth, setShowYearMonth] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(() => {
    const d = value ? parse(value, "yyyy-MM-dd", new Date()) : new Date();
    return isValid(d) ? d : new Date();
  });

  const parsed = value ? parse(value, "yyyy-MM-dd", new Date()) : null;
  const safeSelected = parsed && isValid(parsed) ? parsed : undefined;
  const display = safeSelected ? format(safeSelected, "dd MMM yyyy") : "Pick a date";

  const handleDaySelect = (day: Date | undefined) => {
    if (!day) return;
    onChange(format(day, "yyyy-MM-dd"));
    setOpen(false);
    setShowYearMonth(false);
  };

  const handleYearMonthSelect = (year: number, month: number) => {
    const next = setMonth(setYear(viewDate, year), month);
    setViewDate(next);
    setShowYearMonth(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) setShowYearMonth(false); }}>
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
          {showYearMonth ? (
            <YearMonthPanel
              viewYear={viewDate.getFullYear()}
              viewMonth={viewDate.getMonth()}
              onSelect={handleYearMonthSelect}
              initialPhase="month"
            />
          ) : (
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
                  <button
                    onClick={() => setShowYearMonth(true)}
                    className="flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-sm font-bold text-foreground transition-colors hover:bg-muted"
                    title="Pick month and year"
                  >
                    {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
                    <span className="ml-0.5 text-[10px] text-muted-fg">▾</span>
                  </button>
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
