import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import EmojiPicker from "emoji-picker-react";
import toast from "react-hot-toast";
import {
  FiSend,
  FiPaperclip,
  FiSmile,
  FiX,
  FiMessageCircle,
  FiPhone,
  FiVideo,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { fetchMessages, sendMessage as sendMessageApi, editMessage, deleteMessage, reactToMessage } from "../services/chatApi.js";
import { Avatar } from "./Sidebar.jsx";
import MessageBubble from "./MessageBubble.jsx";
import TypingIndicator from "./TypingIndicator.jsx";

const ChatWindow = ({ activeUser, onBack }) => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  const isOnline = onlineUsers.includes(activeUser._id);

  // Load conversation history whenever the active user changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setMessages([]);
    fetchMessages(activeUser._id).then(({ data }) => {
      if (!cancelled) {
        setMessages(data.messages);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeUser._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // --- Socket event listeners ---
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      if (msg.sender._id === activeUser._id) {
        setMessages((prev) => [...prev, msg]);
        socket.emit("messageSeen", { senderId: activeUser._id });
      }
    };
    const handleTyping = ({ userId }) => userId === activeUser._id && setIsTyping(true);
    const handleStopTyping = ({ userId }) => userId === activeUser._id && setIsTyping(false);
    const handleEdited = (msg) => {
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? msg : m)));
    };
    const handleDeleted = ({ id }) => {
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, deleted: true } : m)));
    };
    const handleReaction = (msg) => {
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? msg : m)));
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("userTyping", handleTyping);
    socket.on("userStopTyping", handleStopTyping);
    socket.on("messageEdited", handleEdited);
    socket.on("messageDeleted", handleDeleted);
    socket.on("messageReaction", handleReaction);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("userTyping", handleTyping);
      socket.off("userStopTyping", handleStopTyping);
      socket.off("messageEdited", handleEdited);
      socket.off("messageDeleted", handleDeleted);
      socket.off("messageReaction", handleReaction);
    };
  }, [socket, activeUser._id]);

  const emitTyping = useCallback(() => {
    if (!socket) return;
    socket.emit("typing", { receiverId: activeUser._id });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stopTyping", { receiverId: activeUser._id });
    }, 1500);
  }, [socket, activeUser._id]);

  const handleFileSelect = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setFilePreview(URL.createObjectURL(f));
  };

  const clearComposer = () => {
    setText("");
    setReplyTo(null);
    setEditingId(null);
    setFile(null);
    setFilePreview(null);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;

    if (editingId) {
      try {
        const { data } = await editMessage(editingId, text.trim());
        setMessages((prev) => prev.map((m) => (m._id === editingId ? data.message : m)));
      } catch {
        toast.error("Failed to edit message");
      }
      clearComposer();
      return;
    }

    try {
      let payload, isFormData;
      if (file) {
        payload = new FormData();
        payload.append("message", text.trim());
        payload.append("image", file);
        if (replyTo) payload.append("replyTo", replyTo._id);
        isFormData = true;
      } else {
        payload = { message: text.trim(), replyTo: replyTo?._id };
      }

      const { data } = await sendMessageApi(activeUser._id, payload, isFormData);
      setMessages((prev) => [...prev, data.message]);
      socket?.emit("stopTyping", { receiverId: activeUser._id });
    } catch {
      toast.error("Failed to send message");
    }
    clearComposer();
  };

  const handleDelete = async (id) => {
    try {
      await deleteMessage(id);
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, deleted: true } : m)));
    } catch {
      toast.error("Failed to delete message");
    }
  };

  const handleReact = async (id, emoji) => {
    try {
      const { data } = await reactToMessage(id, emoji);
      setMessages((prev) => prev.map((m) => (m._id === id ? data.message : m)));
    } catch {
      toast.error("Failed to react");
    }
  };

  const startEdit = (msg) => {
    setEditingId(msg._id);
    setText(msg.message);
  };

  return (
    <div className="flex-1 flex flex-col h-full glass-card sm:rounded-none sm:rounded-r-2xl overflow-hidden">
      {/* Header */}
      <div className="p-3.5 flex items-center justify-between border-b border-slate-200/50 dark:border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button onClick={onBack} className="sm:hidden text-xl mr-1">
              ←
            </button>
          )}
          <Avatar src={activeUser.avatar} name={activeUser.name} online={isOnline} />
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{activeUser.name}</p>
            <p className="text-xs text-slate-400 truncate">
              {isTyping ? (
                <span className="text-primary-500">typing...</span>
              ) : isOnline ? (
                "Online"
              ) : (
                "Offline"
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => toast("Voice/video calling isn't wired up in this build yet.")}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-500"
          >
            <FiPhone size={15} />
          </button>
          <button
            onClick={() => toast("Voice/video calling isn't wired up in this build yet.")}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-500"
          >
            <FiVideo size={15} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className={`h-10 rounded-2xl bg-slate-200/50 dark:bg-white/5 animate-pulse ${
                  i % 2 === 0 ? "w-1/2 ml-auto" : "w-2/5"
                }`}
              />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
            <FiMessageCircle className="text-4xl opacity-40" />
            <p className="text-sm">Say hello to {activeUser.name.split(" ")[0]} 👋</p>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble
                key={msg._id}
                msg={msg}
                isOwn={msg.sender._id === user._id}
                onReply={setReplyTo}
                onEdit={startEdit}
                onDelete={handleDelete}
                onReact={handleReact}
              />
            ))}
            <AnimatePresence>
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <TypingIndicator />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Reply / edit preview */}
      {(replyTo || editingId) && (
        <div className="px-4 py-2 flex items-center justify-between bg-slate-100 dark:bg-white/5 border-t border-slate-200/50 dark:border-white/10">
          <p className="text-xs text-slate-500 truncate">
            {editingId ? "Editing message" : `Replying to: ${replyTo.message?.slice(0, 60) || "attachment"}`}
          </p>
          <button onClick={clearComposer} className="text-slate-400 hover:text-slate-600">
            <FiX size={14} />
          </button>
        </div>
      )}

      {filePreview && (
        <div className="px-4 py-2 border-t border-slate-200/50 dark:border-white/10 flex items-center gap-2">
          <img src={filePreview} alt="preview" className="w-14 h-14 rounded-lg object-cover" />
          <button
            onClick={() => {
              setFile(null);
              setFilePreview(null);
            }}
            className="text-slate-400 hover:text-slate-600"
          >
            <FiX size={16} />
          </button>
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200/50 dark:border-white/10 relative">
        {showEmoji && (
          <div className="absolute bottom-16 left-3 z-20">
            <EmojiPicker
              onEmojiClick={(e) => setText((t) => t + e.emoji)}
              theme="auto"
              lazyLoadEmojis
            />
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,.pdf"
            className="hidden"
            onChange={handleFileSelect}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-500"
          >
            <FiPaperclip size={16} />
          </button>
          <button
            type="button"
            onClick={() => setShowEmoji((s) => !s)}
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-500"
          >
            <FiSmile size={16} />
          </button>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              emitTyping();
            }}
            placeholder="Type a message..."
            className="input-field flex-1"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="submit"
            disabled={!text.trim() && !file}
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-gradient-to-br from-primary-500 to-accent-500 text-white shadow-glow disabled:opacity-40"
          >
            <FiSend size={16} />
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
