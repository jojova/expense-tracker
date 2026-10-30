import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { YearMonthPanel } from "./YearMonthPanel";

interface MonthYearPickerProps {
  value: string; // "YYYY-MM"
  onChange: (value: string) => void;
  children: React.ReactNode;
}

const MonthYearPicker = ({ value, onChange, children }: MonthYearPickerProps) => {
  const [open, setOpen] = useState(false);

  const selectedYear = parseInt(value.split("-")[0]);
  const selectedMonth = parseInt(value.split("-")[1]) - 1;

  const now = new Date();
  const currentYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const isCurrentMonth = value === currentYM;

  const handleSelect = (year: number, month: number) => {
    const m = String(month + 1).padStart(2, "0");
    onChange(`${year}-${m}`);
    setOpen(false);
  };

  const resetToToday = () => {
    onChange(currentYM);
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="center"
          sideOffset={6}
          className="z-50 w-60 rounded-2xl border border-border bg-surface p-3 shadow-xl outline-none"
          style={{ fontFamily: "var(--font-Jost)" }}
        >
          <YearMonthPanel
            viewYear={selectedYear}
            viewMonth={selectedMonth}
            onSelect={handleSelect}
            initialPhase="month"
          />
          {!isCurrentMonth && (
            <button
              onClick={resetToToday}
              className="mt-2 w-full cursor-pointer rounded-lg border border-border py-1.5 text-center text-[11px] font-semibold text-muted-fg transition-colors hover:border-accent/40 hover:bg-muted hover:text-foreground"
            >
              Reset to current month
            </button>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default MonthYearPicker;
