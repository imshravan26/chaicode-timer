import { Timer } from "./components/Timer";

import { ThemeToggle } from "./components/ThemeToggle";

export default function App() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 px-4 py-10 font-[family-name:var(--font-sans)]">
      <div className="w-full max-w-[360px] flex flex-col gap-0">
        {/* header */}
        <div className="flex items-center justify-between mb-8 px-1">
          <div>
            <h1
              className="text-xl text-wrap font-semibold tracking-tight text-orange-500 "
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              #Chaicode Timer
            </h1>
          </div>
          <ThemeToggle showLabels={false} />
        </div>

        {/* card */}
        <div className="w-full bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 px-8 py-10 shadow-sm transition-colors duration-300">
          <Timer />
        </div>
      </div>
    </main>
  );
}
