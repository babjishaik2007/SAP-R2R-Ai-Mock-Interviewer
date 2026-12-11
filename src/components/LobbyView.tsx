import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Globe,
  KeyRound,
  Mic,
  Phone,
  ShieldCheck,
  UserCheck,
  Youtube,
} from "lucide-react";
import { EXPERIENCE_LEVELS } from "../data/syllabus";
import {
  AccessValidationResult,
  ExperienceLevelId,
  SavedScorecardRecord,
} from "../types/interview";

interface LobbyViewProps {
  candidateName: string;
  onChangeCandidateName: (name: string) => void;
  studentAccessCode: string;
  onChangeStudentAccessCode: (code: string) => void;
  accessValidation: AccessValidationResult;
  selectedLevel: ExperienceLevelId;
  onSelectLevel: (level: ExperienceLevelId) => void;
  onStartInterview: () => void;
  activeSection: "portal" | "history";
  onChangeSection: (section: "portal" | "history") => void;
  history: SavedScorecardRecord[];
  onViewSavedScorecard: (record: SavedScorecardRecord) => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  candidateName,
  onChangeCandidateName,
  studentAccessCode,
  onChangeStudentAccessCode,
  accessValidation,
  selectedLevel,
  onSelectLevel,
  onStartInterview,
  activeSection,
  onChangeSection,
  history,
  onViewSavedScorecard,
}) => {
  const [nameError, setNameError] = useState("");
  const [codeError, setCodeError] = useState("");

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;
    if (!candidateName.trim()) {
      setNameError("Please enter your full name to begin the mock interview.");
      hasError = true;
    } else {
      setNameError("");
    }

    if (!accessValidation.valid) {
      setCodeError(accessValidation.message);
      hasError = true;
    } else {
      setCodeError("");
    }

    if (hasError) return;
    onStartInterview();
  };

  if (activeSection === "history") {
    return (
      <section className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#C8962E]">
              Chanu SK Info Tech Pvt Ltd · Assessment Archive
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] md:text-3xl">
              Past Interview Scorecards
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onChangeSection("portal")}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#122B4F] whitespace-nowrap shrink-0"
          >
            New Mock Interview
          </button>
        </div>

        {history.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white/95 p-12 text-center shadow-[0_14px_35px_-16px_rgba(11,31,58,0.12)] backdrop-blur-md">
            <BookOpen className="mx-auto h-9 w-9 text-slate-400" />
            <h2 className="mt-3 text-base font-semibold text-[#0B1F3A]">
              No completed interviews yet
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Complete a 10-question corporate R2R mock interview to generate and store your official assessment scorecard.
            </p>
            <button
              type="button"
              onClick={() => onChangeSection("portal")}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#122B4F]"
            >
              Start Your First Session
            </button>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-[0_14px_35px_-16px_rgba(11,31,58,0.12)] backdrop-blur-md">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Experience Level</th>
                  <th className="px-5 py-3.5">Completed</th>
                  <th className="px-5 py-3.5 text-right">Score</th>
                  <th className="px-5 py-3.5">Readiness</th>
                  <th className="px-5 py-3.5 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-[#0B1F3A]">{rec.candidateName}</td>
                    <td className="px-5 py-3.5 text-slate-600">{rec.levelLabel}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {new Date(rec.completedAt).toLocaleDateString(undefined, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#0B1F3A]">
                      {rec.scorecard.overallScore} / 100
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{rec.scorecard.readinessVerdict}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onViewSavedScorecard(rec)}
                        className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap"
                      >
                        Open Scorecard
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="bg-[radial-gradient(ellipse_at_top,_rgba(200,150,46,0.08),_transparent_55%)]">
      {/* Mobile Section Switcher (Mock Interview / Past Scorecards) */}
      <div className="mx-auto max-w-[1280px] px-6 pt-5 md:hidden">
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white/90 p-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => onChangeSection("portal")}
            className="flex-1 rounded-md bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white shadow-xs"
          >
            Mock Interview
          </button>
          <button
            type="button"
            onClick={() => onChangeSection("history")}
            className="flex-1 rounded-md px-3 py-1.5 text-xs font-medium text-slate-600"
          >
            Past Scorecards
          </button>
        </div>
      </div>

      {/* Hero Banner: Deep Navy & Slate Corporate Academy Header */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-[#071428] via-[#0B1F3A] to-[#112B4F] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#D4AF37]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1360px] px-6 py-9 md:py-11">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Hero Editorial Intro */}
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold tracking-wide text-[#D4AF37]">
                Chanu SK Info Tech Pvt Ltd · SAP R2R Interview Portal
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl lg:leading-[1.15]">
                SAP Record to Report (R2R) AI Mock Interviewer
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                Experience a realistic 1-on-1 technical evaluation modeled on global R2R hiring standards. Answers are graded strictly on conceptual accounting logic and practical workflow accuracy.
              </p>
            </div>

            {/* Right Hero Assessment Highlights */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-md space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
                  Live Interview Format
                </p>
                <div className="space-y-2.5 text-xs text-slate-200">
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>10 role-calibrated R2R questions per live session</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mic className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Voice-guided interview room with mic or text input</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>Instant mentor feedback &amp; 100-point Assessment Scorecard</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace: Student Plan Rules & Portal Labels + Session Configuration */}
      <section className="mx-auto max-w-[1280px] px-6 py-9 space-y-5">
        {/* Prominent Labels Section: Student Plan Rules + Official Website, YouTube & Contact Links */}
        <div
          aria-label="Student Plan Rules and Institute Links"
          className="rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-r from-[#0B1F3A] via-[#10294C] to-[#0B1F3A] p-4 sm:p-5 text-white shadow-[0_16px_40px_-16px_rgba(11,31,58,0.35)] space-y-4"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold tracking-wide text-[#D4AF37]">
                Student Plan Rules &amp; Session Quotas
              </p>
              <p className="text-sm font-medium text-slate-200">
                Review your active mock interview allowances before entering the evaluation room:
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                <FileCheck2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>10 Questions per Mock Test</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-100 backdrop-blur-sm">
                <CalendarClock className="h-3.5 w-3.5 text-emerald-300" />
                <span>Max 2 Sessions / Day</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold text-amber-100 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>60-Day Validity (10 Tests Total)</span>
              </span>
            </div>
          </div>

          {/* Official Links & Contact Labels */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.chanusk.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-bold text-[#F5D67B] transition-colors hover:bg-[#D4AF37]/25"
              >
                <Globe className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Website: www.chanusk.com</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>

              <a
                href="https://www.youtube.com/channel/UCPR9FMvrH5s-XSlgJjqipkQ"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-red-400/50 bg-red-500/15 px-3.5 py-1.5 text-xs font-bold text-red-100 transition-colors hover:bg-red-500/25"
              >
                <Youtube className="h-3.5 w-3.5 text-red-400" />
                <span>YouTube Channel</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D4AF37]">
                <Phone className="h-3.5 w-3.5" />
                <span>Contact:</span>
              </span>
              <a
                href="tel:+919014791883"
                className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono font-semibold text-white hover:bg-white/20"
              >
                9014791883
              </a>
              <a
                href="tel:+919848533345"
                className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono font-semibold text-white hover:bg-white/20"
              >
                9848533345
              </a>
              <a
                href="tel:+918309168288"
                className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono font-semibold text-white hover:bg-white/20"
              >
                8309168288
              </a>
            </div>
          </div>
        </div>

        {/* Configure Your Interview Session Glassmorphic Card */}
        <form
          onSubmit={handleLaunch}
          className="rounded-2xl border border-slate-200/90 bg-white/95 p-6 md:p-8 shadow-[0_20px_50px_-18px_rgba(11,31,58,0.14)] backdrop-blur-md"
        >
          <div className="border-b border-slate-100 pb-5">
            <h2 className="font-display text-xl font-bold text-[#0B1F3A] md:text-2xl">
              Configure Your Interview Session
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Enter your full name, validate your Student Access Code, and choose your R2R experience tier.
            </p>
          </div>

          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="candidate-name"
                  className="block text-sm font-semibold text-[#0B1F3A]"
                >
                  Candidate Full Name
                </label>
                <input
                  id="candidate-name"
                  type="text"
                  value={candidateName}
                  onChange={(e) => {
                    onChangeCandidateName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  placeholder="e.g., Arjun Reddy"
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B1F3A] placeholder:text-slate-400 transition-shadow focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                />
                {nameError && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{nameError}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="student-access-code"
                  className="block text-sm font-semibold text-[#0B1F3A]"
                >
                  Student Access Code
                </label>
                <div className="relative mt-2">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="student-access-code"
                    type="text"
                    value={studentAccessCode}
                    onChange={(e) => {
                      onChangeStudentAccessCode(e.target.value.toUpperCase());
                      if (codeError) setCodeError("");
                    }}
                    placeholder="Enter assigned access code"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-[#0B1F3A] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 transition-shadow focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                  />
                </div>
              </div>
            </div>

            {/* Live Student Access Status / Limit Notification */}
            {studentAccessCode.trim() && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs ${
                  accessValidation.valid
                    ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    {accessValidation.valid ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    )}
                    <span>{accessValidation.message}</span>
                  </div>
                  {accessValidation.valid && (
                    <span className="font-mono text-[11px] font-semibold text-emerald-800 tabular-nums">
                      {accessValidation.isUnlimited
                        ? "Unlimited · Owner Master Code"
                        : `Today: ${accessValidation.dailyUsedToday} / 2 · ${accessValidation.daysRemaining}d left`}
                    </span>
                  )}
                </div>
              </div>
            )}

            {!studentAccessCode.trim() && codeError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{codeError}</span>
              </div>
            )}

            {/* Experience Level Cards (Zero Syllabus or Question Bank Count mentions) */}
            <div>
              <span className="block text-sm font-semibold text-[#0B1F3A]">
                Select Experience Level
              </span>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {EXPERIENCE_LEVELS.map((lvl) => {
                  const isSelected = selectedLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onSelectLevel(lvl.id)}
                      className={`group flex flex-col justify-between rounded-xl border p-4.5 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-[#0B1F3A] bg-gradient-to-br from-[#0B1F3A]/[0.05] via-white to-[#C8962E]/[0.08] ring-2 ring-[#0B1F3A]/85 shadow-[0_12px_28px_-12px_rgba(11,31,58,0.22)]"
                          : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-[#C8962E]/70 hover:shadow-md"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#0B1F3A]">
                            {lvl.title}
                          </span>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? "border-[#C8962E] bg-[#C8962E] text-white"
                                : "border-slate-300 bg-white group-hover:border-[#C8962E]"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#C8962E]">
                          {lvl.experienceRange}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {lvl.subtitle}
                        </p>
                      </div>
                      <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-500">
                        {lvl.focusAreas.slice(0, 2).join(" · ")}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Session Summary + Primary Launch CTA */}
            <div className="flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600">
                <span className="font-semibold text-[#0B1F3A]">Session Summary:</span>
                <span>10 Questions per Mock Test</span>
                <span aria-hidden="true">·</span>
                <span>Max 2 Sessions / Day</span>
                <span aria-hidden="true">·</span>
                <span>60-Day Validity (10 Tests Total)</span>
              </div>

              <button
                type="submit"
                disabled={Boolean(studentAccessCode.trim()) && !accessValidation.valid}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#122B4F] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8962E] whitespace-nowrap shrink-0"
              >
                <span>Start Mock Interview</span>
                <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
};
