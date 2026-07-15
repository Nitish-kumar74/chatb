import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { FiArrowLeft, FiCamera, FiLock, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import api from "../services/axios.js";

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [about, setAbout] = useState(user.about || "");
  const [name, setName] = useState(user.name || "");
  const [avatarPreview, setAvatarPreview] = useState(user.avatar);
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("about", about);
      if (avatarFile) formData.append("avatar", avatarFile);

      const { data } = await api.put("/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword) return;
    try {
      await api.put("/users/change-password", { currentPassword, newPassword });
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    }
  };

  const deleteAccount = async () => {
    if (!confirm("This will permanently delete your account. Continue?")) return;
    try {
      await api.delete("/users/account");
      toast.success("Account deleted");
      await logout();
      navigate("/login");
    } catch {
      toast.error("Failed to delete account");
    }
  };

  return (
    <div className="min-h-screen animated-gradient-bg p-4 sm:p-8">
      <div className="max-w-2xl mx-auto glass-card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-white/80 hover:text-white text-sm"
          >
            <FiArrowLeft /> Back to chats
          </button>
          <ThemeToggle />
        </div>

        <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

        {/* Profile */}
        <div className="glass p-5 rounded-xl mb-5">
          <h2 className="text-white font-semibold mb-4">Profile</h2>
          <div className="flex items-center gap-4 mb-4">
            <label className="relative cursor-pointer">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-white/10 border-2 border-white/20 flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} className="w-full h-full object-cover" alt="avatar" />
                ) : (
                  <FiCamera className="text-white/60" />
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
            <div className="flex-1">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field bg-white/10 text-white border-white/20"
                placeholder="Full name"
              />
            </div>
          </div>
          <textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={2}
            placeholder="About"
            className="input-field bg-white/10 text-white border-white/20 resize-none mb-3"
          />
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={saveProfile}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? "Saving..." : "Save changes"}
          </motion.button>
        </div>

        {/* Password */}
        <div className="glass p-5 rounded-xl mb-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <FiLock size={15} /> Change password
          </h2>
          <div className="space-y-3">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="input-field bg-white/10 text-white border-white/20"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="input-field bg-white/10 text-white border-white/20"
            />
            <motion.button whileTap={{ scale: 0.97 }} onClick={changePassword} className="btn-primary">
              Update password
            </motion.button>
          </div>
        </div>

        {/* Danger zone */}
        <div className="glass p-5 rounded-xl border border-red-400/30">
          <h2 className="text-red-300 font-semibold mb-3 flex items-center gap-2">
            <FiTrash2 size={15} /> Danger zone
          </h2>
          <button
            onClick={deleteAccount}
            className="px-4 py-2.5 rounded-xl bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors text-sm"
          >
            Delete my account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
