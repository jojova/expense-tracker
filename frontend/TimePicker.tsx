import { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { FaClock } from "react-icons/fa";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const ITEM_H = 36;

interface WheelColumnProps {
  items: string[];
  selectedIndex: number;
  onSelect: (i: number) => void;
  max: number;
}

const WheelColumn = ({ items, selectedIndex, onSelect, max }: WheelColumnProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const scrolling = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to selected when it changes externally
  useEffect(() => {
    if (!scrolling.current && !editing) {
      ref.current?.scrollTo({ top: selectedIndex * ITEM_H, behavior: "smooth" });
    }
  }, [selectedIndex, editing]);

  const handleScroll = () => {
    scrolling.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      scrolling.current = false;
      const top = ref.current?.scrollTop ?? 0;
      const idx = Math.round(top / ITEM_H);
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      onSelect(clamped);
      ref.current?.scrollTo({ top: clamped * ITEM_H, behavior: "smooth" });
    }, 120);
  };

  const clickItem = (i: number) => {
    if (i === selectedIndex) {
      // Clicking the selected (centre) item activates inline editing
      setDraft(items[i]);
      setEditing(true);
      setTimeout(() => { inputRef.current?.select(); }, 30);
    } else {
      onSelect(i);
      ref.current?.scrollTo({ top: i * ITEM_H, behavior: "smooth" });
    }
  };

  const commitDraft = () => {
    const n = parseInt(draft, 10);
    if (!isNaN(n)) onSelect(Math.min(max, Math.max(0, n)));
    setEditing(false);
    setDraft("");
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Fade top */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-18 bg-linear-to-b from-surface to-transparent" />
      {/* Highlight band */}
      <div className="pointer-events-none absolute inset-x-0 z-0 rounded-xl border border-border bg-muted" style={{ top: ITEM_H * 2, height: ITEM_H }} />
      {/* Fade bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-18 bg-linear-to-t from-surface to-transparent" />

      <div
        ref={ref}
        onScroll={handleScroll}
        className="no-scrollbar relative z-0 overflow-y-scroll"
        style={{ height: ITEM_H * 5, scrollbarWidth: "none" }}
      >
        <div style={{ height: ITEM_H * 2 }} />
        {items.map((item, i) => {
          const isSelected = i === selectedIndex;
          return (
            <div
              key={item}
              onClick={() => clickItem(i)}
              style={{ height: ITEM_H }}
              className="relative flex w-16 cursor-pointer items-center justify-center select-none"
            >
              {isSelected && editing ? (
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
                  onBlur={commitDraft}
                  onKeyDown={(e) => { if (e.key === "Enter") commitDraft(); if (e.key === "Escape") { setEditing(false); setDraft(""); } }}
                  className="w-10 rounded-lg border border-accent bg-transparent text-center text-sm font-bold text-foreground focus:outline-none"
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className={`text-sm transition-all ${
                  isSelected ? "font-bold text-foreground" : "text-muted-fg"
                }`}>
                  {item}
                </span>
              )}
            </div>
          );
        })}
        <div style={{ height: ITEM_H * 2 }} />
      </div>
    </div>
  );
};

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const TimePicker = ({ value, onChange, className = "" }: TimePickerProps) => {
  const [open, setOpen] = useState(false);

  const parts = (value || "00:00").split(":");
  const hh = (parts[0] ?? "00").padStart(2, "0");
  const mm = (parts[1] ?? "00").padStart(2, "0").slice(0, 2);
  const hourIdx = Math.min(23, Math.max(0, parseInt(hh, 10)));
  const minIdx = Math.min(59, Math.max(0, parseInt(mm, 10)));

  const setHour = (i: number) => onChange(`${String(i).padStart(2, "0")}:${mm}`);
  const setMin = (i: number) => onChange(`${hh}:${String(i).padStart(2, "0")}`);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button className={`flex w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors hover:border-accent/60 focus:border-accent focus:outline-none ${className}`}>
          <span>{hh}:{mm}</span>
          <FaClock className="h-3.5 w-3.5 shrink-0 text-muted-fg" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom" align="start" sideOffset={6}
          className="z-50 rounded-2xl border border-border bg-surface p-4 shadow-xl outline-none"
          style={{ fontFamily: "var(--font-Jost)" }}
        >
          {/* Column labels */}
          <div className="mb-1 flex items-center justify-center gap-2">
            <span className="w-16 text-center text-[10px] font-semibold uppercase tracking-widest text-muted-fg/60">Hour</span>
            <span className="w-4" />
            <span className="w-16 text-center text-[10px] font-semibold uppercase tracking-widest text-muted-fg/60">Min</span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <WheelColumn items={HOURS} selectedIndex={hourIdx} onSelect={setHour} max={23} />
            <span className="select-none text-lg font-bold text-muted-fg">:</span>
            <WheelColumn items={MINUTES} selectedIndex={minIdx} onSelect={setMin} max={59} />
          </div>

          <p className="mt-2 text-center text-[10px] text-muted-fg/50">Tap selected value to edit</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default TimePicker;
