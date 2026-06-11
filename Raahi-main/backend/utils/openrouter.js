import fetch from "node-fetch";

export async function callOpenRouter(messages) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemma-2-9b-it", // Warm & empathetic
        messages
      }),
    });

    const data = await response.json();

    // Debug log to see errors from OpenRouter
    if (!response.ok) {
      console.error("OpenRouter Error:", data);
      return null; // ⚠ AI failed → backend must send fallback
    }

    return data.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.error("OpenRouter API Exception:", err.message);
    return null; // ⚠ NO reply on failure
  }
}
