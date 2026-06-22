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
}

const WheelColumn = ({ items, selectedIndex, onSelect }: WheelColumnProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const scrolling = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Scroll to selected on open / external change
  useEffect(() => {
    if (!scrolling.current) {
      ref.current?.scrollTo({ top: selectedIndex * ITEM_H, behavior: "smooth" });
    }
  }, [selectedIndex]);

  const handleScroll = () => {
    scrolling.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      scrolling.current = false;
      const top = ref.current?.scrollTop ?? 0;
      const idx = Math.round(top / ITEM_H);
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      onSelect(clamped);
      // Snap to nearest
      ref.current?.scrollTo({ top: clamped * ITEM_H, behavior: "smooth" });
    }, 120);
  };

  const clickItem = (i: number) => {
    onSelect(i);
    ref.current?.scrollTo({ top: i * ITEM_H, behavior: "smooth" });
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Fade top */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-18 bg-linear-to-b from-surface to-transparent" />
      {/* Highlight band */}
      <div className="pointer-events-none absolute inset-x-0 z-0 rounded-lg bg-muted" style={{ top: 72, height: ITEM_H }} />
      {/* Fade bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-18 bg-linear-to-t from-surface to-transparent" />

      <div
        ref={ref}
        onScroll={handleScroll}
        className="no-scrollbar relative z-0 overflow-y-scroll"
        style={{ height: ITEM_H * 5, scrollbarWidth: "none" }}
      >
        <div style={{ height: ITEM_H * 2 }} />
        {items.map((item, i) => (
          <div
            key={item}
            onClick={() => clickItem(i)}
            className={`flex h-9 w-12 cursor-pointer items-center justify-center text-sm transition-all select-none ${
              i === selectedIndex ? "font-bold text-foreground" : "text-muted-fg hover:text-foreground"
            }`}
          >
            {item}
          </div>
        ))}
        <div style={{ height: ITEM_H * 2 }} />
      </div>
    </div>
  );
};

interface TimePickerProps {
  value: string; // "HH:MM" or "HH:MM:SS"
  onChange: (value: string) => void;
  className?: string;
}

const TimePicker = ({ value, onChange, className = "" }: TimePickerProps) => {
  const [open, setOpen] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [editingText, setEditingText] = useState(false);

  const parts = (value || "00:00").split(":");
  const hh = (parts[0] ?? "00").padStart(2, "0");
  const mm = (parts[1] ?? "00").padStart(2, "0").slice(0, 2);
  const hourIdx = Math.min(23, Math.max(0, parseInt(hh, 10)));
  const minIdx = Math.min(59, Math.max(0, parseInt(mm, 10)));

  const setHour = (i: number) => onChange(`${String(i).padStart(2, "0")}:${mm}`);
  const setMin = (i: number) => onChange(`${hh}:${String(i).padStart(2, "0")}`);

  const commitText = () => {
    const match = textInput.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (match) {
      const h = Math.min(23, parseInt(match[1], 10));
      const m = Math.min(59, parseInt(match[2], 10));
      onChange(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
    setEditingText(false);
    setTextInput("");
  };

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditingText(false); setTextInput(""); } }}>
      <Popover.Trigger asChild>
        <button
          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors hover:border-accent/60 focus:border-accent focus:outline-none ${className}`}
        >
          <span>{hh}:{mm}</span>
          <FaClock className="h-3.5 w-3.5 shrink-0 text-muted-fg" />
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
          {/* Typeable input */}
          <div className="mb-3">
            {editingText ? (
              <input
                autoFocus
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onBlur={commitText}
                onKeyDown={(e) => { if (e.key === "Enter") commitText(); if (e.key === "Escape") { setEditingText(false); setTextInput(""); } }}
                placeholder="HH:MM"
                className="w-full rounded-lg border border-accent bg-muted px-3 py-1.5 text-center text-sm font-mono text-foreground focus:outline-none"
              />
            ) : (
              <button
                onClick={() => { setEditingText(true); setTextInput(`${hh}:${mm}`); }}
                className="w-full cursor-pointer rounded-lg border border-border bg-muted px-3 py-1.5 text-center text-sm font-mono text-foreground transition-colors hover:border-accent/60"
              >
                {hh}:{mm}
              </button>
            )}
          </div>

          {/* Column labels */}
          <div className="mb-1 flex items-center justify-center gap-1 px-1">
            <span className="w-12 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-fg/60">HR</span>
            <span className="w-4" />
            <span className="w-12 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-fg/60">MIN</span>
          </div>

          {/* Wheels */}
          <div className="flex items-center justify-center gap-1">
            <WheelColumn items={HOURS} selectedIndex={hourIdx} onSelect={setHour} />
            <span className="select-none text-lg font-bold text-muted-fg">:</span>
            <WheelColumn items={MINUTES} selectedIndex={minIdx} onSelect={setMin} />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default TimePicker;
