import { memo } from "react";

const AgentAvatar = () => (
  <div className="flex-shrink-0 w-7 h-7 rounded-full
    bg-violet-100 dark:bg-violet-950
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
);

const MessageBubble = memo(({ message, fallback = "", isUser = false }) => {
  const displayText = message.response?.trim() ? message.response : fallback;

  if (!displayText || displayText.startsWith("###")) return null;

  const renderContent = (text) => {
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const imageParts = text.split(imageRegex);

    return imageParts.map((part, i) => {
      if (i > 0 && (i - 2) % 3 === 0) {
        return (
          <img key={i} src={part} alt={imageParts[i - 1]}
            className="max-w-full h-auto rounded-lg mt-2 mb-1 border border-zinc-200 dark:border-zinc-700"
            style={{ maxHeight: "220px" }} loading="lazy" />
        );
      }
      if (i > 0 && (i - 1) % 3 === 0) return null;

      return part.split(urlRegex).map((chunk, j) =>
        urlRegex.test(chunk) ? (
          <a key={`${i}-${j}`} href={chunk} target="_blank" rel="noopener noreferrer"
            className={`underline underline-offset-2 ${
              isUser
                ? "text-violet-200 hover:text-white"
                : "text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300"
            }`}>
            {chunk}
          </a>
        ) : chunk
      );
    }).filter(Boolean);
  };

  return (
    <div className={`flex w-full mb-0.5 animate-fade-in ${isUser ? "justify-end" : "justify-start"}`}
      role="article" aria-label={`${isUser ? "User" : "Agent"} message`}>
      {!isUser && <div className="mr-2"><AgentAvatar /></div>}
      <div className={`
        relative max-w-[78%] px-4 py-2.5 text-sm leading-relaxed break-words
        ${isUser
          ? "bg-violet-600 text-white rounded-2xl rounded-br-sm shadow-sm"
          : "bg-white dark:bg-[#161b27] text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-[#1e2535] rounded-2xl rounded-bl-sm shadow-sm"
        }
      `}>
        {renderContent(displayText)}
      </div>
    </div>
  );
});

MessageBubble.displayName = "MessageBubble";
export default MessageBubble;
