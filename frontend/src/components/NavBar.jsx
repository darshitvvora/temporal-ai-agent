import { memo } from "react";

const BotIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
    className="w-4 h-4" aria-hidden="true">
    <rect width="18" height="10" x="3" y="11" rx="2" />
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v4" />
    <line x1="8" x2="8" y1="16" y2="16" />
    <line x1="16" x2="16" y1="16" y2="16" />
  </svg>
);

const NavBar = memo(({ title }) => (
  <header
    className="fixed top-0 left-0 w-full z-20
      bg-white/80 dark:bg-[#0f1117]/80
      backdrop-blur-md border-b border-zinc-200 dark:border-[#1e2535]"
    role="banner"
  >
    <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg
        bg-violet-600 text-white shadow-sm flex-shrink-0">
        <BotIcon />
      </div>
      <div className="flex flex-col min-w-0">
        <h1 className="text-sm font-semibold leading-none text-zinc-900 dark:text-zinc-100 font-heading truncate">
          {title}
        </h1>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          Powered by Temporal
        </span>
      </div>
      <div className="ml-auto flex items-center gap-1.5 flex-shrink-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Live
        </span>
      </div>
    </div>
  </header>
));

NavBar.displayName = "NavBar";
export default NavBar;
