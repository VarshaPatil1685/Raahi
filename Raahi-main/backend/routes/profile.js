// backend/routes/profile.js
import express from "express";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/* ---------------------------------
   📌 GET logged-in user's profile
----------------------------------- */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-passwordHash");
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("GET Profile Error:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

/* ---------------------------------
   📌 UPDATE profile
----------------------------------- */
router.put("/", authMiddleware, async (req, res) => {
  try {
    const {
      fullName,
      lastName,
      email,
      mobile,
      nickname,
      address,
      gender,
      profilePhoto
    } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        fullName,
        lastName,
        email,
        mobile,
        nickname,
        address,
        gender,
        profilePhoto
      },
      { new: true }
    ).select("-passwordHash");

    res.json({
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (err) {
    console.error("UPDATE Profile Error:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

/* ---------------------------------
   🖼 DELETE / reset profile photo
----------------------------------- */
router.delete("/photo", authMiddleware, async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { profilePhoto: "https://via.placeholder.com/120" },
      { new: true }
    ).select("-passwordHash");

    res.json({
      message: "Profile photo removed",
      user: updatedUser
    });
  } catch (err) {
    console.error("DELETE Photo Error:", err);
    res.status(500).json({ error: "Failed to remove profile photo" });
  }
});

/* ---------------------------------
   🌈 SAVE Vibe Questionnaire Results
----------------------------------- */
router.post("/vibe", authMiddleware, async (req, res) => {
  try {
    const { vibeProfile } = req.body;

    if (!vibeProfile) {
      return res.status(400).json({ message: "No vibe answers provided" });
    }

    await User.findByIdAndUpdate(
      req.user._id,
      { vibeProfile },
      { new: true }
    );

    return res.json({ message: "Vibe profile saved successfully" });
  } catch (err) {
    console.error("SAVE Vibe Error:", err);
    res.status(500).json({ message: "Failed to save vibe profile" });
  }
});


export default router;
