import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiEye, FiEyeOff, FiMessageCircle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import AuthBackground from "../components/AuthBackground.jsx";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async ({ identifier, password, rememberMe }) => {
    setSubmitting(true);
    try {
      await login(identifier, password, rememberMe);
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <AuthBackground />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card w-full max-w-md p-8 relative"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow mb-4">
            <FiMessageCircle className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-white/70 text-sm mt-1">Sign in to keep the conversation going</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                {...register("identifier", { required: "Email or username is required" })}
                placeholder="Email or username"
                className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
              />
            </div>
            {errors.identifier && (
              <p className="text-red-300 text-xs mt-1">{errors.identifier.message}</p>
            )}
          </div>

          <div>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                type={showPassword ? "text" : "password"}
                {...register("password", { required: "Password is required" })}
                placeholder="Password"
                className="input-field pl-10 pr-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-300 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-white/80">
              <input type="checkbox" {...register("rememberMe")} className="rounded" />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-accent-400 hover:underline">
              Forgot password?
            </Link>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="btn-primary w-full justify-center"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </motion.button>
        </form>

        <p className="text-center text-white/70 text-sm mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-accent-400 font-medium hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
