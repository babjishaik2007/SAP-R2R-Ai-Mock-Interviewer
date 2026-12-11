import {
  EvaluationResult,
  ScorecardResult,
  TranscriptEntry,
} from "../types/interview";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "into", "from", "that", "this", "when", "used",
  "are", "can", "not", "via", "per", "only", "will", "they", "their", "have",
  "has", "had", "been", "being", "such", "more", "than", "then", "also", "each",
  "other", "some", "must", "once", "before", "after", "while", "where", "which",
  "what", "does", "using", "based", "without", "within", "about", "across",
  "between", "through", "during", "account", "accounts", "sap", "r2r",
]);

const SYNONYMS: Record<string, string[]> = {
  debit: ["dr", "debited"],
  credit: ["cr", "credited"],
  reversal: ["reverse", "reversing", "reversed"],
  accrual: ["accrued", "accruals"],
  deferral: ["deferred", "deferrals", "prepaid"],
  depreciation: ["dep", "depreciate", "depreciating"],
  reconciliation: ["recon", "reconcile", "reconciling", "tie-out", "tieout"],
  clearing: ["clear", "cleared", "settle", "settled"],
  posting: ["post", "posted", "book", "booked"],
  deletion: ["delete", "archive"],
  blocking: ["block", "blocked", "lock", "locked"],
  park: ["parked", "parking"],
  hold: ["held", "holding"],
  inventory: ["stock", "goods"],
  expense: ["expenses", "cost", "costs"],
  asset: ["assets", "capex"],
  revenue: ["income", "sales", "opex"],
  vendor: ["supplier", "ap"],
  customer: ["client", "ar"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9/._-]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function answerContainsKeyword(normalizedAnswer: string, answerTokens: Set<string>, keyword: string): boolean {
  if (answerTokens.has(keyword) || normalizedAnswer.includes(keyword)) {
    return true;
  }
  const syns = SYNONYMS[keyword];
  if (syns) {
    return syns.some((s) => answerTokens.has(s) || normalizedAnswer.includes(s));
  }
  return false;
}

export function evaluateAnswerLocally(params: {
  topic: string;
  answer: string;
  idealConcepts: string[];
  keyTcodes: string[];
}): EvaluationResult {
  const { topic, answer, idealConcepts, keyTcodes } = params;
  const trimmed = answer.trim();
  const normalized = trimmed.toLowerCase();
  const answerTokens = new Set(tokenize(trimmed));

  const isSkipOrBlank =
    /^(i\s*don'?t\s*know|not\s*sure|no\s*idea|skip|pass|na|n\/a)\.?$/i.test(trimmed) ||
    trimmed.split(/\s+/).length < 3;

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const concept of idealConcepts) {
    const keywords = tokenize(concept);
    if (keywords.length === 0) continue;
    let hits = 0;
    for (const kw of keywords) {
      if (answerContainsKeyword(normalized, answerTokens, kw)) {
        hits += 1;
      }
    }
    const threshold = Math.max(1, Math.ceil(keywords.length * 0.28));
    if (hits >= threshold) {
      matchedConcepts.push(concept);
    } else {
      missingConcepts.push(concept);
    }
  }

  const matchedTcodes = keyTcodes.filter((tc) =>
    normalized.includes(tc.toLowerCase())
  );
  const missingTcodes = keyTcodes.filter(
    (tc) => !normalized.includes(tc.toLowerCase())
  );

  let score = 2;
  if (isSkipOrBlank && matchedConcepts.length === 0 && matchedTcodes.length === 0) {
    score = 1;
  } else {
    const conceptRatio =
      idealConcepts.length > 0 ? matchedConcepts.length / idealConcepts.length : 0.5;
    const tcodeBonus =
      keyTcodes.length > 0 && matchedTcodes.length > 0 ? 1 : 0;
    const depthBonus = trimmed.split(/\s+/).length >= 18 ? 1 : 0;
    score = Math.round(2 + conceptRatio * 6.5 + tcodeBonus + depthBonus);
    score = Math.max(2, Math.min(9, score));
  }

  const understandingLevel: EvaluationResult["understandingLevel"] =
    score >= 7 ? "Strong" : score >= 4 ? "Partial" : "Needs Improvement";

  const whatWasRight =
    matchedConcepts.length > 0 || matchedTcodes.length > 0
      ? [
          matchedConcepts.length > 0
            ? `Correctly touched on: ${matchedConcepts.join("; ")}.`
            : "",
          matchedTcodes.length > 0
            ? `Referenced relevant T-codes (${matchedTcodes.join(", ")}).`
            : "",
        ]
          .filter(Boolean)
          .join(" ")
      : score >= 4
      ? `Demonstrated general familiarity with ${topic}, though key SAP R2R specifics need sharper detail.`
      : "No core conceptual points or SAP R2R workflow steps were clearly identified.";

  const whatWasMissingOrWrong =
    missingConcepts.length > 0 || missingTcodes.length > 0
      ? [
          missingConcepts.length > 0
            ? `Key points to include: ${missingConcepts.slice(0, 2).join("; ")}.`
            : "",
          missingTcodes.length > 0
            ? `Helpful SAP T-codes to note: ${missingTcodes.join(", ")}.`
            : "",
        ]
          .filter(Boolean)
          .join(" ")
      : "Good coverage of the primary conceptual points.";

  const mentorFeedback =
    score >= 7
      ? `Well explained on ${topic}. You covered the practical logic clearly${
          matchedTcodes.length > 0 ? ` and connected it well with ${matchedTcodes.join(", ")}` : ""
        }.${
          missingTcodes.length > 0
            ? ` Keep ${missingTcodes.join(", ")} handy as well for real-time SAP execution.`
            : ""
        }`
      : score >= 4
      ? `You have a partial grasp of ${topic}, which is a good start.${
          missingConcepts.length > 0
            ? ` Make sure to emphasize that ${missingConcepts[0].toLowerCase()}.`
            : ""
        }${
          missingTcodes.length > 0
            ? ` In SAP end-user workflows, remember T-codes like ${missingTcodes.slice(0, 3).join(", ")}.`
            : ""
        }`
      : `Let us strengthen your foundation on ${topic}.${
          idealConcepts.length > 0
            ? ` The core idea to remember is: ${idealConcepts[0]}.`
            : ""
        }${
          keyTcodes.length > 0
            ? ` Review how this runs in SAP using ${keyTcodes.slice(0, 3).join(", ")}.`
            : ""
        }`;

  return {
    score,
    understandingLevel,
    whatWasRight,
    whatWasMissingOrWrong,
    mentorFeedback,
  };
}

export function buildLocalScorecard(params: {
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
}): ScorecardResult {
  const { candidateName, levelLabel, transcript } = params;
  const totalRaw = transcript.reduce((acc, item) => acc + item.score, 0);
  const overallScore =
    transcript.length > 0
      ? Math.round((totalRaw / (transcript.length * 10)) * 100)
      : 0;

  const readinessVerdict =
    overallScore >= 75
      ? "Interview Ready"
      : overallScore >= 55
      ? "Strong Foundation with Minor Gaps"
      : overallScore >= 35
      ? "Developing Proficiency"
      : "Needs Foundational Review";

  const sorted = [...transcript].sort((a, b) => b.score - a.score);
  const topTopics = sorted.slice(0, 3);
  const weakTopics = [...transcript]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);

  const strengths = topTopics.map(
    (t) => `${t.topic} (${t.score}/10): ${t.whatWasRight}`
  );
  const improvementAreas = weakTopics.map(
    (t) => `${t.topic} (${t.score}/10): ${t.whatWasMissingOrWrong}`
  );

  const executiveSummary = `${candidateName} completed the ${levelLabel} SAP R2R mock assessment with an overall score of ${overallScore}/100 (${readinessVerdict}). Performance was strongest in ${
    topTopics.map((t) => t.topic).join(", ") || "core topics"
  }. Focused revision on ${
    weakTopics.map((t) => t.topic).join(", ") || "highlighted gap areas"
  } will sharpen interview readiness for live corporate R2R roles.`;

  const topicNotes = transcript.map((t) => ({
    questionNumber: t.questionNumber,
    note: t.score >= 7 ? t.whatWasRight : t.whatWasMissingOrWrong,
  }));

  return {
    overallScore,
    readinessVerdict,
    executiveSummary,
    strengths,
    improvementAreas,
    topicNotes,
  };
}

export function buildLocalScorecardFromTranscript(
  candidateName: string,
  levelLabel: string,
  transcript: TranscriptEntry[]
): ScorecardResult {
  return buildLocalScorecard({
    candidateName,
    levelLabel,
    transcript: transcript.map((t) => ({
      questionNumber: t.questionNumber,
      topic: t.topic,
      question: t.question,
      answer: t.answer,
      score: t.evaluation.score,
      whatWasRight: t.evaluation.whatWasRight,
      whatWasMissingOrWrong: t.evaluation.whatWasMissingOrWrong,
    })),
  });
}
