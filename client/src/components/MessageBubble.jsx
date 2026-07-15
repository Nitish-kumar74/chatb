import { useState } from "react";
import { motion } from "framer-motion";
import { FiCornerUpLeft, FiEdit2, FiTrash2, FiCheck, FiCopy } from "react-icons/fi";
import { BsCheckAll } from "react-icons/bs";
import toast from "react-hot-toast";

const QUICK_REACTIONS = ["❤️", "😂", "👍", "😮", "😢", "🔥"];

const MessageBubble = ({ msg, isOwn, onReply, onEdit, onDelete, onReact }) => {
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const time = new Date(msg.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const copyText = () => {
    navigator.clipboard.writeText(msg.message);
    toast.success("Copied");
  };

  if (msg.deleted) {
    return (
      <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-2`}>
        <div className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 italic text-sm">
          This message was deleted
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-2 group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowReactions(false);
      }}
    >
      <div className={`flex items-end gap-1.5 max-w-[75%] ${isOwn ? "flex-row-reverse" : ""}`}>
        <div className="relative">
          {msg.replyTo && (
            <div className="text-xs opacity-70 border-l-2 border-primary-400 pl-2 mb-1 truncate max-w-[220px]">
              {msg.replyTo.message || "Attachment"}
            </div>
          )}

          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
              isOwn
                ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-md"
                : "bg-white dark:bg-white/10 text-slate-800 dark:text-slate-100 rounded-bl-md shadow-sm"
            }`}
          >
            {msg.image && (
              <img
                src={msg.image}
                alt="attachment"
                className="rounded-lg mb-1.5 max-w-full max-h-64 object-cover"
              />
            )}
            {msg.message && <p>{msg.message}</p>}
            <div
              className={`flex items-center gap-1 mt-1 text-[10px] ${
                isOwn ? "text-white/70 justify-end" : "text-slate-400"
              }`}
            >
              {msg.edited && <span>edited</span>}
              <span>{time}</span>
              {isOwn &&
                (msg.seen ? (
                  <BsCheckAll className="text-sky-300" />
                ) : msg.delivered ? (
                  <BsCheckAll />
                ) : (
                  <FiCheck />
                ))}
            </div>
          </div>

          {msg.reactions?.length > 0 && (
            <div className="flex gap-0.5 mt-0.5 flex-wrap">
              {msg.reactions.map((r, i) => (
                <span key={i} className="text-xs bg-white dark:bg-white/10 rounded-full px-1.5 shadow-sm">
                  {r.emoji}
                </span>
              ))}
            </div>
          )}

          {showReactions && (
            <div
              className={`absolute -top-9 ${
                isOwn ? "right-0" : "left-0"
              } flex gap-1 bg-white dark:bg-slate-800 rounded-full px-2 py-1 shadow-lg z-10`}
            >
              {QUICK_REACTIONS.map((e) => (
                <button
                  key={e}
                  onClick={() => {
                    onReact(msg._id, e);
                    setShowReactions(false);
                  }}
                  className="hover:scale-125 transition-transform text-sm"
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        {showActions && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setShowReactions((s) => !s)}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400"
              title="React"
            >
              😊
            </button>
            <button
              onClick={() => onReply(msg)}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400"
              title="Reply"
            >
              <FiCornerUpLeft size={14} />
            </button>
            {msg.message && (
              <button
                onClick={copyText}
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400"
                title="Copy"
              >
                <FiCopy size={14} />
              </button>
            )}
            {isOwn && msg.message && (
              <button
                onClick={() => onEdit(msg)}
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400"
                title="Edit"
              >
                <FiEdit2 size={14} />
              </button>
            )}
            {isOwn && (
              <button
                onClick={() => onDelete(msg._id)}
                className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-500/10 text-red-400"
                title="Delete"
              >
                <FiTrash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
