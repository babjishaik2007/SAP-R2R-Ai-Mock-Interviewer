import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import {
  AvatarItem,
  ExperienceLevelMeta,
  QuestionItem,
  TranscriptEntry,
  VoiceSettings,
} from "../types/interview";
import { evaluateAnswerLocally } from "../utils/localFallback";
import {
  checkCloudTtsAvailability,
  prefetchTrainerAudio,
  speakText as speakEngineText,
  stopTrainerVoice,
  TtsEngineUsed,
} from "../utils/speech";
import { AvatarStage } from "./AvatarStage";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface InterviewRoomProps {
  candidateName: string;
  levelMeta: ExperienceLevelMeta;
  lockedAvatar: AvatarItem;
  questions: QuestionItem[];
  voiceSettings: VoiceSettings;
  onCompleteInterview: (transcript: TranscriptEntry[]) => void;
  onExitInterview: () => void;
  isGeneratingScorecard: boolean;
  scorecardError: string;
  onRetryScorecard: () => void;
}

export const InterviewRoom: React.FC<InterviewRoomProps> = ({
  candidateName,
  levelMeta,
  lockedAvatar,
  questions,
  voiceSettings,
  onCompleteInterview,
  onExitInterview,
  isGeneratingScorecard,
  scorecardError,
  onRetryScorecard,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [answerText, setAnswerText] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeVoiceEngine, setActiveVoiceEngine] = useState<TtsEngineUsed | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [ttsNotice, setTtsNotice] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const isFinishedQuestions = currentIndex >= totalQuestions;

  const speakText = (text: string) => {
    setTtsNotice("");
    setIsSpeaking(true);
    void speakEngineText(text, voiceSettings, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onEngineUsed: (engine, notice) => {
        setActiveVoiceEngine(engine);
        setTtsNotice(notice || "");
      },
    });
  };

  // Warm Cloud TTS capability check on mount so Q1 starts without delay
  useEffect(() => {
    void checkCloudTtsAvailability();
  }, []);

  // Background pre-fetch of next question audio while candidate answers current question
  useEffect(() => {
    const nextQ = questions[currentIndex + 1];
    if (!nextQ || isMuted || !voiceSettings.autoSpeak) return;
    void prefetchTrainerAudio(`Question ${currentIndex + 2}: ${nextQ.question}`, voiceSettings);
  }, [currentIndex, questions, isMuted, voiceSettings]);

  // Speak the opening greeting & Question 1 automatically on session start
  useEffect(() => {
    if (currentIndex !== 0 || !currentQuestion || isMuted || !voiceSettings.autoSpeak) {
      return;
    }

    const intro = `Welcome ${candidateName}. Let us begin your ${levelMeta.title} SAP R2R mock interview. Question 1: ${currentQuestion.question}`;
    speakText(intro);
  }, [currentIndex]);

  // Cleanup voice & mic on unmount
  useEffect(() => {
    return () => {
      stopTrainerVoice();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Scroll transcript to bottom smoothly when new messages arrive
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript, currentIndex, isEvaluating]);

  const handleReplayQuestion = () => {
    if (!currentQuestion) return;
    if (isMuted) setIsMuted(false);
    speakText(`Question ${currentIndex + 1}: ${currentQuestion.question}`);
  };

  const handleToggleMute = () => {
    if (!isMuted) {
      stopTrainerVoice();
      setIsSpeaking(false);
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
  };

  const handleToggleMic = () => {
    setMicError("");
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setMicError("Voice dictation is not supported in this browser. Please type your answer below.");
      return;
    }

    // Stop trainer audio before listening
    stopTrainerVoice();
    setIsSpeaking(false);

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    const baseText = answerText.trim() ? `${answerText.trim()} ` : "";
    let finalSegment = "";

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalSegment += `${result[0].transcript} `;
        } else {
          interim += result[0].transcript;
        }
      }
      setAnswerText(`${baseText}${finalSegment}${interim}`.trimStart());
    };

    recognition.onerror = (ev) => {
      setIsListening(false);
      if (ev.error === "not-allowed") {
        setMicError("Microphone permission was denied. Please allow mic access or type your answer.");
      } else if (ev.error !== "aborted") {
        setMicError(`Microphone stopped (${ev.error}). You can type or retry.`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setMicError("Could not start microphone. Please type your response.");
      setIsListening(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !answerText.trim() || isEvaluating) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    stopTrainerVoice();
    setIsSpeaking(false);
    setEvalError("");
    setIsEvaluating(true);

    const submittedAnswer = answerText.trim();
    const retryDelays = [1500, 3000, 4500];

    let evaluationResult = null as TranscriptEntry["evaluation"] | null;

    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
      try {
        const response = await fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateName,
            levelLabel: levelMeta.title,
            question: currentQuestion.question,
            topic: currentQuestion.topic,
            keyConcepts: currentQuestion.keyConcepts,
            ideal_concepts: currentQuestion.keyConcepts,
            keyTcodes: currentQuestion.keyTcodes,
            answer: submittedAnswer,
            questionNumber: currentIndex + 1,
            totalQuestions,
          }),
        });

        const contentType = response.headers.get("content-type") || "";
        const data = contentType.includes("application/json")
          ? await response.json().catch(() => null)
          : null;

        if (response.ok && data && typeof data.mentorFeedback === "string") {
          evaluationResult = data;
          break;
        }

        const isTransient =
          response.status === 503 ||
          response.status === 429 ||
          response.status === 502 ||
          response.status === 504 ||
          response.status >= 500;

        if (attempt < retryDelays.length && isTransient) {
          await new Promise((r) => setTimeout(r, retryDelays[attempt]));
          continue;
        }
        break;
      } catch {
        if (attempt < retryDelays.length) {
          await new Promise((r) => setTimeout(r, retryDelays[attempt]));
          continue;
        }
        break;
      }
    }

    // If API retries all failed due to server load/network, evaluate locally against ideal_concepts
    if (!evaluationResult) {
      evaluationResult = evaluateAnswerLocally({
        topic: currentQuestion.topic,
        answer: submittedAnswer,
        idealConcepts: currentQuestion.keyConcepts,
        keyTcodes: currentQuestion.keyTcodes,
      });
    }

    try {
      const newEntry: TranscriptEntry = {
        questionNumber: currentIndex + 1,
        questionId: currentQuestion.id,
        topic: currentQuestion.topic,
        question: currentQuestion.question,
        answer: submittedAnswer,
        evaluation: evaluationResult,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const updatedTranscript = [...transcript, newEntry];
      setTranscript(updatedTranscript);
      setAnswerText("");

      const nextIndex = currentIndex + 1;
      const nextQuestion = questions[nextIndex];

      if (nextIndex < totalQuestions && nextQuestion) {
        // Speak mentor feedback first, then ask next question
        setCurrentIndex(nextIndex);
        if (!isMuted && voiceSettings.autoSpeak) {
          const combinedSpeech = `${evaluationResult.mentorFeedback} Moving to Question ${nextIndex + 1}: ${nextQuestion.question}`;
          speakText(combinedSpeech);
        }
      } else {
        // All 10 questions completed — speak brief closing remark & trigger scorecard
        setCurrentIndex(nextIndex);
        if (!isMuted && voiceSettings.autoSpeak) {
          speakText(
            `${evaluationResult.mentorFeedback} That completes all 10 questions, ${candidateName}. Generating your Chanu SK Info Tech Assessment Scorecard now.`
          );
        }
        onCompleteInterview(updatedTranscript);
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const displayProgress = Math.min(currentIndex + 1, totalQuestions);
  const progressPercent = Math.round((transcript.length / totalQuestions) * 100);

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT PANE: Single Locked Chanu SK Avatar Frame + Voice Wave + Active Question */}
        <aside className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-[#0B1F3A] p-6 text-white">
          <div>
            {/* Locked Session Avatar Frame — 100% Clean, Sharp & Stationary */}
            <div className="flex flex-col items-center text-center">
              <div className="relative flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-2.5 rounded-2xl border-2 transition-opacity duration-300 ${
                    isSpeaking
                      ? "opacity-100 border-emerald-400/75 ring-2 ring-[#D4AF37]/55 shadow-[0_0_28px_rgba(16,185,129,0.38),0_0_18px_rgba(212,175,55,0.28)]"
                      : "opacity-0 border-transparent"
                  }`}
                />
                <div
                  className={`relative h-[320px] w-[280px] overflow-hidden rounded-xl border-2 transition-colors duration-300 ${
                    isSpeaking
                      ? "border-emerald-400 ring-2 ring-[#D4AF37]/80 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                      : "border-white/15"
                  }`}
                >
                  <AvatarStage
                    avatar={lockedAvatar}
                    imageError={avatarLoadError}
                    onImageError={() => setAvatarLoadError(true)}
                  />
                </div>
              </div>

              {/* Subtle Speaking... / Ready Indicator Badge beneath Stationary Portrait */}
              <div className="mt-4 flex h-7 items-center justify-center" aria-live="polite">
                {isSpeaking ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Speaking...</span>
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    {isEvaluating
                      ? "Evaluating conceptual accuracy..."
                      : isListening
                      ? "Listening to your answer..."
                      : "Session Avatar Locked · Ready"}
                  </span>
                )}
              </div>

              {/* Trainer Identity Metadata & Active Audio Engine Badge */}
              <div className="mt-2 space-y-1.5">
                <h2 className="text-lg font-bold tracking-tight text-white">Chanu SK</h2>
                <p className="text-xs text-slate-300">
                  Founder, Chanu SK Info Tech Pvt Ltd · 14+ Yrs SAP FICO & S/4HANA
                </p>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#D4AF37]/30 bg-[#122B4F] px-2.5 py-1 text-[11px] font-medium text-[#D4AF37]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSpeaking ? "bg-emerald-400 animate-pulse" : "bg-[#D4AF37]"
                    }`}
                  />
                  <span>
                    {activeVoiceEngine === "elevenlabs"
                      ? "ElevenLabs Cloned Voice • HD Audio"
                      : activeVoiceEngine === "google-indian"
                      ? "Indian Natural Voice Active • Cloud HD Audio"
                      : "Indian Natural Voice Active • Instant en-IN"}
                  </span>
                </div>
              </div>
            </div>

            {/* Audio Controls */}
            <div className="mt-5 flex items-center justify-center gap-2 border-y border-white/10 py-3">
              <button
                type="button"
                onClick={handleReplayQuestion}
                disabled={isFinishedQuestions}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-40 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Replay Question</span>
              </button>
              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-slate-300" />
                    <span>Unmute Voice</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>Mute Voice</span>
                  </>
                )}
              </button>
            </div>

            {ttsNotice && (
              <p className="mt-2 text-center text-[11px] text-amber-200/80">{ttsNotice}</p>
            )}

            {/* Current Active Question Box */}
            <div className="mt-5 rounded-xl border border-white/10 bg-[#122B4F]/80 p-5">
              {!isFinishedQuestions && currentQuestion ? (
                <>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#D4AF37]">
                    <span className="font-semibold">
                      Question {displayProgress} of {totalQuestions}
                    </span>
                    <span className="text-slate-300">{currentQuestion.topic}</span>
                  </div>
                  <p className="mt-2.5 text-[15px] font-medium leading-relaxed text-white">
                    {currentQuestion.question}
                  </p>
                </>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-sm font-semibold text-[#D4AF37]">
                    All 10 Questions Completed
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    Preparing your Chanu SK Info Tech Assessment Scorecard...
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
            <span>{levelMeta.title}</span>
            <button
              type="button"
              onClick={() => {
                stopTrainerVoice();
                onExitInterview();
              }}
              className="font-medium text-slate-300 hover:text-white hover:underline"
            >
              End Session
            </button>
          </div>
        </aside>

        {/* RIGHT PANE: Progress Tracker + Live Transcript + Mic/Text Input */}
        <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden min-h-[620px] max-h-[82vh]">
          {/* Top Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-6 py-4">
            <div>
              <p className="text-xs text-slate-500">
                Candidate: <span className="font-semibold text-[#0B1F3A]">{candidateName}</span> · {levelMeta.experienceRange}
              </p>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-200 sm:w-56">
                  <div
                    className="h-full bg-[#C8962E] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#0B1F3A]">
                  {transcript.length} / {totalQuestions} Answered
                </span>
              </div>
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums text-[#1D4ED8]">
              Q {displayProgress} / {totalQuestions}
            </div>
          </div>

          {/* Scrollable Interview Transcript */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {transcript.length === 0 && !isEvaluating && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                <p className="font-semibold text-[#0B1F3A]">
                  Welcome to your 1-on-1 SAP R2R Interview, {candidateName}.
                </p>
                <p className="mt-1.5 leading-relaxed">
                  Explain concepts naturally in your own words—focus on accounting logic, end-user workflows, and practical T-codes. Speak using the microphone button or type your explanation below.
                </p>
              </div>
            )}

            {transcript.map((entry) => (
              <div key={entry.questionId} className="space-y-3 border-b border-slate-100 pb-6 last:border-b-0">
                {/* Question Asked */}
                <div className="text-xs font-semibold text-slate-500">
                  Question {entry.questionNumber} · {entry.topic} · {entry.timestamp}
                </div>
                <p className="text-sm font-semibold text-[#0B1F3A]">{entry.question}</p>

                {/* Candidate Response */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs font-semibold text-slate-500">Your Answer</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {entry.answer}
                  </p>
                </div>

                {/* Chanu SK Mentor Feedback */}
                <div className="rounded-lg border border-[#0B1F3A]/15 bg-[#0B1F3A]/[0.02] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B1F3A]">
                      Chanu SK Mentor Feedback
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#C8962E]">
                      {entry.evaluation.understandingLevel} · {entry.evaluation.score} / 10
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-800">
                    {entry.evaluation.mentorFeedback}
                  </p>

                  <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2 text-xs">
                    <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-2.5">
                      <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>What Was Right</span>
                      </div>
                      <p className="mt-1 leading-relaxed text-emerald-950">
                        {entry.evaluation.whatWasRight}
                      </p>
                    </div>
                    <div className="rounded-md border border-amber-200 bg-amber-50/60 p-2.5">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Gaps / Key Points</span>
                      </div>
                      <p className="mt-1 leading-relaxed text-amber-950">
                        {entry.evaluation.whatWasMissingOrWrong}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isEvaluating && (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
                <span>Chanu SK is reviewing your conceptual answer...</span>
              </div>
            )}

            {isFinishedQuestions && isGeneratingScorecard && (
              <div className="flex items-center gap-3 rounded-lg border border-[#C8962E]/40 bg-[#C8962E]/5 px-4 py-4 text-sm font-medium text-[#0B1F3A]">
                <Loader2 className="h-4 w-4 animate-spin text-[#C8962E]" />
                <span>Compiling your Chanu SK Info Tech Assessment Scorecard...</span>
              </div>
            )}

            {scorecardError && (
              <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{scorecardError}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetryScorecard}
                  className="self-start rounded-md bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                >
                  Retry Scorecard Generation
                </button>
              </div>
            )}

            <div ref={transcriptEndRef} />
          </div>

          {/* Bottom Candidate Input Box */}
          {!isFinishedQuestions && (
            <form
              onSubmit={handleSubmitAnswer}
              className="border-t border-slate-200 bg-slate-50/80 p-4 sm:px-6"
            >
              {evalError && (
                <div className="mb-2.5 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{evalError}</span>
                </div>
              )}
              {micError && (
                <div className="mb-2.5 flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{micError}</span>
                </div>
              )}

              <textarea
                rows={3}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (answerText.trim() && !isEvaluating) {
                      handleSubmitAnswer(e);
                    }
                  }
                }}
                disabled={isEvaluating}
                placeholder="Explain your answer clearly in your own words (mention accounting logic or SAP T-codes where relevant). Press Enter to submit or Shift+Enter for a new line..."
                className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 disabled:opacity-60"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleToggleMic}
                  disabled={isEvaluating}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isListening
                      ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                      : "border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-100"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-4 w-4" />
                      <span>Stop Listening</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 text-[#1D4ED8]" />
                      <span>Speak Answer</span>
                    </>
                  )}
                </button>

                <button
                  type="submit"
                  disabled={!answerText.trim() || isEvaluating}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#122B4F] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Evaluating...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Answer</span>
                      <Send className="h-3.5 w-3.5 text-[#D4AF37]" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
