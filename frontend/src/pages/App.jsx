import React, { useEffect, useState, useRef, useCallback } from "react";
import NavBar from "../components/NavBar";
import ChatWindow from "../components/ChatWindow";
import { apiService } from "../services/api";

const POLL_INTERVAL = 600;
const INITIAL_ERROR_STATE = { visible: false, message: "" };
const DEBOUNCE_DELAY = 300;
const CONVERSATION_FETCH_ERROR_DELAY_MS = 10000;
const CONVERSATION_FETCH_ERROR_THRESHOLD = Math.ceil(
  CONVERSATION_FETCH_ERROR_DELAY_MS / POLL_INTERVAL
);

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const h = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(h);
  }, [value, delay]);
  return debouncedValue;
}

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className="w-4 h-4" aria-hidden="true">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

export default function App() {
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const pollingRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const errorTimerRef = useRef(null);
  const fetchErrorCountRef = useRef(0);

  const [conversation, setConversation] = useState([]);
  const [lastMessage, setLastMessage] = useState(null);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(INITIAL_ERROR_STATE);
  const [done, setDone] = useState(true);

  useDebounce(userInput, DEBOUNCE_DELAY);

  const handleError = useCallback((err, context) => {
    console.error(`${context}:`, err);
    const isFetchError =
      context === "fetching conversation" && (err.status === 404 || err.status === 408);

    if (isFetchError) {
      if (err.status === 404) {
        fetchErrorCountRef.current += 1;
        if (fetchErrorCountRef.current < CONVERSATION_FETCH_ERROR_THRESHOLD) return;
      } else {
        fetchErrorCountRef.current = CONVERSATION_FETCH_ERROR_THRESHOLD;
      }
    } else {
      fetchErrorCountRef.current = 0;
    }

    const msg = isFetchError
      ? "Error fetching conversation. Retrying..."
      : `Error ${context.toLowerCase()}. Please try again.`;

    setError((prev) => {
      if (prev.visible && prev.message === msg) return prev;
      return { visible: true, message: msg };
    });

    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    if (!isFetchError) {
      errorTimerRef.current = setTimeout(() => setError(INITIAL_ERROR_STATE), 3000);
    }
  }, []);

  const clearErrorOnSuccess = useCallback(() => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    fetchErrorCountRef.current = 0;
    setError(INITIAL_ERROR_STATE);
  }, []);

  const fetchConversationHistory = useCallback(async () => {
    try {
      const data = await apiService.getConversationHistory();
      const msgs = data.messages || [];
      setConversation((prev) =>
        JSON.stringify(prev) !== JSON.stringify(msgs) ? msgs : prev
      );
      if (msgs.length > 0) {
        const last = msgs[msgs.length - 1];
        setLoading(last.actor !== "agent");
        setDone(last.response.next === "done");
        setLastMessage((prev) =>
          !prev || last.response.response !== prev.response.response ? last : prev
        );
      } else {
        setLoading(false);
        setDone(true);
        setLastMessage(null);
      }
      clearErrorOnSuccess();
    } catch (err) {
      handleError(err, "fetching conversation");
    }
  }, [handleError, clearErrorOnSuccess]);

  useEffect(() => {
    pollingRef.current = setInterval(fetchConversationHistory, POLL_INTERVAL);
    return () => clearInterval(pollingRef.current);
  }, [fetchConversationHistory]);

  const scrollToBottom = useCallback(() => {
    if (!containerRef.current) return;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
      scrollTimeoutRef.current = null;
    }, 100);
  }, []);

  useEffect(() => { if (lastMessage) scrollToBottom(); }, [lastMessage, scrollToBottom]);
  useEffect(() => {
    if (inputRef.current && !loading && !done) inputRef.current.focus();
    return () => { if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current); };
  }, [loading, done]);

  const handleSendMessage = async () => {
    const text = userInput.trim();
    if (!text) return;
    try {
      setLoading(true);
      setError(INITIAL_ERROR_STATE);
      await apiService.sendMessage(text);
      setUserInput("");
    } catch (err) {
      handleError(err, "sending message");
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError(INITIAL_ERROR_STATE);
      await apiService.confirm();
    } catch (err) {
      handleError(err, "confirming action");
      setLoading(false);
    }
  };

  const handleStartNewChat = async () => {
    try {
      setError(INITIAL_ERROR_STATE);
      setLoading(true);
      await apiService.startWorkflow();
      setConversation([]);
      setLastMessage(null);
    } catch (err) {
      handleError(err, "starting new chat");
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = loading || done;
  const canSend = !isDisabled && userInput.trim().length > 0;

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-[#0f1117]">
      <NavBar title="Temporal AI Agent" />

      {/* Error toast — disabled */}
      {/* {error.visible && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 animate-slide-up"
          role="alert">
          <div className="flex items-center gap-2 bg-red-600 text-white text-xs font-medium
            px-4 py-2.5 rounded-xl shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
            {error.message}
          </div>
        </div>
      )} */}

      {/* Chat area */}
      <main className="flex-1 flex justify-center overflow-hidden pt-14 pb-[96px]">
        <div className="w-full max-w-2xl flex flex-col h-full">
          <div ref={containerRef}
            className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6">
            <ChatWindow
              conversation={conversation}
              loading={loading}
              onConfirm={handleConfirm}
              onContentChange={scrollToBottom}
            />
            {done && conversation.length > 0 && (
              <div className="flex items-center gap-3 my-6 animate-fade-in">
                <div className="flex-1 h-px bg-zinc-200 dark:bg-[#1e2535]" />
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium px-2">
                  Conversation ended
                </span>
                <div className="flex-1 h-px bg-zinc-200 dark:bg-[#1e2535]" />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom input bar */}
      <div className="fixed bottom-0 left-0 right-0 z-10
        bg-white/80 dark:bg-[#0f1117]/80
        backdrop-blur-md border-t border-zinc-200 dark:border-[#1e2535]">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-2">
          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="flex items-center gap-2">
            <div className={`flex-1 flex items-center rounded-xl border shadow-sm
              transition-all duration-150
              ${isDisabled
                ? "bg-zinc-100 dark:bg-[#161b27] border-zinc-200 dark:border-[#1e2535] opacity-60"
                : "bg-white dark:bg-[#161b27] border-zinc-300 dark:border-[#2a3347] focus-within:border-violet-500 dark:focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/20"
              }`}>
              <input
                ref={inputRef}
                type="text"
                className="flex-1 bg-transparent px-4 py-2.5 text-sm
                  text-zinc-900 dark:text-zinc-100
                  placeholder:text-zinc-400 dark:placeholder:text-zinc-500
                  focus:outline-none disabled:cursor-not-allowed"
                placeholder={isDisabled ? "Waiting…" : "Type a message…"}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={isDisabled}
                aria-label="Type your message"
              />
            </div>
            <button
              type="submit"
              disabled={!canSend}
              className={`flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl
                transition-all duration-150
                focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2
                ${canSend
                  ? "bg-violet-600 hover:bg-violet-700 text-white shadow-sm"
                  : "bg-zinc-200 dark:bg-[#1e2535] text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
                }`}
              aria-label="Send message">
              <SendIcon />
            </button>
          </form>

          <div className="flex items-center justify-between px-0.5">
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 h-4">
              {loading ? "Agent is thinking…" : done && conversation.length > 0 ? "Chat ended" : ""}
            </p>
            <button
              onClick={handleStartNewChat}
              disabled={!done}
              className={`text-[11px] font-medium transition-colors duration-150
                ${done
                  ? "text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300"
                  : "text-zinc-300 dark:text-zinc-700 cursor-not-allowed"
                }`}
              aria-label="Start new chat">
              + New chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
