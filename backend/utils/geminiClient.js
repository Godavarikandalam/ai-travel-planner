/**
 * Thin wrapper around Google's Gemini generateContent endpoint.
 * Centralizing this here means every controller calls one function
 * and gets consistent retry behavior and JSON parsing.
 */

const MAX_RETRIES = 4;
const BASE_DELAY_MS = 1000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calls Gemini with a prompt and forces a JSON response. Retries on
 * 429 (rate limit) and 5xx errors using exponential backoff
 * (1s, 2s, 4s, 8s) before giving up.
 */
async function generateJSON(prompt, { retries = MAX_RETRIES, delay = BASE_DELAY_MS } = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  };

  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const isRetryable = response.status === 429 || response.status >= 500;
        const body = await response.text();

        if (isRetryable && attempt < retries) {
          await sleep(delay * Math.pow(2, attempt));
          continue;
        }

        const err = new Error(`Gemini API error (${response.status}): ${body}`);
        err.statusCode = 502;
        throw err;
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('Gemini response did not contain generated text.');
      }

      return JSON.parse(text);
    } catch (error) {
      lastError = error;
      // JSON.parse failures or network errors: retry too, same backoff.
      if (attempt < retries) {
        await sleep(delay * Math.pow(2, attempt));
        continue;
      }
    }
  }

  const err = new Error(`AI generation failed after ${retries + 1} attempts: ${lastError?.message}`);
  err.statusCode = 502;
  throw err;
}

module.exports = { generateJSON };
