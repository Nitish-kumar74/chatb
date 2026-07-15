import { motion } from "framer-motion";

const dotVariants = {
  animate: (i) => ({
    y: [0, -5, 0],
    transition: { repeat: Infinity, duration: 0.9, delay: i * 0.15 },
  }),
};

const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-white/10 w-fit">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        custom={i}
        variants={dotVariants}
        animate="animate"
        className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-300"
      />
    ))}
  </div>
);

export default TypingIndicator;
