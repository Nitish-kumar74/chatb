import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiLogOut, FiSettings, FiMessageCircle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { fetchConversations, fetchUsers } from "../services/chatApi.js";
import ThemeToggle from "./ThemeToggle.jsx";

const Avatar = ({ src, name, online, size = 44 }) => (
  <div className="relative shrink-0" style={{ width: size, height: size }}>
    <div
      className="rounded-full overflow-hidden bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-semibold"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span>{name?.[0]?.toUpperCase()}</span>
      )}
    </div>
    {online && (
      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white dark:border-[#0b0f19] rounded-full" />
    )}
  </div>
);

const Sidebar = ({ activeUserId, onSelectUser, onOpenSettings }) => {
  const { user, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadConversations = async () => {
    try {
      const { data } = await fetchConversations();
      setConversations(data.conversations);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }
      const { data } = await fetchUsers(query);
      setSearchResults(data.users);
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  const isOnline = (id) => onlineUsers.includes(id);

  const list = useMemo(() => {
    if (query.trim()) return searchResults.map((u) => ({ user: u, isSearch: true }));
    return conversations
      .map((c) => {
        const other = c.participants.find((p) => p._id !== user._id);
        return other ? { user: other, lastMessage: c.lastMessage, conversationId: c._id } : null;
      })
      .filter(Boolean);
  }, [query, searchResults, conversations, user._id]);

  return (
    <div className="w-full sm:w-80 h-full flex flex-col glass-card sm:rounded-none sm:rounded-l-2xl border-r border-white/10">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-200/50 dark:border-white/10">
        <div className="flex items-center gap-3">
          <Avatar src={user.avatar} name={user.name} size={40} />
          <div>
            <p className="font-semibold text-sm">{user.name}</p>
            <p className="text-xs text-emerald-500">Online</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={onOpenSettings}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
            title="Settings"
          >
            <FiSettings />
          </button>
          <button
            onClick={logout}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
            title="Logout"
          >
            <FiLogOut />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {loading ? (
          <div className="space-y-2 px-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-200/50 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center text-slate-400 text-sm mt-10 flex flex-col items-center gap-2">
            <FiMessageCircle className="text-3xl opacity-40" />
            {query ? "No users found" : "No conversations yet. Search to start one!"}
          </div>
        ) : (
          <AnimatePresence>
            {list.map(({ user: u, lastMessage, isSearch }) => (
              <motion.button
                key={u._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => onSelectUser(u)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl mb-1 transition-colors text-left ${
                  activeUserId === u._id
                    ? "bg-primary-500/15 dark:bg-primary-500/20"
                    : "hover:bg-slate-100 dark:hover:bg-white/5"
                }`}
              >
                <Avatar src={u.avatar} name={u.name} online={isOnline(u._id)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm truncate">{u.name}</p>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {isSearch
                      ? `@${u.username}`
                      : lastMessage?.message || (lastMessage?.image ? "📷 Photo" : "Say hello 👋")}
                  </p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
export { Avatar };
