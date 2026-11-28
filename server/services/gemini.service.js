import { env } from '../config/env.js';

const GEMINI_TIMEOUT_MS = 15000;
const GEMINI_MODEL = 'gemini-2.0-flash';

/**
 * Calls the Google Gemini API with structured JSON output and validates the parsed
 * response against the provided Zod schema. Returns null if GEMINI_API_KEY is unset
 * or throws on HTTP/parse/validation errors so callers can fall back safely.
 */
export async function generateStructuredJson({ systemInstruction, prompt, schema, temperature = 0.3 }) {
  if (!env.GEMINI_API_KEY) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
      env.GEMINI_API_KEY
    )}`;

    const fullPrompt = systemInstruction ? `${systemInstruction}\n\n${prompt}` : prompt;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const raw = await response.json();
    const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('Empty Gemini response');
    }

    const parsedJson = JSON.parse(text);
    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error('Invalid Gemini structured output');
    }

    return validated.data;
  } finally {
    clearTimeout(timeout);
  }
}
