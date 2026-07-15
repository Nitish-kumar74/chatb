import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { FiUser, FiMail, FiLock, FiPhone, FiAtSign, FiCamera, FiMessageCircle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import AuthBackground from "../components/AuthBackground.jsx";

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => formData.append(key, value));
      if (avatarFile) formData.append("avatar", avatarFile);

      await registerUser(formData);
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative py-10">
      <AuthBackground />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card w-full max-w-lg p-8 relative"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow mb-4">
            <FiMessageCircle className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-white/70 text-sm mt-1">Join the conversation in seconds</p>
        </div>

        <div className="flex justify-center mb-4">
          <label className="relative cursor-pointer group">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-white/10 border-2 border-white/20 flex items-center justify-center">
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar preview" className="w-full h-full object-cover" />
              ) : (
                <FiCamera className="text-white/60 text-xl" />
              )}
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                {...register("name", { required: "Full name is required" })}
                placeholder="Full name"
                className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
              />
              {errors.name && <p className="text-red-300 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div className="relative">
              <FiAtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                {...register("username", { required: "Username is required", minLength: 3 })}
                placeholder="Username"
                className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
              />
              {errors.username && (
                <p className="text-red-300 text-xs mt-1">Min. 3 characters</p>
              )}
            </div>
          </div>

          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              placeholder="Email address"
              className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
            />
            {errors.email && <p className="text-red-300 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div className="relative">
            <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              {...register("phone")}
              placeholder="Phone number (optional)"
              className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                type="password"
                {...register("password", { required: "Password is required", minLength: 6 })}
                placeholder="Password"
                className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
              />
              {errors.password && (
                <p className="text-red-300 text-xs mt-1">Min. 6 characters</p>
              )}
            </div>

            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                type="password"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) => value === watch("password") || "Passwords do not match",
                })}
                placeholder="Confirm password"
                className="input-field pl-10 bg-white/10 text-white placeholder:text-white/50 border-white/20"
              />
              {errors.confirmPassword && (
                <p className="text-red-300 text-xs mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="btn-primary w-full justify-center"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </motion.button>
        </form>

        <p className="text-center text-white/70 text-sm mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-accent-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
