import { FiSun, FiMoon } from "react-icons/fi";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext.jsx";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <motion.button
      whileTap={{ scale: 0.9, rotate: 20 }}
      onClick={toggleTheme}
      className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
      title="Toggle theme"
    >
      {theme === "dark" ? <FiSun className="text-amber-300" /> : <FiMoon className="text-slate-600" />}
    </motion.button>
  );
};

export default ThemeToggle;
