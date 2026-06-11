// backend/models/User.js
import mongoose from "mongoose";

// ⭐ Vibe Profile Subschema
const vibeSchema = new mongoose.Schema(
  {
    vibeToday: String,        // e.g., "Bright and light"
    freeDay: String,          // What they enjoy on a free day
    reset: String,            // Coping style
    meetingPeople: String,    // Social comfort level
    chapter: String,          // Current phase of life
    archetype: String,        // e.g., "Gentle Riser"
    traits: Object            // processed traits from interpretProfile()
  },
  { _id: false }
);

// ⭐ Final User Schema
const userSchema = new mongoose.Schema(
  {
    // ⚙ Auth & identification
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String },
    googleId: { type: String },

    // ⚙ Email verification + password reset
    emailVerified: { type: Boolean, default: false },
    verifyToken: { type: String },
    verifyTokenExpiry: { type: Date },
    resetToken: { type: String },
    resetTokenExpiry: { type: Date },

    // 👤 Personal Profile
    fullName: String,
    lastName: String,
    mobile: String,
    nickname: String,
    address: String,
    gender: String,
    profilePhoto: { type: String, default: "https://via.placeholder.com/120" },

    // 🌿 Personality & Emotional Memory
    vibeProfile: { type: vibeSchema, default: {} },
    longTermMemory: {
      type: Array,
      default: [] // [{ topic: "relationship", emotion: "sad", lastUpdated: Date }]
    }
    ,saveChatHistory: { type: Boolean, default: true },
anonymousMode: { type: Boolean, default: false }

  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
