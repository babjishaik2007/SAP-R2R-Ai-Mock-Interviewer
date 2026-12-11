export type ExperienceLevelId = "fresher" | "1-2-years" | "3-5-years" | "5-8-years";

export interface ExperienceLevelMeta {
  id: ExperienceLevelId;
  title: string;
  experienceRange: string;
  subtitle: string;
  focusAreas: string[];
}

export interface QuestionItem {
  id: string;
  level: ExperienceLevelId;
  topic: string;
  question: string;
  keyConcepts: string[];
  keyTcodes: string[];
}

export interface AvatarItem {
  id: string;
  name: string;
  url: string;
  isDefault?: boolean;
}

export interface BrandingSettings {
  companyLogoUrl: string;
  primaryPromoImageUrl: string;
  primaryPromoTitle: string;
  primaryPromoRole: string;
  primaryPromoSummary: string;
  secondaryPromoImageUrl: string;
  secondaryPromoTitle: string;
  secondaryPromoRole: string;
  secondaryPromoSummary: string;
}

export type VoiceEngineType = "indian-en-in" | "elevenlabs";
export type GoogleIndianVoiceName = "en-IN-Chirp3-HD-Orus" | "en-IN-Neural2-B";

export interface VoiceSettings {
  voiceEngine: VoiceEngineType;
  googleVoiceName: GoogleIndianVoiceName;
  elevenLabsApiKey: string;
  elevenLabsVoiceId: string;
  autoSpeak: boolean;
  speechRate: number; // 0.8 to 1.25 (default 0.98)
  speechPitch: number; // 0.8 to 1.15 (default 0.95)
}

export interface EvaluationResult {
  score: number;
  understandingLevel: "Strong" | "Partial" | "Needs Improvement";
  whatWasRight: string;
  whatWasMissingOrWrong: string;
  mentorFeedback: string;
}

export interface TranscriptEntry {
  questionNumber: number;
  questionId: string;
  topic: string;
  question: string;
  answer: string;
  evaluation: EvaluationResult;
  timestamp: string;
}

export interface ScorecardResult {
  overallScore: number;
  readinessVerdict: string;
  executiveSummary: string;
  strengths: string[];
  improvementAreas: string[];
  topicNotes: Array<{
    questionNumber: number;
    note: string;
  }>;
}

export interface SavedScorecardRecord {
  id: string;
  candidateName: string;
  levelId: ExperienceLevelId;
  levelLabel: string;
  completedAt: string;
  scorecard: ScorecardResult;
  transcript: TranscriptEntry[];
}

export interface StudentAccessCode {
  id: string;
  code: string;
  studentLabel: string;
  createdAt: string;
  activatedAt: string | null;
  totalUsed: number;
  dailyUsage: Record<string, number>;
  isActive: boolean;
  isUnlimited?: boolean;
}

export interface AccessValidationResult {
  valid: boolean;
  isUnlimited?: boolean;
  status:
    | "empty"
    | "ok"
    | "invalid"
    | "revoked"
    | "expired"
    | "quota_exhausted"
    | "daily_limit";
  message: string;
  testsRemaining: number;
  daysRemaining: number;
  dailyUsedToday: number;
  record?: StudentAccessCode;
}

