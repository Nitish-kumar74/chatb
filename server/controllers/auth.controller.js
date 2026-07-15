import crypto from "crypto";
import jwt from "jsonwebtoken";
import validator from "validator";
import User from "../models/User.js";
import { asyncHandler } from "../middlewares/error.middleware.js";
import {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
} from "../utils/generateToken.js";

// @route POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, username, email, phone, password, confirmPassword } = req.body;

  if (!name || !username || !email || !password || !confirmPassword) {
    return res.status(400).json({ message: "Please fill in all required fields" });
  }
  if (!validator.isEmail(email)) {
    return res.status(400).json({ message: "Please provide a valid email" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    return res.status(409).json({ message: "Email or username already in use" });
  }

  const avatar = req.file ? `/uploads/${req.file.filename}` : "";

  const user = await User.create({
    name,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    phone,
    password,
    avatar,
  });

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save();

  setRefreshTokenCookie(res, refreshToken, false);

  res.status(201).json({
    message: "Registered successfully",
    user: user.toSafeObject(),
    accessToken,
  });
});

// @route POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { identifier, password, rememberMe } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ message: "Please provide username/email and password" });
  }

  const user = await User.findOne({
    $or: [{ email: identifier.toLowerCase() }, { username: identifier.toLowerCase() }],
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  user.isOnline = true;
  await user.save();

  setRefreshTokenCookie(res, refreshToken, !!rememberMe);

  res.json({
    message: "Logged in successfully",
    user: user.toSafeObject(),
    accessToken,
  });
});

// @route POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (refreshToken) {
    await User.findOneAndUpdate(
      { refreshToken },
      { refreshToken: null, isOnline: false, lastSeen: new Date() }
    );
  }
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out successfully" });
});

// @route POST /api/auth/refresh
// Issues a new short-lived access token using the httpOnly refresh cookie.
export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token provided" });
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired refresh token" });
  }

  const user = await User.findById(decoded.id).select("+refreshToken");
  if (!user || user.refreshToken !== refreshToken) {
    return res.status(401).json({ message: "Refresh token mismatch" });
  }

  const accessToken = generateAccessToken(user._id);
  res.json({ accessToken, user: user.toSafeObject() });
});

// @route POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });

  // Always respond the same way to avoid leaking which emails are registered
  if (!user) {
    return res.json({ message: "If that email exists, a reset link has been generated" });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  // In production this would be emailed. Returned here for local dev/testing.
  res.json({
    message: "If that email exists, a reset link has been generated",
    devResetToken: process.env.NODE_ENV !== "production" ? resetToken : undefined,
  });
});

// @route POST /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;

  if (!password || password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select("+resetPasswordToken +resetPasswordExpires");

  if (!user) {
    return res.status(400).json({ message: "Reset token is invalid or has expired" });
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: "Password reset successfully. Please log in." });
});

// @route GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});
