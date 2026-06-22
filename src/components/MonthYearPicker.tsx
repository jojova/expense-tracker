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

  const handleSelect = (year: number, month: number) => {
    const m = String(month + 1).padStart(2, "0");
    onChange(`${year}-${m}`);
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
            initialPhase="year"
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default MonthYearPicker;
