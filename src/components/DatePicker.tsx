import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { format, parse, isValid } from "date-fns";
import { FaCalendarAlt, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "react-day-picker/style.css";

interface DatePickerProps {
  value: string; // "YYYY-MM-DD"
  onChange: (value: string) => void;
  className?: string;
}

const DatePicker = ({ value, onChange, className = "" }: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [editingText, setEditingText] = useState(false);

  const parsed = value ? parse(value, "yyyy-MM-dd", new Date()) : new Date();
  const safeDate = isValid(parsed) ? parsed : new Date();
  const display = value && isValid(parsed) ? format(parsed, "dd MMM yyyy") : "Pick a date";

  const handleSelect = (day: Date | undefined) => {
    if (!day) return;
    onChange(format(day, "yyyy-MM-dd"));
    setOpen(false);
  };

  const commitText = () => {
    // Accept dd/MM/yyyy, dd-MM-yyyy, yyyy-MM-dd
    const formats = ["dd/MM/yyyy", "dd-MM-yyyy", "yyyy-MM-dd", "d/M/yyyy"];
    for (const fmt of formats) {
      const d = parse(textInput.trim(), fmt, new Date());
      if (isValid(d)) {
        onChange(format(d, "yyyy-MM-dd"));
        break;
      }
    }
    setEditingText(false);
    setTextInput("");
  };

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditingText(false); setTextInput(""); } }}>
      <Popover.Trigger asChild>
        <button
          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-accent/60 focus:border-accent focus:outline-none ${className}`}
        >
          <span className={value ? "text-foreground" : "text-muted-fg"}>{display}</span>
          <FaCalendarAlt className="h-3.5 w-3.5 shrink-0 text-muted-fg" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={6}
          className="z-50 rounded-2xl border border-border bg-surface p-3 shadow-xl outline-none"
          style={{ fontFamily: "var(--font-Jost)" }}
        >
          {/* Typeable date input at top */}
          <div className="mb-3">
            {editingText ? (
              <input
                autoFocus
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onBlur={commitText}
                onKeyDown={(e) => { if (e.key === "Enter") commitText(); if (e.key === "Escape") { setEditingText(false); setTextInput(""); } }}
                placeholder="dd/mm/yyyy"
                className="w-full rounded-lg border border-accent bg-muted px-3 py-1.5 text-sm text-foreground focus:outline-none"
              />
            ) : (
              <button
                onClick={() => { setEditingText(true); setTextInput(value ? format(safeDate, "dd/MM/yyyy") : ""); }}
                className="w-full cursor-pointer rounded-lg border border-border bg-muted px-3 py-1.5 text-left text-sm text-foreground transition-colors hover:border-accent/60"
              >
                {value ? format(safeDate, "dd/MM/yyyy") : <span className="text-muted-fg">dd/mm/yyyy</span>}
              </button>
            )}
          </div>

          <DayPicker
            mode="single"
            selected={isValid(parsed) ? parsed : undefined}
            onSelect={handleSelect}
            defaultMonth={safeDate}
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
            }}
            classNames={{
              months: "flex flex-col",
              month: "space-y-1",
              month_caption: "flex items-center justify-between mb-1 px-0.5",
              caption_label: "text-sm font-bold text-foreground",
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
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default DatePicker;
