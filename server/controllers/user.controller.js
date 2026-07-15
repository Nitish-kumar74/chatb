import User from "../models/User.js";
import { asyncHandler } from "../middlewares/error.middleware.js";

// @route GET /api/users?search=
export const getUsers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { _id: { $ne: req.user._id } };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { username: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const users = await User.find(filter).select(
    "name username email avatar isOnline lastSeen about status"
  );
  res.json({ users });
});

// @route GET /api/users/:id
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "name username email avatar isOnline lastSeen about status"
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

// @route PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, about, status, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (about !== undefined) user.about = about;
  if (status !== undefined) user.status = status;
  if (phone !== undefined) user.phone = phone;
  if (req.file) user.avatar = `/uploads/${req.file.filename}`;

  await user.save();
  res.json({ message: "Profile updated", user: user.toSafeObject() });
});

// @route PUT /api/users/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: "New password must be at least 6 characters" });
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: "Password changed successfully" });
});

// @route PUT /api/users/block/:id
export const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const targetId = req.params.id;

  const alreadyBlocked = user.blockedUsers.some((id) => id.toString() === targetId);
  if (alreadyBlocked) {
    user.blockedUsers = user.blockedUsers.filter((id) => id.toString() !== targetId);
  } else {
    user.blockedUsers.push(targetId);
  }

  await user.save();
  res.json({ message: alreadyBlocked ? "User unblocked" : "User blocked", user: user.toSafeObject() });
});

// @route DELETE /api/users/account
export const deleteAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.user._id);
  res.clearCookie("refreshToken");
  res.json({ message: "Account deleted" });
});
