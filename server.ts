import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { buildLocalScorecard, evaluateAnswerLocally } from "./src/utils/localFallback";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-4-hydrogen"] as const;
const RETRY_DELAYS_MS = [300, 800, 1500];

app.use(express.json({ limit: "15mb" }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function isCloudTtsConfiguredOnServer(): boolean {
  const cloudTtsKey = process.env.GOOGLE_CLOUD_TTS_API_KEY?.trim();
  return Boolean(cloudTtsKey) && cloudTtsKey !== "MY_GOOGLE_CLOUD_TTS_API_KEY";
}

function isTransientOverloadError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? err.message.toLowerCase()
      : JSON.stringify(err ?? "").toLowerCase();
  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status)
      : undefined;

  return (
    status === 503 ||
    status === 429 ||
    status === 502 ||
    status === 504 ||
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("unavailable") ||
    msg.includes("resource_exhausted") ||
    msg.includes("overloaded") ||
    msg.includes("high demand") ||
    msg.includes("network") ||
    msg.includes("econnreset") ||
    msg.includes("etimedout") ||
    msg.includes("fetch failed")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiWithRetry<T>(
  operation: (model: (typeof GEMINI_MODELS)[number]) => Promise<T>
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    const model = GEMINI_MODELS[attempt % GEMINI_MODELS.length];
    try {
      return await operation(model);
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length && isTransientOverloadError(err)) {
        const delayMs = RETRY_DELAYS_MS[attempt];
        await sleep(delayMs);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

// Conceptual SAP R2R Answer Evaluation Endpoint
app.post("/api/evaluate", async (req, res) => {
  const {
    candidateName,
    levelLabel,
    question,
    topic,
    keyConcepts = [],
    ideal_concepts,
    keyTcodes = [],
    answer,
    questionNumber,
    totalQuestions,
  } = req.body as {
    candidateName: string;
    levelLabel: string;
    question: string;
    topic: string;
    keyConcepts?: string[];
    ideal_concepts?: string[];
    keyTcodes?: string[];
    answer: string;
    questionNumber: number;
    totalQuestions: number;
  };

  if (!question || typeof answer !== "string" || !answer.trim()) {
    res.status(400).json({ error: "Question and candidate answer are required." });
    return;
  }

  const concepts = Array.isArray(ideal_concepts) && ideal_concepts.length > 0
    ? ideal_concepts
    : Array.isArray(keyConcepts)
    ? keyConcepts
    : [];

  try {
    const ai = getGeminiClient();

    const systemInstruction = `You are Chanu SK, Founder of Chanu SK Info Tech Pvt Ltd, with 14+ years of industry experience in SAP FICO and S/4HANA.
You are conducting a realistic 1-on-1 SAP R2R (Record to Report) End-User mock interview for ${candidateName} at the "${levelLabel}" level.

CRITICAL EVALUATION RULES:
1. Evaluate STRICTLY on conceptual accuracy, accounting/process logic, and practical SAP R2R end-user understanding.
2. NEVER expect or require word-for-word matching against any syllabus text. Accept valid explanations in the candidate's own words, real-world phrasing, or equivalent SAP GUI / Fiori end-user workflows.
3. Explicitly recognize what parts of the candidate's explanation are right, and clearly state what parts are wrong or missing.
4. Keep your spoken mentorFeedback concise (2 to 4 crisp, natural sentences) so it sounds like an authoritative yet encouraging corporate mentor in a live interview—mention helpful SAP T-codes where relevant, and do NOT include SPRO configuration steps (stay strictly in SAP R2R end-user territory).
5. Score fairly out of 10 (0 = completely wrong/off-topic or "I don't know", 4-6 = partially right with gaps, 7-8 = solid practical grasp, 9-10 = thorough, accurate end-user mastery).
6. This is question ${questionNumber} of ${totalQuestions}. Do NOT ask the next question inside mentorFeedback because the interface displays and speaks the next question separately.`;

    const prompt = `Topic: ${topic}
Interview Question Asked: ${question}
Expected Core Concepts (for conceptual reference only, not verbatim matching): ${concepts.join("; ")}
Relevant SAP End-User T-Codes: ${keyTcodes.length > 0 ? keyTcodes.join(", ") : "N/A"}

Candidate's Answer:
"""
${answer.trim()}
"""

Evaluate the candidate's answer conceptually and return the structured JSON assessment.`;

    const response = await callGeminiWithRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 0 },
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: {
                type: Type.NUMBER,
                description: "Score from 0 to 10.",
              },
              keyHit: {
                type: Type.STRING,
                description: "What the candidate got right.",
              },
              missingPoint: {
                type: Type.STRING,
                description: "What was missing or incorrect.",
              },
              tip: {
                type: Type.STRING,
                description: "Short spoken mentor feedback from Chanu SK (2 sentences).",
              },
            },
            required: ["score", "keyHit", "missingPoint", "tip"],
          },
        },
      })
    );

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText);
    const clampedScore = Math.max(0, Math.min(10, Number(parsed.score ?? 0)));

    res.json({
      score: clampedScore,
      understandingLevel:
        clampedScore >= 7 ? "Strong" : clampedScore >= 4 ? "Partial" : "Needs Improvement",
      whatWasRight: parsed.keyHit || "No accurate points identified.",
      whatWasMissingOrWrong: parsed.missingPoint || "Review the core workflow.",
      mentorFeedback:
        parsed.tip ||
        "Let us review the core accounting logic for this step and move forward.",
    });
  } catch (err: unknown) {
    console.warn("Gemini evaluate failed after retries, using local conceptual fallback:", err);
    const fallbackResult = evaluateAnswerLocally({
      topic,
      answer,
      idealConcepts: concepts,
      keyTcodes,
    });
    res.json(fallbackResult);
  }
});

// Final Assessment Scorecard Endpoint
app.post("/api/scorecard", async (req, res) => {
  const { candidateName, levelLabel, transcript } = req.body as {
    candidateName: string;
    levelLabel: string;
    transcript: Array<{
      questionNumber: number;
      topic: string;
      question: string;
      answer: string;
      score: number;
      whatWasRight: string;
      whatWasMissingOrWrong: string;
    }>;
  };

  if (!Array.isArray(transcript) || transcript.length === 0) {
    res.status(400).json({ error: "Interview transcript is required." });
    return;
  }

  const totalRaw = transcript.reduce((acc, item) => acc + item.score, 0);
  const computedScoreOutOf100 = Math.round((totalRaw / (transcript.length * 10)) * 100);

  try {
    const ai = getGeminiClient();

    const systemInstruction = `You are Chanu SK, Founder of Chanu SK Info Tech Pvt Ltd (14+ years in SAP FICO & S/4HANA).
Generate the final "Chanu SK Info Tech Assessment Scorecard" for ${candidateName} (${levelLabel}) based on their 10-question SAP R2R End-User interview.
Be specific, constructive, and grounded strictly in the candidate's actual answers across the 10 questions. Highlight practical R2R strengths, specific improvement areas, and T-codes/processes to revise.`;

    const prompt = `Candidate: ${candidateName}
Experience Level: ${levelLabel}
Computed Score: ${computedScoreOutOf100} / 100

Question-by-Question Performance:
${transcript
  .map(
    (t) =>
      `Q${t.questionNumber} [${t.topic}] (Score: ${t.score}/10)
Question: ${t.question}
Answer: ${t.answer}
Right: ${t.whatWasRight}
Missing/Wrong: ${t.whatWasMissingOrWrong}`
  )
  .join("\n\n")}

Produce the final scorecard JSON.`;

    const response = await callGeminiWithRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          ...(model === "gemini-4-hydrogen"
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              readinessVerdict: {
                type: Type.STRING,
                description: "e.g., Interview Ready, Strong Foundation with Minor Gaps, Developing Proficiency, or Needs Foundational Review",
              },
              executiveSummary: {
                type: Type.STRING,
                description: "3-4 sentences from Chanu SK summarizing overall conceptual grasp and readiness.",
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 4 concrete topic-wise strengths demonstrated by the candidate.",
              },
              improvementAreas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 4 specific improvement areas with SAP R2R T-codes or accounting concepts to study.",
              },
              topicNotes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionNumber: { type: Type.INTEGER },
                    note: { type: Type.STRING },
                  },
                  required: ["questionNumber", "note"],
                },
                description: "A concise 1-line assessment note for each question number.",
              },
            },
            required: [
              "readinessVerdict",
              "executiveSummary",
              "strengths",
              "improvementAreas",
              "topicNotes",
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());

    res.json({
      overallScore: computedScoreOutOf100,
      readinessVerdict:
        parsed.readinessVerdict ||
        (computedScoreOutOf100 >= 75
          ? "Interview Ready"
          : computedScoreOutOf100 >= 50
          ? "Developing Proficiency"
          : "Needs Foundational Review"),
      executiveSummary:
        parsed.executiveSummary ||
        "Thank you for completing the SAP R2R mock interview with Chanu SK Info Tech.",
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      improvementAreas: Array.isArray(parsed.improvementAreas) ? parsed.improvementAreas : [],
      topicNotes: Array.isArray(parsed.topicNotes) ? parsed.topicNotes : [],
    });
  } catch (err: unknown) {
    console.warn("Gemini scorecard failed after retries, using local scorecard fallback:", err);
    res.json(buildLocalScorecard({ candidateName, levelLabel, transcript }));
  }
});

// Optional Syllabus Text Parser Endpoint (for Admin Syllabus upload)
app.post("/api/parse-syllabus", async (req, res) => {
  try {
    const { rawText, level } = req.body as { rawText: string; level: string };
    if (!rawText || !rawText.trim()) {
      res.status(400).json({ error: "Syllabus text is required." });
      return;
    }

    const ai = getGeminiClient();

    const response = await callGeminiWithRetry((model) =>
      ai.models.generateContent({
        model,
        contents: `Convert the following SAP R2R End-User syllabus notes into 5 to 10 practical interview questions for the "${level}" experience level. Strictly focus on SAP R2R End-User processes and conceptual understanding—NO SPRO configuration questions.\n\nSyllabus Text:\n${rawText.slice(0, 12000)}`,
        config: {
          ...(model === "gemini-4-hydrogen"
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                question: { type: Type.STRING },
                keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                keyTcodes: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["topic", "question", "keyConcepts", "keyTcodes"],
            },
          },
        },
      })
    );

    const questions = JSON.parse((response.text ?? "[]").trim());
    res.json({ questions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to parse syllabus text.";
    console.error("Parse syllabus error:", err);
    res.status(500).json({ error: message });
  }
});

// Fast TTS capability check (<1ms) so client knows whether to pre-fetch Cloud TTS MP3s
app.get("/api/tts/status", (_req, res) => {
  res.json({ cloudTtsAvailable: isCloudTtsConfiguredOnServer() });
});

// Google Cloud Indian English Male TTS Endpoint (when GOOGLE_CLOUD_TTS_API_KEY is configured)
// Returns instant fallback signal (<2ms) when not configured so client speaks immediately via Web Speech API.
app.post("/api/tts/indian", async (req, res) => {
  try {
    const {
      text,
      voiceName,
      speakingRate = 0.98,
      pitch = 0.95,
    } = req.body as {
      text: string;
      voiceName?: string;
      speakingRate?: number;
      pitch?: number;
    };

    if (!text || !text.trim()) {
      res.status(400).json({ error: "Text is required." });
      return;
    }

    const cloudTtsKey = process.env.GOOGLE_CLOUD_TTS_API_KEY?.trim();
    if (!isCloudTtsConfiguredOnServer() || !cloudTtsKey) {
      res.json({ fallback: true, reason: "Cloud TTS key not configured." });
      return;
    }

    const sanitizedText = text.trim();
    const requestedVoice =
      voiceName === "en-IN-Chirp3-HD-Orus" ? "en-IN-Chirp3-HD-Orus" : "en-IN-Neural2-B";
    const clampedRate = Math.min(1.3, Math.max(0.75, Number(speakingRate) || 0.98));
    const semitonePitch = Math.min(4, Math.max(-4, Number(((pitch - 1.0) * 16).toFixed(2))));

    const callCloudTts = async (targetVoice: "en-IN-Neural2-B" | "en-IN-Chirp3-HD-Orus") => {
      const audioConfig: Record<string, unknown> = {
        audioEncoding: "MP3",
        speakingRate: clampedRate,
      };
      if (targetVoice === "en-IN-Neural2-B") {
        audioConfig.pitch = semitonePitch;
      }

      return fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(cloudTtsKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: { text: sanitizedText },
            voice: {
              languageCode: "en-IN",
              name: targetVoice,
            },
            audioConfig,
          }),
        }
      );
    };

    let upstream = await callCloudTts(requestedVoice);
    if (!upstream.ok && upstream.status === 400 && requestedVoice === "en-IN-Chirp3-HD-Orus") {
      upstream = await callCloudTts("en-IN-Neural2-B");
    }

    if (!upstream.ok) {
      res.json({ fallback: true, reason: `Google Cloud TTS status ${upstream.status}` });
      return;
    }

    const data = (await upstream.json()) as { audioContent?: string };
    if (!data.audioContent) {
      res.json({ fallback: true, reason: "Empty Cloud TTS audio response." });
      return;
    }

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("X-Voice-Engine", "google-indian");
    res.send(Buffer.from(data.audioContent, "base64"));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Indian TTS proxy failed.";
    res.json({ fallback: true, reason: message });
  }
});

// Optional ElevenLabs TTS Proxy Endpoint (with automatic client fallback support)
app.post("/api/tts", async (req, res) => {
  try {
    const { text, apiKey, voiceId } = req.body as {
      text: string;
      apiKey?: string;
      voiceId?: string;
    };

    if (!text || !text.trim()) {
      res.status(400).json({ error: "Text is required." });
      return;
    }

    if (!apiKey?.trim() || !voiceId?.trim()) {
      res.status(400).json({ fallback: true, error: "ElevenLabs API Key or Voice ID not provided." });
      return;
    }

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId.trim())}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey.trim(),
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.78,
          },
        }),
      }
    );

    if (!upstream.ok) {
      const errBody = await upstream.text().catch(() => "");
      res.status(upstream.status).json({
        fallback: true,
        error: `ElevenLabs returned ${upstream.status}${errBody ? `: ${errBody.slice(0, 200)}` : ""}`,
      });
      return;
    }

    const arrayBuffer = await upstream.arrayBuffer();
    res.setHeader("Content-Type", "audio/mpeg");
    res.send(Buffer.from(arrayBuffer));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "TTS proxy failed.";
    res.status(500).json({ fallback: true, error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chanu SK Info Tech Portal listening on http://localhost:${PORT}`);
  });
}

startServer();
