import { motion } from "framer-motion";

/**
 * Decorative animated background used on auth pages: gradient shift,
 * floating glowing orbs, and a subtle grid overlay.
 */
const AuthBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden animated-gradient-bg">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] [background-size:24px_24px] opacity-30" />
    {[...Array(5)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute rounded-full blur-3xl"
        style={{
          width: 180 + i * 40,
          height: 180 + i * 40,
          background:
            i % 2 === 0
              ? "radial-gradient(circle, rgba(255,255,255,0.25), transparent 70%)"
              : "radial-gradient(circle, rgba(34,211,238,0.35), transparent 70%)",
          left: `${(i * 19) % 90}%`,
          top: `${(i * 27) % 80}%`,
        }}
        animate={{ y: [0, -30, 0], x: [0, 15, 0] }}
        transition={{ duration: 8 + i, repeat: Infinity, ease: "easeInOut" }}
      />
    ))}
  </div>
);

export default AuthBackground;
