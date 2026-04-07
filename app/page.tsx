"use client";

import { useEffect, useMemo, useState } from "react";

type CalendarDay = {
  date: Date;
  inCurrentMonth: boolean;
  key: string;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STORAGE_KEY = "wall-calendar-notes-v1";

function getMonthMatrix(year: number, month: number): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const firstWeekday = firstDay.getDay();
  const start = new Date(year, month, 1 - firstWeekday);
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return {
      date: day,
      inCurrentMonth: day.getMonth() === month,
      key: day.toISOString().slice(0, 10),
    };
  });
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function formatRange(startISO: string | null, endISO: string | null): string {
  if (!startISO) {
    return "No range selected";
  }
  const start = new Date(startISO);
  if (!endISO || startISO === endISO) {
    return start.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  const end = new Date(endISO);
  return `${start.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })} - ${end.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

export default function Home() {
  const [viewDate, setViewDate] = useState(() => new Date());
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [generalNotes, setGeneralNotes] = useState("");
  const [rangeNotes, setRangeNotes] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const monthDays = useMemo(
    () => getMonthMatrix(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate],
  );

  useEffect(() => {
    try {
      const persisted = window.localStorage.getItem(STORAGE_KEY);
      if (!persisted) {
        return;
      }
      const parsed = JSON.parse(persisted) as {
        viewDateISO?: string;
        startDate?: string | null;
        endDate?: string | null;
        generalNotes?: string;
        rangeNotes?: string;
      };
      if (parsed.viewDateISO) {
        setViewDate(new Date(parsed.viewDateISO));
      }
      setStartDate(parsed.startDate ?? null);
      setEndDate(parsed.endDate ?? null);
      setGeneralNotes(parsed.generalNotes ?? "");
      setRangeNotes(parsed.rangeNotes ?? "");
    } catch {
      // Ignore corrupted storage and continue with defaults.
    }
  }, []);

  const saveToStorage = () => {
    const payload = JSON.stringify({
      viewDateISO: viewDate.toISOString(),
      startDate,
      endDate,
      generalNotes,
      rangeNotes,
    });
    window.localStorage.setItem(STORAGE_KEY, payload);
    setSaveMessage("Saved");
  };

  const loadFromStorage = () => {
    const persisted = window.localStorage.getItem(STORAGE_KEY);
    if (!persisted) {
      setSaveMessage("No saved data");
      return;
    }
    try {
      const parsed = JSON.parse(persisted) as {
        viewDateISO?: string;
        startDate?: string | null;
        endDate?: string | null;
        generalNotes?: string;
        rangeNotes?: string;
      };
      if (parsed.viewDateISO) {
        setViewDate(new Date(parsed.viewDateISO));
      }
      setStartDate(parsed.startDate ?? null);
      setEndDate(parsed.endDate ?? null);
      setGeneralNotes(parsed.generalNotes ?? "");
      setRangeNotes(parsed.rangeNotes ?? "");
      setSaveMessage("Loaded");
    } catch {
      setSaveMessage("Saved data is invalid");
    }
  };

  useEffect(() => {
    if (!saveMessage) {
      return;
    }
    const timeoutId = window.setTimeout(() => setSaveMessage(""), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [saveMessage]);

  const normalizedStart = startDate && endDate ? (startDate <= endDate ? startDate : endDate) : startDate;
  const normalizedEnd = startDate && endDate ? (startDate <= endDate ? endDate : startDate) : endDate;

  const onDayClick = (isoDate: string) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(isoDate);
      setEndDate(null);
      return;
    }
    if (isoDate === startDate) {
      setEndDate(isoDate);
      return;
    }
    setEndDate(isoDate);
  };

  const clearRange = () => {
    setStartDate(null);
    setEndDate(null);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#d9d6d1] p-4 text-slate-800 sm:p-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[74%] bg-linear-to-b from-[#f2ede4] via-[#e8e1d6] to-[#ddd3c6]" />
        <div className="absolute inset-x-0 bottom-0 h-[26%] bg-linear-to-r from-[#bca790] via-[#c7b39b] to-[#a7927e]" />
        <div className="absolute left-1/2 top-[70%] h-16 w-[600px] -translate-x-1/2 rounded-[100%] bg-black/15 blur-2xl" />
        <div className="absolute left-[8%] top-[10%] h-36 w-28 rounded-2xl border-4 border-white/80 bg-sky-100/70 shadow-md">
          <div className="absolute inset-x-0 top-1/2 h-[2px] bg-white/80" />
          <div className="absolute inset-y-0 left-1/2 w-[2px] bg-white/80" />
        </div>
        <div className="absolute right-[6%] top-[18%] h-44 w-32">
          <div className="absolute right-10 top-0 h-14 w-14 rounded-full bg-emerald-700/70 blur-[1px]" />
          <div className="absolute right-2 top-7 h-16 w-16 rounded-full bg-emerald-800/75 blur-[1px]" />
          <div className="absolute right-12 top-9 h-14 w-14 rounded-full bg-emerald-600/75 blur-[1px]" />
          <div className="absolute right-[38px] top-[56px] h-24 w-5 rounded-full bg-linear-to-b from-emerald-700 to-emerald-900" />
          <div className="absolute right-7 top-[126px] h-10 w-16 rounded-lg bg-[#8e5e3b] shadow-[0_4px_8px_rgba(0,0,0,0.2)]" />
          <div className="absolute right-[30px] top-[132px] h-2 w-10 rounded-full bg-[#a9744d]" />
        </div>
        <div className="absolute left-1/2 bottom-[8%] h-24 w-[80%] -translate-x-1/2 rounded-t-4xl bg-[#9f7b61] shadow-[0_-10px_30px_rgba(0,0,0,0.1)]">
          <div className="absolute inset-x-[8%] top-3 h-8 rounded-2xl bg-[#b28f73]" />
          <div className="absolute -left-3 bottom-0 h-10 w-6 rounded-t-xl bg-[#8f6d54]" />
          <div className="absolute -right-3 bottom-0 h-10 w-6 rounded-t-xl bg-[#8f6d54]" />
          <div className="absolute inset-x-0 -bottom-2 mx-auto h-4 w-[88%] rounded-full bg-black/10 blur-sm" />
        </div>
      </div>

      <main className="relative mx-auto mt-6 w-full max-w-[270px]">
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full text-left transition hover:scale-[1.01]"
          aria-label="Expand calendar details"
        >
          <div className="mx-auto h-3 w-12 rounded-full bg-slate-500/70" />
          <article className="mt-2 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.35)]">
            <div className="relative h-36 overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,#dbeafe_0%,#93c5fd_30%,#334155_65%,#0f172a_100%)]" />
              <div className="absolute bottom-0 left-0 right-0 h-[54%] bg-[linear-gradient(140deg,#0f172a_10%,#334155_45%,#38bdf8_100%)] [clip-path:polygon(0_48%,45%_76%,100%_38%,100%_100%,0_100%)]" />
              <div className="absolute bottom-2 right-2 rounded-xl bg-white/90 px-3 py-1.5 text-right backdrop-blur">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">wall edition</p>
                <p className="text-xs font-bold text-sky-700">{formatMonthYear(viewDate)}</p>
              </div>
            </div>
            <div className="p-3">
              <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-semibold uppercase text-slate-500">
                {WEEKDAYS.map((day) => (
                  <span key={day}>{day[0]}</span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {monthDays.slice(0, 35).map((day) => (
                  <span
                    key={`preview-${day.key}`}
                    className={`aspect-square rounded-sm text-center text-[10px] leading-5 ${day.inCurrentMonth ? "text-slate-700" : "text-slate-300"}`}
                  >
                    {day.date.getDate()}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-center text-[10px] text-slate-500">Tap to open planner</p>
            </div>
          </article>
        </button>
      </main>

      {isExpanded ? (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/45 p-4">
          <div className="relative max-h-[95vh] w-full max-w-[420px] overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <button
              onClick={() => setIsExpanded(false)}
              className="absolute right-4 top-4 z-20 rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700 shadow hover:bg-slate-50"
            >
              Close
            </button>
            <div className="grid gap-0">
              <section className="rounded-t-3xl bg-linear-to-b from-slate-100 to-white p-4 pt-14">
                <div className="mb-5 flex items-center justify-between">
                  <button
                    onClick={() =>
                      setViewDate((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
                    }
                    className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
                  >
                    Prev
                  </button>
                  <h1 className="text-base font-semibold tracking-wide">{formatMonthYear(viewDate)}</h1>
                  <button
                    onClick={() =>
                      setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
                    }
                    className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
                  >
                    Next
                  </button>
                </div>

                <div className="mb-4 overflow-hidden rounded-2xl bg-slate-200 shadow-inner">
                  <div className="relative h-44 overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,#dbeafe_0%,#93c5fd_30%,#334155_65%,#0f172a_100%)]" />
                    <div className="absolute bottom-0 left-0 right-0 h-[54%] bg-[linear-gradient(140deg,#0f172a_10%,#334155_45%,#38bdf8_100%)] [clip-path:polygon(0_48%,45%_76%,100%_38%,100%_100%,0_100%)]" />
                    <div className="absolute bottom-2 right-2 rounded-xl bg-white/90 px-3 py-1.5 text-right backdrop-blur">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">wall edition</p>
                      <p className="text-sm font-bold text-sky-700">{formatMonthYear(viewDate)}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-slate-500">
                  {WEEKDAYS.map((day) => (
                    <span key={day} className="py-2">
                      {day}
                    </span>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-1">
                  {monthDays.map((day) => {
                    const iso = day.key;
                    const isStart = normalizedStart === iso;
                    const isEnd = normalizedEnd === iso;
                    const inRange =
                      normalizedStart &&
                      normalizedEnd &&
                      iso > normalizedStart &&
                      iso < normalizedEnd;

                    const baseStyles = day.inCurrentMonth
                      ? "text-slate-800"
                      : "text-slate-400";
                    const activeStyles = isStart || isEnd ? "bg-sky-600 text-white shadow-md" : "";
                    const rangeStyles = inRange ? "bg-sky-100 text-sky-900" : "";

                    return (
                      <button
                        key={iso}
                        onClick={() => onDayClick(iso)}
                        className={`aspect-square rounded-md text-xs font-medium transition hover:bg-slate-100 ${baseStyles} ${activeStyles} ${rangeStyles}`}
                        aria-label={`Select ${day.date.toDateString()}`}
                      >
                        {day.date.getDate()}
                      </button>
                    );
                  })}
                </div>
              </section>

              <aside className="rounded-b-3xl border-t border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold">Notes</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Selected Range: <span className="font-medium">{formatRange(normalizedStart, normalizedEnd)}</span>
                </p>

                <div className="mt-4 space-y-3">
                  <label className="block text-sm font-medium text-slate-700">
                    Monthly Memo
                    <textarea
                      value={generalNotes}
                      onChange={(event) => setGeneralNotes(event.target.value)}
                      placeholder="General plans, reminders, or goals for this month..."
                      className="mt-2 h-20 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none ring-sky-500 transition focus:ring-2"
                    />
                  </label>

                  <label className="block text-sm font-medium text-slate-700">
                    Range-Specific Notes
                    <textarea
                      value={rangeNotes}
                      onChange={(event) => setRangeNotes(event.target.value)}
                      placeholder="Attach details to the currently selected date or range..."
                      className="mt-2 h-20 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none ring-sky-500 transition focus:ring-2"
                    />
                  </label>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={saveToStorage}
                    className="rounded-full bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
                  >
                    Save
                  </button>
                  <button
                    onClick={loadFromStorage}
                    className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
                  >
                    Load
                  </button>
                  <button
                    onClick={clearRange}
                    className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
                  >
                    Clear Selection
                  </button>
                  <button
                    onClick={() => {
                      setGeneralNotes("");
                      setRangeNotes("");
                    }}
                    className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                  >
                    Clear Notes
                  </button>
                </div>
                {saveMessage ? (
                  <p className="mt-2 text-xs font-medium text-slate-500">{saveMessage}</p>
                ) : null}

                <div className="mt-6 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                  <p className="font-semibold text-slate-700">Usage tip</p>
                  <p className="mt-1">
                    Click one day to set the start date, click another day to set the end date, and the in-between days are highlighted automatically.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
