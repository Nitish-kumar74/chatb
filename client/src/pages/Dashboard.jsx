import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiMessageCircle } from "react-icons/fi";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";

const Dashboard = () => {
  const [activeUser, setActiveUser] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="h-screen w-screen p-0 sm:p-6 animated-gradient-bg">
      <div className="h-full sm:max-w-6xl sm:mx-auto flex rounded-none sm:rounded-2xl overflow-hidden shadow-2xl">
        <div className={`${activeUser ? "hidden sm:flex" : "flex"} w-full sm:w-auto`}>
          <Sidebar
            activeUserId={activeUser?._id}
            onSelectUser={setActiveUser}
            onOpenSettings={() => navigate("/settings")}
          />
        </div>

        <div className={`${activeUser ? "flex" : "hidden sm:flex"} flex-1`}>
          {activeUser ? (
            <ChatWindow activeUser={activeUser} onBack={() => setActiveUser(null)} />
          ) : (
            <div className="hidden sm:flex flex-1 flex-col items-center justify-center glass-card rounded-r-2xl text-white/80 gap-3">
              <FiMessageCircle className="text-5xl opacity-60" />
              <p>Select a conversation or search for someone to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
