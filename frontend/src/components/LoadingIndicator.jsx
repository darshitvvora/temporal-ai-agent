import { memo } from "react";

const LoadingIndicator = memo(() => (
  <div className="flex items-start gap-2 px-1 py-1" role="status" aria-label="Loading">
    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-950
      border border-violet-200 dark:border-violet-800
      flex items-center justify-center mt-0.5">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" aria-hidden="true">
        <rect width="18" height="10" x="3" y="11" rx="2" />
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v4" />
      </svg>
    </div>
    <div className="flex items-center gap-1 bg-white dark:bg-[#161b27]
      border border-zinc-200 dark:border-[#1e2535]
      rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="block w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500"
          style={{ animation: "bounce-dot 1.2s infinite ease-in-out", animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </div>
    <span className="sr-only">Loading...</span>
  </div>
));

LoadingIndicator.displayName = "LoadingIndicator";
export default LoadingIndicator;
