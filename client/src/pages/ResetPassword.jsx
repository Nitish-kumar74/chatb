import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { FiLock, FiMessageCircle } from "react-icons/fi";
import api from "../services/axios.js";
import AuthBackground from "../components/AuthBackground.jsx";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch } = useForm();

  const onSubmit = async ({ password, confirmPassword }) => {
    setSubmitting(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password, confirmPassword });
      toast.success("Password reset! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed");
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
        className="glass-card w-full max-w-md p-8"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow mb-4">
            <FiMessageCircle className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white">Set a new password</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="password"
              {...register("password", { required: true, minLength: 6 })}
              placeholder="New password"
              className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
            />
          </div>
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="password"
              {...register("confirmPassword", {
                required: true,
                validate: (v) => v === watch("password"),
              })}
              placeholder="Confirm new password"
              className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="btn-primary w-full justify-center"
          >
            {submitting ? "Resetting..." : "Reset Password"}
          </motion.button>
          <p className="text-center text-white/70 text-sm">
            <Link to="/login" className="text-accent-400 hover:underline">
              Back to sign in
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
