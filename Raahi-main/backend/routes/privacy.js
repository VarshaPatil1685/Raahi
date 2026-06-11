import express from "express";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/* 🔘 Toggle Save Chat History */
router.put("/save-chat", authMiddleware, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { saveChatHistory: req.body.value });
  res.json({ message: "Save chat preference updated" });
});

/* 🧹 Clear chat conversations */
router.delete("/clear-chats", authMiddleware, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    longTermMemory: [],
    vibeProfile: {},
  });
  res.json({ message: "Chat history cleared successfully" });
});

/* 🔄 Reset Raahi Memory */
router.delete("/reset-memory", authMiddleware, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    longTermMemory: [],
    vibeProfile: {},
  });
  res.json({ message: "Raahi emotional memory reset" });
});

/* 📦 Download User Data */
router.get("/download", authMiddleware, async (req, res) => {
  const user = await User.findById(req.user._id).select("-passwordHash");
  res.json({ data: user });
});

/* 💔 Delete account */
router.delete("/delete-account", authMiddleware, async (req, res) => {
  await User.findByIdAndDelete(req.user._id);
  res.json({ message: "Account permanently deleted" });
});

/* 🕶 Enable/Disable Anonymous Mode */
router.put("/anonymous", authMiddleware, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { anonymousMode: req.body.value });
  res.json({
    message: req.body.value
      ? "Private Session mode enabled — nothing will be saved"
      : "Private Session mode disabled — memory restored",
  });
});

export default router;
