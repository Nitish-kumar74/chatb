import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import AuthBackground from "../components/AuthBackground.jsx";

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center relative text-white">
    <AuthBackground />
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center glass-card p-10"
    >
      <h1 className="text-6xl font-bold mb-2">404</h1>
      <p className="text-white/80 mb-6">This page drifted off into the void.</p>
      <Link to="/" className="btn-primary inline-block">
        Back to chats
      </Link>
    </motion.div>
  </div>
);

export default NotFound;
