import { memo, useState, useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import ConfirmInline from "./ConfirmInline";

const LLMResponse = memo(({ data, onConfirm, isLastMessage, onHeightChange }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const responseRef = useRef(null);

  useEffect(() => {
    if (isLastMessage && responseRef.current && onHeightChange) {
      onHeightChange();
    }
  }, [isLastMessage, isConfirmed, onHeightChange]);

  const handleConfirm = async () => {
    try {
      if (onConfirm) await onConfirm();
      setIsConfirmed(true);
    } catch (error) {
      console.error("Error confirming action:", error);
    }
  };

  const response = typeof data?.response === "object"
    ? data.response.response
    : data?.response;

  const displayText = (response || "").trim();
  const requiresConfirm = data.force_confirm && data.next === "confirm" && isLastMessage;
  const defaultText = requiresConfirm
    ? `Ready to execute **${data.tool}**. Please confirm below.`
    : "";

  return (
    <div ref={responseRef} className="space-y-1" style={{ whiteSpace: "pre-line" }}>
      <MessageBubble message={{ response: displayText || defaultText }} />
      {requiresConfirm && (
        <ConfirmInline data={data} confirmed={isConfirmed} onConfirm={handleConfirm} />
      )}
      {!requiresConfirm && data.tool && data.next === "confirm" && (
        <div className="ml-9 mt-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium
            text-emerald-700 dark:text-emerald-400
            bg-emerald-50 dark:bg-emerald-950/40
            border border-emerald-200 dark:border-emerald-800
            px-2.5 py-1 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              className="w-3 h-3" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            Ran <strong className="font-semibold">{data.tool}</strong>
          </span>
        </div>
      )}
    </div>
  );
});

LLMResponse.displayName = "LLMResponse";
export default LLMResponse;
