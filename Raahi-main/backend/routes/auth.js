import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import passport from "passport";
import User from "../models/User.js";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

/* helper: create JWT */
const makeToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });

/* helper: base URL for front-end */
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

/* ========== SIGNUP ========== */
router.post("/signup", async (req, res) => {
  try {
    const { email, password, nickname } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing && existing.passwordHash) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const verifyToken = crypto.randomBytes(32).toString("hex");
    const verifyTokenExpiry = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

    const user =
      existing && !existing.passwordHash
        ? Object.assign(existing, { passwordHash, nickname, verifyToken, verifyTokenExpiry })
        : new User({ email: email.toLowerCase(), passwordHash, nickname, verifyToken, verifyTokenExpiry });

    await user.save();

    const verifyLink = `${CLIENT_URL}/verify/${verifyToken}`;
    await sendEmail({
      to: user.email,
      subject: "Verify your Raahi email",
      html: `<p>Hi ${user.nickname || "there"},</p>
             <p>Thanks for joining Raahi. Please verify your email:</p>
             <p><a href="${verifyLink}" target="_blank">${verifyLink}</a></p>
             <p>This link expires in 24 hours.</p>`,
    });

    return res.json({ message: "Signup successful — verification email sent" });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== EMAIL VERIFY ========== */
router.get("/verify/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({
      verifyToken: token,
      verifyTokenExpiry: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "Invalid or expired verification link" });

    user.emailVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpiry = undefined;
    await user.save();

    return res.json({ message: "Email verified" });
  } catch (err) {
    console.error("Verify error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== LOGIN ========== */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !user.passwordHash) return res.status(400).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    // optional: enforce verification first
    // if (!user.emailVerified) return res.status(403).json({ message: "Please verify your email first" });

    const token = makeToken(user);
    return res.json({
      message: "Login successful",
      token,
      user: { id: user._id, email: user.email, nickname: user.nickname, emailVerified: user.emailVerified },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== FORGOT PASSWORD ========== */
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) return res.json({ message: "If that email exists, a reset link has been sent" });

    user.resetToken = crypto.randomBytes(32).toString("hex");
    user.resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 30); // 30 min
    await user.save();

    const resetLink = `${CLIENT_URL}/reset/${user.resetToken}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your Raahi password",
      html: `<p>We received a password reset request for your account.</p>
             <p>Reset your password here (valid 30 minutes):</p>
             <p><a href="${resetLink}" target="_blank">${resetLink}</a></p>`,
    });

    return res.json({ message: "Password reset link sent if email exists" });
  } catch (err) {
    console.error("Forgot error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== RESET PASSWORD ========== */
router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "Invalid or expired reset link" });

    user.passwordHash = await bcrypt.hash(password, 12);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    return res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Reset error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== GOOGLE OAUTH ========== */
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: `${CLIENT_URL}/loginSignup?error=google` }),
  async (req, res) => {
    // User is attached to req.user by passport
    const user = req.user;
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Redirect back to front-end with token (or set cookie on server)
    res.redirect(`${CLIENT_URL}/oauth-success?token=${token}`);
  }
);

export default router;
