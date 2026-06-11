import express from "express";
import fetch from "node-fetch";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { text, voiceId } = req.body;

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": process.env.ELEVENLABS_API,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model_id: "eleven_turbo_v2",
          text,
          voice_settings: {
            stability: 0.35,
            similarity_boost: 0.8,
            style: 0.85,
            use_speaker_boost: true,
          },
        }),
      }
    );

    // ❌ if ElevenLabs gives error, handle it properly
    if (!response.ok) {
      const errorText = await response.text();
      console.log("❌ ElevenLabs error:", errorText);
      return res.status(500).json({ error: "ElevenLabs failed" });
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    res.set("Content-Type", "audio/mpeg");
    res.send(audioBuffer);

  } catch (err) {
    console.error("❌ TTS error:", err);
    res.status(500).json({ error: "TTS error" });
  }
});

export default router;
