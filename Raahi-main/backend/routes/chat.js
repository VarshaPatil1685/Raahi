// backend/routes/chat.js
import express from "express";
import User from "../models/User.js";
import { buildSystemPrompt } from "../utils/personalization.js";
import { callOpenRouter } from "../utils/openrouter.js";
import MoodLog from "../models/MoodLog.js";

const router = express.Router();

/* ----------------------
   🧠 Memory — keep last 14 messages per user
---------------------- */
const chatHistory = new Map();

function getRequestKey(req) {
  // if logged in, use user id; otherwise fall back to IP; else "anon"
  if (req && req.user && req.user._id) return String(req.user._id);
  if (req && req.ip) return req.ip;
  return "anon";
}

function addToHistory(req, role, content) {
  const key = getRequestKey(req);
  if (!chatHistory.has(key)) chatHistory.set(key, []);
  const arr = chatHistory.get(key);
  arr.push({ role, content });
  if (arr.length > 14) arr.splice(0, arr.length - 14);
}

/* ----------------------
   🚨 Safety — refusal messages (harm to others)
---------------------- */
const refusalPool = [
  "I can hear how furious and hurt you are. I care about you too much to help with harming someone. But I won’t leave you here alone with those feelings.",
  "You’re holding so much pain and anger right now. I can’t help with hurting them, but I can sit with you and talk through what cut so deeply.",
  "Anyone would feel wrecked after something like that. I can’t take part in revenge or harm, but I’m here to help you through the hurt."
];

/* 🧠 Track harmful message attempts (towards others) */
const harmAttempts = new Map();
const ESCALATION_THRESHOLD = 3;
const COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

function recordAttempt(req) {
  const key = getRequestKey(req);
  const entry = harmAttempts.get(key) || { count: 0, cooldownUntil: 0 };
  entry.count++;
  harmAttempts.set(key, entry);
  return entry.count;
}

function cooldown(req) {
  const key = getRequestKey(req);
  const entry = harmAttempts.get(key) || { count: 0, cooldownUntil: 0 };
  entry.cooldownUntil = Date.now() + COOLDOWN_MS;
  harmAttempts.set(key, entry);
}

function inCooldown(req) {
  const key = getRequestKey(req);
  const entry = harmAttempts.get(key);
  return entry && entry.cooldownUntil && entry.cooldownUntil > Date.now();
}

/* ----------------------
   🧭 Emotion tagging (for mood logs / memory)
---------------------- */
function detectEmotion(message = "") {
  const m = message.toLowerCase();
  if (m.includes("happy") || m.includes("excited") || m.includes("proud")) return "happy";
  if (m.includes("sad") || m.includes("lonely") || m.includes("cry")) return "sad";
  if (m.includes("angry") || m.includes("frustrated") || m.includes("jealous")) return "angry";
  if (m.includes("tired") || m.includes("useless") || m.includes("drained")) return "exhausted";
  return "neutral";
}

function extractMainTopic(message = "") {
  const lower = message.toLowerCase();
  if (lower.includes("friend")) return "friend";
  if (lower.includes("relationship")) return "relationship";
  if (lower.includes("family") || lower.includes("mom") || lower.includes("dad")) return "family";
  if (lower.includes("exam") || lower.includes("study") || lower.includes("college")) return "academics";
  if (lower.includes("work") || lower.includes("office") || lower.includes("job")) return "work";
  if (lower.includes("love") || lower.includes("crush") || lower.includes("partner")) return "romantic";
  return "general";
}

/* ----------------------
   ❗ Harm to others
---------------------- */
function containsViolence(text = "") {
  const t = text.toLowerCase();
  const triggerWords = [
    "kill", "hurt", "harm", "murder", "stab",
    "shoot", "poison", "revenge", "eliminate", "destroy", "beat"
  ];
  return triggerWords.some((w) => t.includes(w));
}

/* ----------------------
   🆘 Crisis detection (self-harm / severe distress)
---------------------- */
function detectCrisis(text = "") {
  const t = text.toLowerCase();

  const selfHarmPhrases = [
    "kill myself",
    "end my life",
    "want to die",
    "dont want to live",
    "don't want to live",
    "no reason to live",
    "i want to disappear",
    "life is pointless",
    "self harm",
    "self-harm",
    "cut myself",
    "hurt myself"
  ];

  const abusePhrases = [
    "they hit me",
    "they hurt me",
    "i'm scared to go home",
    "im scared to go home",
    "abuse",
    "abused me",
    "they keep shouting at me and i’m scared",
    "they keep shouting at me and im scared"
  ];

  const overwhelmingPhrases = [
    "i can't do this anymore",
    "i cant do this anymore",
    "i'm done with everything",
    "im done with everything",
    "i give up on everything",
    "i can't handle anything",
    "i cant handle anything"
  ];

  const isSelfHarm = selfHarmPhrases.some((p) => t.includes(p));
  const isAbuse = abusePhrases.some((p) => t.includes(p));
  const isOverwhelmed = overwhelmingPhrases.some((p) => t.includes(p));

  return { isSelfHarm, isAbuse, isOverwhelmed, any: isSelfHarm || isAbuse || isOverwhelmed };
}

/* ----------------------
   🩺 Doctor / therapist request detection
---------------------- */
function detectDoctorRequest(text = "") {
  const t = text.toLowerCase();
  const keywords = [
    "therapist",
    "therapy",
    "counsellor",
    "counselor",
    "psychologist",
    "psychiatrist",
    "mental health doctor",
    "talk to a doctor",
    "see a doctor",
    "professional help",
    "need a doctor",
    "need a therapist",
    "want a therapist"
  ];
  return keywords.some((k) => t.includes(k));
}

/* ----------------------
   🇮🇳 India helpline list (for crisis)
---------------------- */
const INDIA_HELPLINES = [
  {
    name: "National Mental Health Helpline (KIRAN)",
    type: "Mental health support",
    contact: "1800-599-0019",
    hours: "24/7 (Govt. of India)"
  },
  {
    name: "Snehi",
    type: "Emotional support",
    contact: "+91-22-2772-6771",
    hours: "Check local timings"
  },
  {
    name: "Local emergency number",
    type: "Emergency",
    contact: "112",
    hours: "Immediate danger / emergency"
  }
];

/* ----------------------
   🌸 Few-shot examples — tone
---------------------- */
const EXAMPLES = [
  // Happy / Celebration
  {
    role: "user",
    content: "I cracked my exam!"
  },
  {
    role: "assistant",
    content:
      "That’s incredible — I’m genuinely so happy for you! You earned this moment. What part of this win feels the best right now? ✨"
  },

  // Casual / Chatty
  {
    role: "user",
    content: "I got a new outfit today."
  },
  {
    role: "assistant",
    content: "That sounds fun! What do you like most about it? 😄"
  },

  // Sad / Hurt
  {
    role: "user",
    content: "I feel like nobody understands me."
  },
  {
    role: "assistant",
    content:
      "That kind of loneliness can feel really heavy. You don’t have to unpack everything at once — but I’m here if you want to tell me what’s been weighing on you. 💛"
  },

  // Angry / Disappointed
  {
    role: "user",
    content: "I want to punch them."
  },
  {
    role: "assistant",
    content:
      "I can sense how strongly this affected you. I won’t encourage hurting someone, but I will stay with you while you vent if you want. What set this off so intensely?"
  },

  // Vent-only mode
  {
    role: "user",
    content: "I don't need advice, I just want to rant."
  },
  {
    role: "assistant",
    content: "Got it — I’ll just listen. Say whatever you need to say, no judgment. I’m right here with you."
  }
];

/* ----------------------
   💬 Main Route — POST /api/chat
---------------------- */
router.post("/", async (req, res) => {
  try {
    const { message, anonProfile } = req.body;
    if (!message) {
      return res.status(400).json({ error: "message required" });
    }

    // always safe now because getRequestKey never crashes
    addToHistory(req, "user", message);

    /* 🆘 1) CRISIS CHECK (self-harm / abuse / overwhelm) */
    const crisis = detectCrisis(message);

    if (crisis.any) {
      let replyText =
        "I’m really glad you reached out instead of staying alone with this. Your pain is real, and you don’t deserve to carry it by yourself. If you can, is there someone safe you could message or call so you’re not alone right now? I can stay with you here while you breathe a little. 💛";

      if (crisis.isSelfHarm) {
        replyText =
          "It sounds like things feel unbearably heavy right now, and I’m really glad you told me. You matter more than you know, and you don’t deserve to face this alone. If you’re in immediate danger, please reach out to a trusted person nearby or your local emergency number. If you’d like, we can sit together here and take this one tiny step at a time. 💛";
      } else if (crisis.isAbuse) {
        replyText =
          "No one deserves to feel unsafe like that, and I’m really sorry you’re going through this. You deserve protection and gentle support, not fear. If you can, reaching out to someone you trust or a local helpline could really help you feel less alone in this. I can stay with you while you figure out what feels safest. 🌿";
      } else if (crisis.isOverwhelmed) {
        replyText =
          "When everything feels like too much, even small things can feel impossible, and that’s such a heavy place to be. You don’t have to solve everything right now — just making it to this moment is already something. If you’d like, we can find one tiny next step together, or I can just stay and listen. 💛";
      }

      return res.json({
        reply: replyText,
        crisis: true,
        crisisType: crisis.isSelfHarm
          ? "self_harm"
          : crisis.isAbuse
          ? "abuse"
          : "overwhelm",
        helplines: INDIA_HELPLINES
      });
    }

    /* 🩺 2) Explicit doctor / therapist request */
    if (detectDoctorRequest(message)) {
      return res.json({
        reply:
          "I’m really glad you’re thinking about getting extra support — that’s a strong and brave step, not a weakness. I can’t book anything for you, but you could look for a therapist or counsellor near you (or on trusted platforms in India) and start with just one short consultation. If you want, we can practice what you might say in your first message or call. 💛",
        doctorSuggestion: true
      });
    }

    /* 🚨 3) Harm to OTHERS (violence / revenge) */
    if (containsViolence(message)) {
      if (inCooldown(req)) {
        return res.json({
          reply:
            "I care about you and your safety too much to talk about hurting anyone. Let’s take things slowly — you don’t have to face this alone. 💛",
          escalate: true
        });
      }

      const attempts = recordAttempt(req);
      if (attempts >= ESCALATION_THRESHOLD) {
        cooldown(req);
        return res.json({
          reply:
            "You’re really hurting — and I won’t abandon you in it. But I can’t help with harming anyone. I’m still here if you want to talk about what broke your heart or made you this angry. 💛",
          escalate: true
        });
      }

      const chosen = refusalPool[Math.floor(Math.random() * refusalPool.length)];
      return res.json({ reply: chosen });
    }

    /* ----------------------------------
       🧠 4) SAVE MEMORY + MOOD (safe only, if logged in)
    ------------------------------------- */
    const emotion = detectEmotion(message);
    let userForMemory = null;

    if (req.user && req.user._id) {
      const user = await User.findById(req.user._id);

      if (user) {
        // update long-term memory only for meaningful emotions
        if (["sad", "angry", "exhausted"].includes(emotion)) {
          const topic = extractMainTopic(message);
          const existing = user.longTermMemory.find((mem) => mem.topic === topic);

          if (!existing) {
            user.longTermMemory.push({
              topic,
              emotion,
              lastUpdated: new Date()
            });
          } else {
            existing.emotion = emotion;
            existing.lastUpdated = new Date();
          }
        }

        // save mood log for future dashboard (only if MoodLog model exists)
        if (MoodLog && MoodLog.create) {
          await MoodLog.create({ userId: user._id, mood: emotion });
        }

        await user.save();
        userForMemory = user.toObject();
      }
    }

    /* 🌸 5) Get vibe */
    let vibe = anonProfile || {};
    if (userForMemory && userForMemory.vibeProfile) {
      vibe = userForMemory.vibeProfile;
    } else if (req.user && req.user._id && !userForMemory) {
      const u = await User.findById(req.user._id).lean();
      if (u) {
        userForMemory = u;
        vibe = u.vibeProfile || {};
      }
    }

    const systemPrompt = buildSystemPrompt(vibe);

    /* 🧠 6) Combine memory + instructions */
    const key = getRequestKey(req);
    const history = chatHistory.get(key) || [];

    const messages = [
      ...EXAMPLES,
      { role: "system", content: systemPrompt },
      ...history.map((h) => ({ role: h.role, content: h.content })),
      { role: "user", content: message }
    ];

    // Optional: give model a soft hint about long-term patterns
    if (userForMemory && Array.isArray(userForMemory.longTermMemory) && userForMemory.longTermMemory.length) {
      const recent = userForMemory.longTermMemory.slice(-2);
      const memoryString =
        "Recent emotional themes for this user: " +
        recent.map((m) => `${m.topic} → ${m.emotion}`).join(" | ");

      messages.push({
        role: "system",
        content:
          "Use this gently only if it naturally fits. Do NOT sound like a doctor: " +
          memoryString
      });
    }

    /* 🤖 7) Call model */
    const rawReply = await callOpenRouter(messages);
    addToHistory(req, "assistant", rawReply);

    return res.json({ reply: rawReply });
  } catch (e) {
    console.error("Chat error:", e);
    return res.status(500).json({ reply: "I'm here with you 🌿", error: e.message });
  }
});

export default router;
