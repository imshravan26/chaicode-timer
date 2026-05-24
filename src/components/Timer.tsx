import { useState, useEffect, useRef, useCallback } from "react";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function pad(n: number): string {
  return String(Math.max(0, n)).padStart(2, "0");
}

function fmtMs(ms: number) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return { m: pad(Math.floor(t / 60)), s: pad(t % 60) };
}

// ─── SVG ring constants ───────────────────────────────────────────────────────

const R = 110;
const CX = 130;
const CY = 130;
const CIRC = 2 * Math.PI * R;

// ─── Types ────────────────────────────────────────────────────────────────────

type TimerState = "idle" | "running" | "paused" | "done";

// ─── ArrowInput ───────────────────────────────────────────────────────────────

interface ArrowInputProps {
  value: number;
  onChange: (v: number) => void;
  max: number;
  label: string;
}

function ArrowInput({ value, onChange, max, label }: ArrowInputProps) {
  const inc = () => onChange(value >= max ? 0 : value + 1);
  const dec = () => onChange(value <= 0 ? max : value - 1);

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <button
        onClick={inc}
        aria-label={`Increase ${label}`}
        className="w-8 h-8 flex items-center justify-center rounded-full text-zinc-400 dark:text-zinc-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-all duration-150 active:scale-90"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 15l-6-6-6 6" />
        </svg>
      </button>

      <div className="flex flex-col items-center gap-0.5">
        <span className="text-5xl font-light tabular-nums leading-none tracking-tight text-zinc-800 dark:text-zinc-100 transition-all duration-150">
          {pad(value)}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-medium">
          {label}
        </span>
      </div>

      <button
        onClick={dec}
        aria-label={`Decrease ${label}`}
        className="w-8 h-8 flex items-center justify-center rounded-full text-zinc-400 dark:text-zinc-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-all duration-150 active:scale-90"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
}

// ─── Timer ────────────────────────────────────────────────────────────────────

export function Timer() {
  const [totalMs, setTotalMs] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [state, setState] = useState<TimerState>("idle");
  const [inputM, setInputM] = useState(0);
  const [inputS, setInputS] = useState(0);

  const endTimeRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null); // when current run segment started
  const elapsedBaseRef = useRef(0); // elapsed accumulated before this segment
  const rafRef = useRef<number | null>(null);

  const tick = useCallback(() => {
    const now = Date.now();
    const left =
      endTimeRef.current !== null
        ? Math.max(0, endTimeRef.current - now)
        : remaining;
    const el =
      startedAtRef.current !== null
        ? elapsedBaseRef.current + (now - startedAtRef.current)
        : elapsedBaseRef.current;

    setRemaining(left);
    setElapsed(el);

    if (left === 0) {
      setState("done");
      endTimeRef.current = null;
      startedAtRef.current = null;
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startWith = useCallback(
    (ms: number) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setTotalMs(ms);
      setRemaining(ms);
      setElapsed(0);
      endTimeRef.current = Date.now() + ms;
      startedAtRef.current = Date.now();
      elapsedBaseRef.current = 0;
      setState("running");
      rafRef.current = requestAnimationFrame(tick);
    },
    [tick],
  );

  const pause = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    // accumulate elapsed so far
    if (startedAtRef.current !== null) {
      elapsedBaseRef.current += Date.now() - startedAtRef.current;
      startedAtRef.current = null;
    }
    endTimeRef.current = null;
    setState("paused");
  }, []);

  const resume = useCallback(() => {
    endTimeRef.current = Date.now() + remaining;
    startedAtRef.current = Date.now();
    setState("running");
    rafRef.current = requestAnimationFrame(tick);
  }, [remaining, tick]);

  const reset = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    endTimeRef.current = null;
    startedAtRef.current = null;
    elapsedBaseRef.current = 0;
    setTotalMs(0);
    setRemaining(0);
    setElapsed(0);
    setState("idle");
    setInputM(0);
    setInputS(0);
  }, []);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleStart = useCallback(() => {
    const ms = (inputM * 60 + inputS) * 1000;
    if (ms > 0) startWith(ms);
  }, [inputM, inputS, startWith]);

  // ── derived ──
  const isIdle = state === "idle";
  const isRunning = state === "running";
  const isDone = state === "done";
  const progress = totalMs > 0 ? remaining / totalMs : 1; // 1 = full, 0 = empty
  const ringOffset = CIRC * (1 - progress); // dash offset
  const elFmt = fmtMs(elapsed);
  const rmFmt = fmtMs(remaining);

  const PRESETS = [5, 10, 15, 25, 30];

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* ── Ring ── */}
      <div className="relative flex items-center justify-center">
        <svg width="260" height="260" viewBox="0 0 260 260" aria-hidden>
          {/* track */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            strokeWidth="4"
            className="stroke-zinc-100 dark:stroke-zinc-800"
          />
          {/* orange arc — drains clockwise from top */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            stroke={isDone ? "#d4d4d8" : "#f97316"}
            strokeDasharray={CIRC}
            strokeDashoffset={ringOffset}
            transform={`rotate(-90 ${CX} ${CY})`}
            style={{
              transition: "stroke-dashoffset 0.35s linear, stroke 0.5s ease",
            }}
          />
        </svg>

        {/* centre */}
        <div className="absolute flex flex-col items-center justify-center">
          {isIdle ? (
            /* arrow inputs */
            <div className="flex items-center gap-3">
              <ArrowInput
                value={inputM}
                onChange={setInputM}
                max={99}
                label="min"
              />
              <span className="text-3xl font-extralight text-zinc-300 dark:text-zinc-600 mt-2">
                :
              </span>
              <ArrowInput
                value={inputS}
                onChange={setInputS}
                max={59}
                label="sec"
              />
            </div>
          ) : (
            /* elapsed display */
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-medium">
                {isDone ? "done" : isRunning ? "elapsed" : "paused"}
              </span>
              <span className="text-6xl font-light tabular-nums tracking-tight leading-none text-zinc-800 dark:text-zinc-100">
                {elFmt.m}:{elFmt.s}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Remaining (below ring) ── */}
      {!isIdle && (
        <div
          className={`flex flex-col items-center gap-0.5 transition-all duration-500 ${
            isDone ? "opacity-30" : "opacity-100"
          }`}
        >
          <span className="text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-medium">
            remaining
          </span>
          <span className="text-3xl font-light tabular-nums tracking-tight text-zinc-600 dark:text-zinc-300">
            {rmFmt.m}:{rmFmt.s}
          </span>
        </div>
      )}

      {/* ── Presets ── */}
      {isIdle && (
        <div className="flex gap-2 flex-wrap justify-center">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => startWith(p * 60 * 1000)}
              className="px-3 py-1 text-xs font-medium rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-orange-300 hover:text-orange-500 dark:hover:border-orange-700 dark:hover:text-orange-400 transition-all duration-200"
            >
              {p}m
            </button>
          ))}
        </div>
      )}

      {/* ── Buttons ── */}
      <div className="flex gap-3 w-full">
        {isIdle && (
          <button
            onClick={handleStart}
            disabled={inputM === 0 && inputS === 0}
            className="flex-1 h-12 rounded-full bg-orange-500 hover:bg-orange-600 active:scale-[0.97] disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-medium tracking-wide transition-all duration-200 shadow-sm shadow-orange-200 dark:shadow-orange-900/20"
          >
            Start
          </button>
        )}

        {!isIdle && !isDone && (
          <>
            <button
              onClick={isRunning ? pause : resume}
              className="flex-1 h-12 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-medium tracking-wide hover:bg-zinc-50 dark:hover:bg-zinc-800/60 active:scale-[0.97] transition-all duration-200"
            >
              {isRunning ? "Pause" : "Resume"}
            </button>
            <button
              onClick={reset}
              className="flex-1 h-12 rounded-full bg-orange-500 hover:bg-orange-600 active:scale-[0.97] text-white text-sm font-medium tracking-wide transition-all duration-200 shadow-sm shadow-orange-200 dark:shadow-orange-900/20"
            >
              Cancel
            </button>
          </>
        )}

        {isDone && (
          <button
            onClick={reset}
            className="flex-1 h-12 rounded-full bg-orange-500 hover:bg-orange-600 active:scale-[0.97] text-white text-sm font-medium tracking-wide transition-all duration-200 shadow-sm shadow-orange-200 dark:shadow-orange-900/20"
          >
            New timer
          </button>
        )}
      </div>
    </div>
  );
}
