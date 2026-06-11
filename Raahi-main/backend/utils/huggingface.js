const HF_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2";

export async function callHF(prompt) {
  try {
    const response = await fetch(HF_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.HF_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 180,
          temperature: 0.7,
          top_p: 0.9,
        }
      })
    });

    const data = await response.json();

    // ✅ Normalize possible response formats
    if (Array.isArray(data)) {
      return data[0]?.generated_text || "I'm here with you 🌿";
    }
    return data?.generated_text || "I'm here with you 🌿";
  } catch (err) {
    console.error("HF ERROR:", err);
    return "I'm here with you 🌿";
  }
}
