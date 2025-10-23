// src/api/gemini.js
const BASE = import.meta.env.VITE_GEMINI_BASE; // e.g. https://generativelanguage.googleapis.com/v1beta/openai/
const KEY = import.meta.env.VITE_GEMINI_API_KEY;

async function fetchWithTimeout(url, options = {}, timeout = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

/**
 * sendChatToGemini
 * - messages: [{role:'user'|'assistant', content:'...'}]
 * returns text response (string)
 */
export async function sendChatToGemini(messages, retry = 2) {
  const url = `${BASE}chat/completions`; // typical endpoint format; change if your provider requires different path
  const body = {
    model: "gemini-1.5-flash",
    messages: messages.map((m) => ({ role: m.role, content: m.text })),
    temperature: 0.2,
    max_tokens: 1000,
  };

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${KEY}`,
  };

  for (let attempt = 0; attempt <= retry; attempt++) {
    try {
      const res = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        },
        20000
      ); // 20s timeout

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error ${res.status}: ${text}`);
      }

      const data = await res.json();
      // NOTE: response shape may vary; adapt to actual Gemini response.
      // Attempt to extract assistant text robustly:
      // - Try common shapes: data.choices[0].message.content or
      //   data.choices[0].message or data.output[0].content[0].text etc.
      // Here we try a few fallbacks:
      let assistantText = "";
      if (data.choices && data.choices[0]) {
        const c = data.choices[0];
        if (c.message && c.message.content) assistantText = c.message.content;
        else if (
          c.message &&
          c.message.content &&
          Array.isArray(c.message.content)
        ) {
          assistantText = c.message.content.map((x) => x.text || x).join("");
        } else if (c.text) assistantText = c.text;
      }
      // Fallback to various paths:
      if (!assistantText)
        assistantText =
          data.output?.[0]?.content?.[0]?.text ?? JSON.stringify(data);

      return assistantText;
    } catch (err) {
      if (attempt === retry) throw err;
      // small backoff
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
}
