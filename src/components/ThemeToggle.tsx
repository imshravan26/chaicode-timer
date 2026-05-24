"use client";

import type { JSX } from "react";
import { useTheme, type Theme } from "./ThemeProvider";

// ─── Icons ────────────────────────────────────────────────────────────────────

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function SystemIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface ThemeOption {
  value: Theme;
  label: string;
  Icon: ({ className }: { className?: string }) => JSX.Element;
}

const OPTIONS: ThemeOption[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "system", label: "System", Icon: SystemIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
];

// Thumb slides: each segment = 32px wide, gap between = 0
const THUMB_TRANSLATE: Record<Theme, string> = {
  light: "translateX(0px)",
  system: "translateX(32px)",
  dark: "translateX(64px)",
};

// ─── Component ────────────────────────────────────────────────────────────────

interface ThemeToggleProps {
  /** Show text labels below icons. @default false */
  showLabels?: boolean;
  className?: string;
}

export function ThemeToggle({
  showLabels = false,
  className = "",
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`inline-flex flex-col items-center gap-1 ${className}`}>
      {/* Track — h-7 (28px), total width = 3 × 32px + 2 × padding(3px) = 102px */}
      <div
        role="radiogroup"
        aria-label="Theme"
        className="relative flex items-center h-7 w-[102px] rounded-full p-[3px] bg-black/10 dark:bg-white/10 ring-1 ring-black/5 dark:ring-white/10 shadow-inner"
      >
        {/* Thumb */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-[3px] h-[22px] w-7 rounded-full bg-white dark:bg-zinc-700 shadow ring-1 ring-black/5 dark:ring-white/10"
          style={{
            transform: THUMB_TRANSLATE[theme],
            transition: "transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        />

        {OPTIONS.map(({ value, label, Icon }) => {
          const active = theme === value;
          return (
            <button
              key={value}
              role="radio"
              aria-checked={active}
              aria-label={label}
              onClick={() => setTheme(value)}
              className="relative z-10 flex items-center justify-center h-[22px] w-8 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Icon
                className={`h-[13px] w-[13px] transition-colors duration-200 ${
                  active
                    ? "text-zinc-800 dark:text-zinc-100"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Optional labels */}
      {showLabels && (
        <div className="flex w-[102px]">
          {OPTIONS.map(({ value, label }) => (
            <span
              key={value}
              className={`flex-1 text-center text-[9px] font-medium tracking-wide select-none transition-colors duration-200 ${
                theme === value
                  ? "text-zinc-700 dark:text-zinc-300"
                  : "text-zinc-400 dark:text-zinc-600"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
