// backend/routes/dashboard.js
import express from "express";
import MoodLog from "../models/MoodLog.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// helper: get today's start & end
const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

// POST /api/dashboard/log
// body: { mood: 1-5, journal?: string, selfCareCompleted?: number }
router.post("/log", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { mood, journal = "", selfCareCompleted = 0 } = req.body;

    if (!mood || mood < 1 || mood > 5) {
      return res
        .status(400)
        .json({ message: "Mood is required and must be between 1 and 5." });
    }

    const log = await MoodLog.create({
      user: userId,
      mood,
      journal,
      selfCareCompleted,
    });

    res.status(201).json({ message: "Mood logged", log });
  } catch (err) {
    console.error("Error logging mood", err);
    res.status(500).json({ message: "Server error while logging mood" });
  }
});

// GET /api/dashboard
// returns the data your React Dashboard needs
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const now = new Date();

    // ---- 7-day mood history ----
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 6); // including today -> 7 days
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const logsLast7 = await MoodLog.find({
      user: userId,
      createdAt: { $gte: sevenDaysAgo },
    }).sort({ createdAt: 1 });

    // build 7-day array (oldest -> today)
    const moodHistory = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(sevenDaysAgo);
      day.setDate(sevenDaysAgo.getDate() + i);
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const logsForDay = logsLast7.filter(
        (l) => l.createdAt >= dayStart && l.createdAt <= dayEnd
      );

      if (logsForDay.length === 0) {
        moodHistory.push(null); // no mood that day
      } else {
        const avg =
          logsForDay.reduce((sum, l) => sum + l.mood, 0) / logsForDay.length;
        moodHistory.push(Math.round(avg));
      }
    }

    // ---- moodToday (last log today) ----
    const { start: todayStart, end: todayEnd } = getTodayRange();

    const todayLog = await MoodLog.findOne({
      user: userId,
      createdAt: { $gte: todayStart, $lte: todayEnd },
    }).sort({ createdAt: -1 });

    const moodToday = todayLog ? todayLog.mood : null;

    // ---- latest journal (any time) ----
    const latestJournalLog = await MoodLog.findOne({
      user: userId,
      journal: { $ne: "" },
    })
      .sort({ createdAt: -1 })
      .lean();

    const journalLatest = latestJournalLog?.journal || "";

    // ---- journalCountThisWeek ----
    const journalCountThisWeek = logsLast7.filter(
      (l) => l.journal && l.journal.trim() !== ""
    ).length;

    // ---- selfCareToday ----
    const selfCareTodayAgg = await MoodLog.aggregate([
      {
        $match: {
          user: userId,
          createdAt: { $gte: todayStart, $lte: todayEnd },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$selfCareCompleted" },
        },
      },
    ]);

    const selfCareToday = selfCareTodayAgg[0]?.total || 0;

    // ---- mood distribution (last 30 days) ----
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const logsLast30 = await MoodLog.find({
      user: userId,
      createdAt: { $gte: thirtyDaysAgo },
    });

    const distributionCounts = {
      Happy: 0,
      Neutral: 0,
      Sad: 0,
      Anxious: 0,
    };

    // simple mapping mood -> category:
    // 1 = Sad, 2 = Anxious, 3 = Neutral, 4-5 = Happy
    logsLast30.forEach((log) => {
      if (log.mood <= 1) distributionCounts.Sad += 1;
      else if (log.mood === 2) distributionCounts.Anxious += 1;
      else if (log.mood === 3) distributionCounts.Neutral += 1;
      else distributionCounts.Happy += 1;
    });

    res.json({
      moodToday,
      moodHistory, // array of 7 values (1-5 or null)
      moodDistribution: distributionCounts,
      journalLatest,
      journalCountThisWeek,
      selfCareToday,
    });
  } catch (err) {
    console.error("Error in dashboard route", err);
    res.status(500).json({ message: "Server error while fetching dashboard" });
  }
});

export default router;
