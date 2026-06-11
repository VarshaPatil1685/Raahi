import mongoose from "mongoose";

const { Schema } = mongoose;

const moodLogSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // your existing mood type (string labels)
    mood: {
      type: String,
      enum: ["happy", "sad", "angry", "exhausted", "neutral"],
      required: true,
    },

    // NEW → numeric scale for trend graphs (1–5)
    moodScore: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    // optional journal text for that check-in
    journal: {
      type: String,
      default: "",
      trim: true,
    },

    // optional — number of self-care tasks done today
    selfCareCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },

    // your existing field kept for compatibility
    intensity: {
      type: Number,
      default: 1,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const MoodLog = mongoose.model("MoodLog", moodLogSchema);
export default MoodLog;
