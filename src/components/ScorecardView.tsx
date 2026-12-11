import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Printer,
  RotateCcw,
  Target,
} from "lucide-react";
import {
  AvatarItem,
  ScorecardResult,
  TranscriptEntry,
} from "../types/interview";

interface ScorecardViewProps {
  candidateName: string;
  levelLabel: string;
  completedAt: string;
  lockedAvatar: AvatarItem;
  scorecard: ScorecardResult;
  transcript: TranscriptEntry[];
  onStartNewSession: () => void;
}

export const ScorecardView: React.FC<ScorecardViewProps> = ({
  candidateName,
  levelLabel,
  completedAt,
  lockedAvatar,
  scorecard,
  transcript,
  onStartNewSession,
}) => {
  const [showFullTranscript, setShowFullTranscript] = useState(false);

  const noteMap = new Map<number, string>();
  scorecard.topicNotes.forEach((item) => {
    noteMap.set(item.questionNumber, item.note);
  });

  const scoreColorClass =
    scorecard.overallScore >= 75
      ? "text-emerald-700"
      : scorecard.overallScore >= 50
      ? "text-[#C8962E]"
      : "text-red-700";

  return (
    <section className="mx-auto max-w-[1160px] px-6 py-10 space-y-8">
      {/* Official Scorecard Header Banner */}
      <div className="rounded-xl border border-slate-200 bg-[#0B1F3A] p-6 text-white md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <img
              src={lockedAvatar.url}
              alt="Chanu SK"
              referrerPolicy="no-referrer"
              className="hidden h-20 w-20 shrink-0 rounded-lg border border-[#D4AF37]/60 object-cover object-top sm:block"
            />
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#D4AF37]">
                Chanu SK Info Tech Pvt Ltd · Official Evaluation
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl">
                Chanu SK Info Tech Assessment Scorecard
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                <span>Candidate: {candidateName}</span>
                <span aria-hidden="true">·</span>
                <span>{levelLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {new Date(completedAt).toLocaleDateString(undefined, {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
            <span className="text-xs font-medium text-slate-300">Overall Score</span>
            <div className="mt-0.5 flex items-baseline gap-1 font-mono tabular-nums">
              <span className="text-4xl font-bold text-[#D4AF37]">
                {scorecard.overallScore}
              </span>
              <span className="text-lg text-slate-400">/ 100</span>
            </div>
            <span className="mt-1 text-xs font-semibold text-white">
              {scorecard.readinessVerdict}
            </span>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-xs font-semibold text-[#D4AF37]">
            Chanu SK&apos;s Executive Mentor Assessment
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            {scorecard.executiveSummary}
          </p>
        </div>
      </div>

      {/* Topic-Wise Strengths & Improvement Areas */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-5 w-5 text-emerald-700" />
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Topic-Wise Strengths
            </h2>
          </div>
          <ul className="mt-4 space-y-3">
            {scorecard.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Target className="h-5 w-5 text-[#C8962E]" />
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Priority Improvement Areas
            </h2>
          </div>
          <ul className="mt-4 space-y-3">
            {scorecard.improvementAreas.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8962E]" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Question-by-Question Performance Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Question-by-Question Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Evaluated conceptually on SAP R2R end-user accuracy and T-code application
            </p>
          </div>
          <div className={`font-mono text-sm font-bold tabular-nums ${scoreColorClass}`}>
            Total: {scorecard.overallScore} / 100
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3 w-14">#</th>
                <th className="px-5 py-3">SAP R2R Topic</th>
                <th className="px-5 py-3">Assessment Note</th>
                <th className="px-5 py-3">Proficiency</th>
                <th className="px-5 py-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transcript.map((item) => (
                <tr key={item.questionId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold tabular-nums text-slate-500">
                    {String(item.questionNumber).padStart(2, "0")}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#0B1F3A]">{item.topic}</td>
                  <td className="px-5 py-3.5 text-xs leading-relaxed text-slate-600">
                    {noteMap.get(item.questionNumber) || item.evaluation.whatWasRight}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {item.evaluation.understandingLevel}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#0B1F3A]">
                    {item.evaluation.score} / 10
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expandable Full Transcript */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setShowFullTranscript((prev) => !prev)}
          className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-slate-50/60"
        >
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Full Interview Transcript & Detailed Feedback
            </h3>
            <p className="text-xs text-slate-500">
              Inspect every question, your recorded response, and Chanu SK&apos;s conceptual review
            </p>
          </div>
          {showFullTranscript ? (
            <ChevronUp className="h-5 w-5 text-slate-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-slate-500" />
          )}
        </button>

        {showFullTranscript && (
          <div className="divide-y divide-slate-100 border-t border-slate-200 px-6 py-4">
            {transcript.map((entry) => (
              <div key={entry.questionId} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#1D4ED8]">
                    Q{entry.questionNumber} · {entry.topic}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#0B1F3A]">
                    {entry.evaluation.score} / 10
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#0B1F3A]">{entry.question}</p>
                <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700 whitespace-pre-wrap">
                  <span className="font-semibold text-slate-900">Your Answer: </span>
                  {entry.answer}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-emerald-700">Right: </span>
                  {entry.evaluation.whatWasRight}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-amber-800">Gaps / To Note: </span>
                  {entry.evaluation.whatWasMissingOrWrong}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap"
        >
          <Printer className="h-4 w-4 text-slate-600" />
          <span>Print / Save PDF</span>
        </button>

        <button
          type="button"
          onClick={onStartNewSession}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#122B4F] whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4 text-[#D4AF37]" />
          <span>Start New Mock Interview</span>
        </button>
      </div>
    </section>
  );
};
