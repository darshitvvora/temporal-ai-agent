import { memo, useState } from "react";

const SpinnerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className="w-3.5 h-3.5 animate-spin" aria-hidden="true">
    <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
    <path d="M22 12a10 10 0 00-10-10" />
  </svg>
);

const ZapIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden="true">
    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>
);

const RenderValue = ({ value }) => {
  if (value === null || value === undefined)
    return <span className="italic text-zinc-400">—</span>;
  if (Array.isArray(value))
    return (
      <ol className="pl-4 list-decimal space-y-0.5 mt-0.5">
        {value.map((v, i) => <li key={i}><RenderValue value={v} /></li>)}
      </ol>
    );
  if (typeof value === "object")
    return (
      <ul className="pl-4 space-y-0.5 list-disc mt-0.5">
        {Object.entries(value).map(([k, v]) => (
          <li key={k} className="flex gap-1 flex-wrap">
            <span className="capitalize text-zinc-500 dark:text-zinc-400">{k}:</span>
            <RenderValue value={v} />
          </li>
        ))}
      </ul>
    );
  return <span className="text-zinc-800 dark:text-zinc-100 font-medium">{String(value)}</span>;
};

const ConfirmInline = memo(({ data, confirmed, onConfirm }) => {
  const { args = {}, tool } = data || {};
  const [showAll, setShowAll] = useState(false);
  const argEntries = Object.entries(args);
  const visibleEntries = !showAll && argEntries.length > 4 ? argEntries.slice(0, 4) : argEntries;

  if (confirmed) {
    return (
      <div className="ml-9 mt-1 animate-fade-in" role="status">
        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl
          bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800
          text-sm text-violet-700 dark:text-violet-300">
          <SpinnerIcon />
          <span>Running <strong>{tool ?? "tool"}</strong>…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-9 mt-1 animate-fade-in" role="group">
      <div className="rounded-xl border border-zinc-200 dark:border-[#1e2535]
        bg-white dark:bg-[#161b27] shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2.5
          bg-zinc-50 dark:bg-[#1a2030] border-b border-zinc-200 dark:border-[#1e2535]">
          <div className="flex items-center justify-center w-5 h-5 rounded-md
            bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400">
            <ZapIcon className="w-3 h-3" />
          </div>
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
            Ready to run{" "}
            <code className="px-1 py-0.5 rounded bg-violet-100 dark:bg-violet-950
              text-violet-700 dark:text-violet-300 font-mono text-[11px]">
              {tool ?? "unknown"}
            </code>
          </p>
        </div>

        {/* Args */}
        {argEntries.length > 0 && (
          <div className="px-3 py-2.5 text-xs text-zinc-600 dark:text-zinc-300 space-y-1.5">
            {visibleEntries.map(([k, v]) => (
              <div key={k} className="flex gap-1.5 flex-wrap">
                <span className="font-medium text-zinc-500 dark:text-zinc-400 capitalize">{k}:</span>
                <RenderValue value={v} />
              </div>
            ))}
            {argEntries.length > 4 && (
              <button onClick={() => setShowAll(!showAll)}
                className="text-violet-600 dark:text-violet-400 hover:text-violet-700 text-xs font-medium mt-0.5">
                {showAll ? "Show less" : `+${argEntries.length - 4} more`}
              </button>
            )}
          </div>
        )}

        {/* Action */}
        <div className="px-3 py-2.5 border-t border-zinc-100 dark:border-[#1e2535]
          bg-zinc-50 dark:bg-[#1a2030] flex justify-end">
          <button
            onClick={onConfirm}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onConfirm()}
            className="inline-flex items-center gap-1.5
              bg-violet-600 hover:bg-violet-700 text-white
              text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-sm
              transition-colors duration-150
              focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
            aria-label={`Confirm running ${tool}`}>
            <ZapIcon className="w-3.5 h-3.5" />
            Confirm & Run
          </button>
        </div>
      </div>
    </div>
  );
});

ConfirmInline.displayName = "ConfirmInline";
export default ConfirmInline;
