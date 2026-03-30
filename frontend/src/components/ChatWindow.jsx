import React, { memo, useCallback } from "react";
import LLMResponse from "./LLMResponse";
import MessageBubble from "./MessageBubble";
import LoadingIndicator from "./LoadingIndicator";

class ChatErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ChatWindow error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center p-6 rounded-xl border border-zinc-200 dark:border-[#1e2535]
            bg-white dark:bg-[#161b27] max-w-sm">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Something went wrong. Please terminate the workflow and try again.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const safeParse = (str) => {
  try { return typeof str === "string" ? JSON.parse(str) : str; }
  catch (e) { console.error("safeParse error:", e); return str; }
};

const Message = memo(({ msg, isLastMessage, onConfirm, onContentChange }) => {
  const { actor, response } = msg;
  if (actor === "user") return <MessageBubble message={{ response }} isUser />;
  if (actor === "agent") {
    const data = safeParse(response);
    return (
      <LLMResponse
        data={data}
        onConfirm={onConfirm}
        isLastMessage={isLastMessage}
        onHeightChange={onContentChange}
      />
    );
  }
  return null;
});
Message.displayName = "Message";

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center h-full gap-4 py-16 animate-fade-in">
    <div className="w-14 h-14 rounded-2xl
      bg-violet-100 dark:bg-violet-950
      border border-violet-200 dark:border-violet-800
      flex items-center justify-center">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-7 h-7 text-violet-600 dark:text-violet-400" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </div>
    <div className="text-center">
      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">How can I help you?</p>
      <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Type a message below to get started</p>
    </div>
  </div>
);

const ChatWindow = memo(({ conversation, loading, onConfirm, onContentChange }) => {
  const validateConversation = useCallback((conv) => {
    if (!Array.isArray(conv)) { console.error("Expected array, got:", conv); return []; }
    return conv;
  }, []);

  const filtered = validateConversation(conversation).filter(
    ({ actor }) => actor === "user" || actor === "agent"
  );

  return (
    <ChatErrorBoundary>
      <div className="flex-grow flex flex-col min-h-0">
        {filtered.length === 0 && !loading ? (
          <EmptyState />
        ) : (
          <div className="flex-grow flex flex-col justify-end space-y-2">
            {filtered.map((msg, idx) => (
              <Message
                key={`${msg.actor}-${idx}-${typeof msg.response === "string" ? msg.response : msg.response?.response}`}
                msg={msg}
                isLastMessage={idx === filtered.length - 1}
                onConfirm={onConfirm}
                onContentChange={onContentChange}
              />
            ))}
            {loading && <LoadingIndicator />}
          </div>
        )}
      </div>
    </ChatErrorBoundary>
  );
});

ChatWindow.displayName = "ChatWindow";
export default ChatWindow;
