/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Award, ExternalLink, Globe, Phone, Youtube } from "lucide-react";
import { AdminModal } from "./components/AdminModal";
import { AdminPinModal } from "./components/AdminPinModal";
import { InterviewRoom } from "./components/InterviewRoom";
import { LobbyView } from "./components/LobbyView";
import { ScorecardView } from "./components/ScorecardView";
import { EXPERIENCE_LEVELS } from "./data/syllabus";
import {
  AvatarItem,
  BrandingSettings,
  ExperienceLevelId,
  QuestionItem,
  SavedScorecardRecord,
  ScorecardResult,
  StudentAccessCode,
  TranscriptEntry,
  VoiceSettings,
} from "./types/interview";
import { buildLocalScorecardFromTranscript } from "./utils/localFallback";
import { stopTrainerVoice } from "./utils/speech";
import {
  consumeAccessCodeSession,
  DEFAULT_COMPANY_LOGO_URL,
  loadAccessCodes,
  loadAdminPin,
  loadAvatars,
  loadBrandingSettings,
  loadCustomFavicon,
  loadHistory,
  loadLastStudentCode,
  loadQuestionBank,
  loadVoiceSettings,
  pickRandomSessionAvatar,
  saveAccessCodes,
  saveAdminPin,
  saveAvatars,
  saveBrandingSettings,
  saveCustomFavicon,
  saveLastStudentCode,
  saveQuestionBank,
  saveScorecardRecord,
  saveVoiceSettings,
  selectSessionQuestions,
  syncDocumentHeadBranding,
  validateStudentAccessCode,
} from "./utils/storage";

type ViewMode = "lobby" | "interview" | "scorecard";

export function App() {
  const [avatars, setAvatars] = useState<AvatarItem[]>(() => loadAvatars());
  const [branding, setBranding] = useState<BrandingSettings>(() =>
    loadBrandingSettings()
  );
  const [customFavicon, setCustomFavicon] = useState<string>(() =>
    loadCustomFavicon()
  );
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() =>
    loadVoiceSettings()
  );
  const [questionBank, setQuestionBank] = useState<QuestionItem[]>(() =>
    loadQuestionBank()
  );
  const [history, setHistory] = useState<SavedScorecardRecord[]>(() =>
    loadHistory()
  );
  const [accessCodes, setAccessCodes] = useState<StudentAccessCode[]>(() =>
    loadAccessCodes()
  );
  const [adminPin, setAdminPin] = useState<string>(() => loadAdminPin());

  // Navigation & Stealth Admin modal state
  const [viewMode, setViewMode] = useState<ViewMode>("lobby");
  const [lobbySection, setLobbySection] = useState<"portal" | "history">("portal");
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const logoTapTimestampsRef = useRef<number[]>([]);

  // Candidate Intake state
  const [candidateName, setCandidateName] = useState("");
  const [studentAccessCode, setStudentAccessCode] = useState(() => loadLastStudentCode());
  const [selectedLevel, setSelectedLevel] = useState<ExperienceLevelId>("fresher");

  // Active Mock Interview Session state (avatar & questions locked for entire session)
  const [sessionAvatar, setSessionAvatar] = useState<AvatarItem | null>(null);
  const [sessionQuestions, setSessionQuestions] = useState<QuestionItem[]>([]);
  const [sessionLevelMeta, setSessionLevelMeta] = useState(EXPERIENCE_LEVELS[0]);
  const [activeScorecardRecord, setActiveScorecardRecord] =
    useState<SavedScorecardRecord | null>(null);

  // Scorecard generation state
  const [pendingTranscript, setPendingTranscript] = useState<TranscriptEntry[]>([]);
  const [isGeneratingScorecard, setIsGeneratingScorecard] = useState(false);
  const [scorecardError, setScorecardError] = useState("");
  const [primaryImgError, setPrimaryImgError] = useState(false);
  const [secondaryImgError, setSecondaryImgError] = useState(false);

  useEffect(() => {
    saveAvatars(avatars);
  }, [avatars]);

  useEffect(() => {
    saveBrandingSettings(branding);
    setPrimaryImgError(false);
    setSecondaryImgError(false);
  }, [branding]);

  useEffect(() => {
    saveCustomFavicon(customFavicon);
    syncDocumentHeadBranding(
      customFavicon || branding.companyLogoUrl || DEFAULT_COMPANY_LOGO_URL
    );
  }, [customFavicon, branding.companyLogoUrl]);

  useEffect(() => {
    saveVoiceSettings(voiceSettings);
  }, [voiceSettings]);

  useEffect(() => {
    saveQuestionBank(questionBank);
  }, [questionBank]);

  useEffect(() => {
    saveAccessCodes(accessCodes);
  }, [accessCodes]);

  useEffect(() => {
    saveAdminPin(adminPin);
  }, [adminPin]);

  useEffect(() => {
    saveLastStudentCode(studentAccessCode);
  }, [studentAccessCode]);

  // Secret URL parameter check: ?admin=chanu14 immediately opens Admin PIN prompt
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "chanu14") {
      setIsPinModalOpen(true);
    }
  }, []);

  const accessValidation = validateStudentAccessCode(accessCodes, studentAccessCode);

  const handleStartInterview = () => {
    const check = validateStudentAccessCode(accessCodes, studentAccessCode);
    if (!check.valid) {
      return;
    }

    // Deduct 1 session from total quota, set 60-day activation if first time, and increment today's count
    setAccessCodes((prev) => consumeAccessCodeSession(prev, studentAccessCode));

    const levelMeta =
      EXPERIENCE_LEVELS.find((l) => l.id === selectedLevel) || EXPERIENCE_LEVELS[0];
    // CRITICAL: Automatically & randomly pick ONE avatar from pool and lock it for this session
    const chosenAvatar = pickRandomSessionAvatar(avatars);
    const drawnQuestions = selectSessionQuestions(questionBank, selectedLevel, 10);

    setSessionLevelMeta(levelMeta);
    setSessionAvatar(chosenAvatar);
    setSessionQuestions(drawnQuestions);
    setPendingTranscript([]);
    setScorecardError("");
    setActiveScorecardRecord(null);
    setViewMode("interview");
  };

  const generateFinalScorecard = async (transcriptToScore: TranscriptEntry[]) => {
    setPendingTranscript(transcriptToScore);
    setIsGeneratingScorecard(true);
    setScorecardError("");

    const retryDelays = [1500, 3000, 4500];
    let scorecardResult: ScorecardResult | null = null;

    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
      try {
        const response = await fetch("/api/scorecard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateName: candidateName.trim(),
            levelLabel: sessionLevelMeta.title,
            transcript: transcriptToScore.map((t) => ({
              questionNumber: t.questionNumber,
              topic: t.topic,
              question: t.question,
              answer: t.answer,
              score: t.evaluation.score,
              whatWasRight: t.evaluation.whatWasRight,
              whatWasMissingOrWrong: t.evaluation.whatWasMissingOrWrong,
            })),
          }),
        });

        const contentType = response.headers.get("content-type") || "";
        const data = contentType.includes("application/json")
          ? ((await response.json().catch(() => null)) as ScorecardResult | null)
          : null;

        if (response.ok && data && typeof data.overallScore === "number") {
          scorecardResult = {
            overallScore: data.overallScore,
            readinessVerdict: data.readinessVerdict,
            executiveSummary: data.executiveSummary,
            strengths: data.strengths,
            improvementAreas: data.improvementAreas,
            topicNotes: data.topicNotes,
          };
          break;
        }

        if (attempt < retryDelays.length) {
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

    if (!scorecardResult) {
      scorecardResult = buildLocalScorecardFromTranscript(
        candidateName.trim(),
        sessionLevelMeta.title,
        transcriptToScore
      );
    }

    const record: SavedScorecardRecord = {
      id: `scorecard-${Date.now()}`,
      candidateName: candidateName.trim(),
      levelId: sessionLevelMeta.id,
      levelLabel: sessionLevelMeta.title,
      completedAt: new Date().toISOString(),
      scorecard: scorecardResult,
      transcript: transcriptToScore,
    };

    saveScorecardRecord(record);
    setHistory(loadHistory());
    setActiveScorecardRecord(record);
    setViewMode("scorecard");
    setIsGeneratingScorecard(false);
  };

  const handleNavClick = (target: "portal" | "history") => {
    if (viewMode === "interview") {
      stopTrainerVoice();
    }
    setViewMode("lobby");
    setLobbySection(target);
  };

  const handleLogoTap = () => {
    const now = Date.now();
    const recentTaps = logoTapTimestampsRef.current.filter((t) => now - t <= 2500);
    recentTaps.push(now);
    logoTapTimestampsRef.current = recentTaps;

    if (recentTaps.length >= 5) {
      logoTapTimestampsRef.current = [];
      setIsPinModalOpen(true);
      return;
    }

    handleNavClick("portal");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract (Zero Admin Button Visible to Students) */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3">
          {/* Zone 1: Brand Logo + Title + Tagline (5 rapid taps triggers stealth Admin PIN) */}
          <button
            type="button"
            onClick={handleLogoTap}
            className="flex items-center gap-3 text-left shrink-0 select-none transition-opacity hover:opacity-85"
          >
            {branding.companyLogoUrl ? (
              <img
                src={branding.companyLogoUrl}
                alt="Chanu SK Info Tech Logo"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-contain p-0.5 shrink-0"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/75 bg-gradient-to-br from-[#0B1F3A] to-[#122B4F] font-display text-xs font-extrabold tracking-wider text-[#D4AF37] shadow-xs"
              >
                CSK
              </span>
            )}
            <span className="flex flex-col leading-tight">
              <span className="font-display text-lg font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap">
                Chanu SK Info Tech
              </span>
              <span className="text-[11px] font-semibold tracking-wide text-[#C8962E] whitespace-nowrap">
                No-1 SAP Training Institute In India
              </span>
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links (No Syllabus tab for students) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => handleNavClick("portal")}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-[#0B1F3A] ${
                viewMode === "lobby" && lobbySection === "portal"
                  ? "text-[#0B1F3A] font-semibold underline underline-offset-4 decoration-[#C8962E] decoration-2"
                  : ""
              }`}
            >
              Mock Interview
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("history")}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-[#0B1F3A] ${
                viewMode === "lobby" && lobbySection === "history"
                  ? "text-[#0B1F3A] font-semibold underline underline-offset-4 decoration-[#C8962E] decoration-2"
                  : ""
              }`}
            >
              Past Scorecards
            </button>
          </nav>

          {/* Zone 3: Candidate Portal Status (No Admin Button) */}
          <div className="flex items-center shrink-0 text-xs font-medium text-slate-600 whitespace-nowrap">
            {accessValidation.record ? (
              <span className="font-mono tabular-nums text-[#0B1F3A]">
                {accessValidation.isUnlimited
                  ? "Owner Unlimited Access"
                  : `Tests Remaining: ${accessValidation.testsRemaining} of 10`}
              </span>
            ) : (
              <span>R2R Assessment Portal</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {viewMode === "lobby" && (
          <LobbyView
            candidateName={candidateName}
            onChangeCandidateName={setCandidateName}
            studentAccessCode={studentAccessCode}
            onChangeStudentAccessCode={setStudentAccessCode}
            accessValidation={accessValidation}
            selectedLevel={selectedLevel}
            onSelectLevel={setSelectedLevel}
            onStartInterview={handleStartInterview}
            activeSection={lobbySection}
            onChangeSection={setLobbySection}
            history={history}
            onViewSavedScorecard={(rec) => {
              setCandidateName(rec.candidateName);
              setSessionAvatar(pickRandomSessionAvatar(avatars));
              setActiveScorecardRecord(rec);
              setViewMode("scorecard");
            }}
          />
        )}

        {viewMode === "interview" && sessionAvatar && sessionQuestions.length > 0 && (
          <InterviewRoom
            candidateName={candidateName.trim()}
            levelMeta={sessionLevelMeta}
            lockedAvatar={sessionAvatar}
            questions={sessionQuestions}
            voiceSettings={voiceSettings}
            onCompleteInterview={generateFinalScorecard}
            onExitInterview={() => {
              stopTrainerVoice();
              setViewMode("lobby");
              setLobbySection("portal");
            }}
            isGeneratingScorecard={isGeneratingScorecard}
            scorecardError={scorecardError}
            onRetryScorecard={() => generateFinalScorecard(pendingTranscript)}
          />
        )}

        {viewMode === "scorecard" && activeScorecardRecord && (
          <ScorecardView
            candidateName={activeScorecardRecord.candidateName}
            levelLabel={activeScorecardRecord.levelLabel}
            completedAt={activeScorecardRecord.completedAt}
            lockedAvatar={sessionAvatar || avatars[0]}
            scorecard={activeScorecardRecord.scorecard}
            transcript={activeScorecardRecord.transcript}
            onStartNewSession={() => {
              setViewMode("lobby");
              setLobbySection("portal");
              setActiveScorecardRecord(null);
            }}
          />
        )}
      </main>

      {/* Equal-Size Leadership Promotional Showcase + Official Contact & Links Footer */}
      <footer className="no-print border-t border-slate-200 bg-gradient-to-br from-[#071428] via-[#0B1F3A] to-[#112B4F] text-white">
        <div className="mx-auto max-w-[1280px] px-6 py-8 space-y-6">
          {/* Equal-Size Promotional Leadership Images */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* 1st Card: Chanu SK */}
            <article className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#D4AF37]/75 bg-[#061224]/95 shadow-[0_0_28px_rgba(212,175,55,0.18)]">
              <div className="aspect-video w-full overflow-hidden bg-[#050E1C]">
                {branding.primaryPromoImageUrl && !primaryImgError ? (
                  <img
                    src={branding.primaryPromoImageUrl}
                    alt={branding.primaryPromoTitle}
                    referrerPolicy="no-referrer"
                    onError={() => setPrimaryImgError(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#122B4F] to-[#071428] p-6">
                    <span className="font-display text-4xl font-bold text-[#D4AF37]">CSK</span>
                    <span className="mt-1 text-xs text-slate-300">
                      {branding.primaryPromoTitle}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-white truncate">
                    {branding.primaryPromoTitle}
                  </h2>
                  <p className="text-xs font-semibold text-[#D4AF37] truncate">
                    {branding.primaryPromoRole}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-[#D4AF37] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#071428] uppercase">
                    <Award className="h-3 w-3" />
                    <span>LEAD MENTOR</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-300">
                    14+ Yrs Exp
                  </span>
                </div>
              </div>
            </article>

            {/* 2nd Card: Babji Shaik (Equal Size) */}
            <article className="flex flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#061224]/95 shadow-xl">
              <div className="aspect-video w-full overflow-hidden bg-[#050E1C]">
                {branding.secondaryPromoImageUrl && !secondaryImgError ? (
                  <img
                    src={branding.secondaryPromoImageUrl}
                    alt={branding.secondaryPromoTitle}
                    referrerPolicy="no-referrer"
                    onError={() => setSecondaryImgError(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#13294B] to-[#071428] p-6">
                    <span className="font-display text-4xl font-bold text-white">BS</span>
                    <span className="mt-1 text-xs text-slate-300">
                      {branding.secondaryPromoTitle}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-white truncate">
                    {branding.secondaryPromoTitle}
                  </h2>
                  <p className="text-xs font-semibold text-slate-300 truncate">
                    {branding.secondaryPromoRole}
                  </p>
                </div>
              </div>
            </article>
          </div>

          {/* Contact Numbers, Website & YouTube Strip */}
          <div className="flex flex-col gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-4 text-xs md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D4AF37]">
                <Phone className="h-3.5 w-3.5" />
                <span>Contact Numbers:</span>
              </span>
              <a
                href="tel:+919014791883"
                className="font-mono font-semibold text-white hover:text-[#D4AF37]"
              >
                9014791883
              </a>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <a
                href="tel:+919848533345"
                className="font-mono font-semibold text-white hover:text-[#D4AF37]"
              >
                9848533345
              </a>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <a
                href="tel:+918309168288"
                className="font-mono font-semibold text-white hover:text-[#D4AF37]"
              >
                8309168288
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://www.chanusk.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#F5D67B] hover:underline"
              >
                <Globe className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Website: www.chanusk.com</span>
                <ExternalLink className="h-3 w-3 opacity-75" />
              </a>

              <a
                href="https://www.youtube.com/channel/UCPR9FMvrH5s-XSlgJjqipkQ"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-red-200 hover:text-white hover:underline"
              >
                <Youtube className="h-3.5 w-3.5 text-red-400" />
                <span>YouTube Channel</span>
                <ExternalLink className="h-3 w-3 opacity-75" />
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-slate-400 sm:flex-row">
            <span>
              Chanu SK Info Tech Pvt Ltd · SAP R2R Interview Portal
            </span>
            <span className="font-medium text-slate-300">
              Designed &amp; Developed by <span className="font-semibold text-[#D4AF37]">Babji Shaik</span>.
            </span>
          </div>
        </div>
      </footer>

      {/* Stealth Admin PIN Modal */}
      <AdminPinModal
        isOpen={isPinModalOpen}
        expectedPin={adminPin}
        onSuccess={() => {
          setIsPinModalOpen(false);
          setIsAdminOpen(true);
        }}
        onClose={() => setIsPinModalOpen(false)}
      />

      {/* Hidden Admin Setup Modal */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        avatars={avatars}
        onChangeAvatars={setAvatars}
        branding={branding}
        onChangeBranding={setBranding}
        customFavicon={customFavicon}
        onChangeCustomFavicon={setCustomFavicon}
        voiceSettings={voiceSettings}
        onChangeVoiceSettings={setVoiceSettings}
        questionBank={questionBank}
        onChangeQuestionBank={setQuestionBank}
        accessCodes={accessCodes}
        onChangeAccessCodes={setAccessCodes}
        adminPin={adminPin}
        onChangeAdminPin={setAdminPin}
      />
    </div>
  );
}

export default App;
