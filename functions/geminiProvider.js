// Gemini transport and safe provider-error classification; shared by all plans.
module.exports = function createGeminiProvider({HttpsError,apiKey,fetchImpl=fetch}) {
const GEMINI_API_KEY=apiKey;
const normalizeGeminiContents = (contents) => {
  if (typeof contents === "string") {
    return [{ role: "user", parts: [{ text: contents }] }];
  }
  if (Array.isArray(contents)) return contents;
  throw new HttpsError("invalid-argument", "Invalid AI contents.");
};

const normalizeGeminiConfig = (config, tutor = false) => {
  if (!config || typeof config !== "object") return {};
  const { systemInstruction, responseMimeType, responseSchema } = config;
  const instruction = typeof systemInstruction === 'string' ? systemInstruction :
    Array.isArray(systemInstruction?.parts) ? systemInstruction.parts.map(part => typeof part?.text === 'string' ? part.text : '').join('\n') : undefined;
  return {
    systemInstruction:
      instruction,
    generationConfig: {
      maxOutputTokens: tutor ? 4096 : 8192,
      ...(tutor ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
      ...(typeof responseMimeType === "string" ? { responseMimeType } : {}),
      ...(responseSchema && typeof responseSchema === "object"
        ? { responseSchema }
        : {}),
    },
  };
};

const extractGeminiText = (payload) => {
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((part) => !part.thought)
    .map((part) => part.text || "")
    .join("")
    .trim();
};

const callGeminiRest = async ({ model, contents, config, feature }) => {
  if (!GEMINI_API_KEY) {
    throw new HttpsError("failed-precondition", "MISSING_GEMINI_API_KEY");
  }

  const normalizedConfig = normalizeGeminiConfig(config, feature === "tutor");
  const body = {
    contents: normalizeGeminiContents(contents),
    ...(Array.isArray(config?.tools) && config.tools.some(tool => tool && Object.hasOwn(tool, "urlContext")) ? { tools: [{ urlContext: {} }] } : {}),
    ...(normalizedConfig.systemInstruction
      ? {
          systemInstruction: {
            parts: [{ text: normalizedConfig.systemInstruction }],
          },
        }
      : {}),
    ...(Object.keys(normalizedConfig.generationConfig || {}).length
      ? { generationConfig: normalizedConfig.generationConfig }
      : {}),
  };

  const send = () => fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25000),
    },
  );
  let response = await send();
  let payload = await response.json().catch(() => ({}));
  // Some models reject otherwise valid response schemas (including complexity
  // limits). Retry only an explicit schema rejection, never an uncertain timeout
  // or a credential/quota failure. JSON mode and server instructions remain set;
  // the planner still validates every draft before offering it for review.
  if (response.status === 400 && feature === 'planner' && body.generationConfig?.responseSchema &&
      /schema|too many states|constraint/i.test(String(payload?.error?.message || ''))) {
    delete body.generationConfig.responseSchema;
    response = await send();
    payload = await response.json().catch(() => ({}));
  }
  if (!response.ok) {
    const message =
      payload?.error?.message ||
      `Gemini request failed with ${response.status}`;
    throw new Error(`Gemini HTTP ${response.status}: ${String(message).replaceAll(GEMINI_API_KEY, "[redacted]")}`);
  }

  const text = extractGeminiText(payload);
  if (!text) throw new Error("EMPTY_AI_RESPONSE");
  return text;
};

const getAiFailureDetails = (error) => {
  const message = String(
    error?.message || error || "AI service failed to answer.",
  ).slice(0, 500);
  const lower = message.toLowerCase();
  const status = Number(/^Gemini HTTP (\d{3}):/.exec(message)?.[1]);
  let reason = "AI_PROVIDER_UNAVAILABLE";

  if (
    lower.includes("quota") ||
    /\brate[ _-]?limit/.test(lower) ||
    status === 429
  ) {
    reason = "AI_QUOTA_OR_RATE_LIMIT";
  } else if (
    lower.includes("api key") ||
    lower.includes("permission") ||
    status === 403 || status === 401 || lower.includes("unauthenticated")
  ) {
    reason = "AI_KEY_OR_PERMISSION";
  } else if (
    status === 404 || /model.*(?:not found|not supported|unavailable)/.test(lower)
  ) {
    reason = "AI_MODEL_UNAVAILABLE";
  } else if (
    lower.includes("mime") ||
    lower.includes("unsupported") ||
    lower.includes("file type")
  ) {
    reason = "AI_UNSUPPORTED_FILE";
  } else if (
    lower.includes("invalid") ||
    status === 400 ||
    lower.includes("bad request")
  ) {
    reason = "AI_REQUEST_REJECTED";
  }

  if (status >= 500) reason = "AI_PROVIDER_UNAVAILABLE";
  if (!status && /timeout|timed out|aborted/i.test(message)) reason = "AI_TIMEOUT";
  if (message.includes("EMPTY_AI_RESPONSE")) reason = "AI_EMPTY_RESPONSE";

  return { reason, message: GEMINI_API_KEY ? message.replaceAll(GEMINI_API_KEY, "[redacted]") : message };
};

const throwAiFailure = (error) => {
  if (error instanceof HttpsError) throw error;
  const details = getAiFailureDetails(error);
  throw new HttpsError("unavailable", details.reason, details);
};


return {callGeminiRest,throwAiFailure,getAiFailureDetails,normalizeGeminiContents};
};
