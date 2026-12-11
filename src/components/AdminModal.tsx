import React, { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Loader2,
  Mic,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { DEFAULT_QUESTION_BANK, EXPERIENCE_LEVELS } from "../data/syllabus";
import {
  AvatarItem,
  BrandingSettings,
  ExperienceLevelId,
  QuestionItem,
  StudentAccessCode,
  VoiceSettings,
} from "../types/interview";
import { formatTextForSpeech } from "../utils/pronunciation";
import { speakWithTrainerVoice, stopTrainerVoice } from "../utils/speech";
import {
  compressImageFile,
  compressLogoFile,
  DEFAULT_ACCESS_CODES,
  DEFAULT_AVATARS,
  DEFAULT_BRANDING_SETTINGS,
  DEFAULT_COMPANY_LOGO_URL,
  generateRandomStudentCode,
  getTodayDateKey,
  MAX_TOTAL_TESTS,
  OWNER_UNLIMITED_CODE,
  processFaviconFile,
  VALIDITY_DAYS,
} from "../utils/storage";

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatars: AvatarItem[];
  onChangeAvatars: (avatars: AvatarItem[]) => void;
  branding: BrandingSettings;
  onChangeBranding: (branding: BrandingSettings) => void;
  customFavicon: string;
  onChangeCustomFavicon: (favicon: string) => void;
  voiceSettings: VoiceSettings;
  onChangeVoiceSettings: (settings: VoiceSettings) => void;
  questionBank: QuestionItem[];
  onChangeQuestionBank: (questions: QuestionItem[]) => void;
  accessCodes: StudentAccessCode[];
  onChangeAccessCodes: (codes: StudentAccessCode[]) => void;
  adminPin: string;
  onChangeAdminPin: (pin: string) => void;
}

type AdminTab = "codes" | "branding" | "avatars" | "voice" | "syllabus";

const SAMPLE_PRONUNCIATION_TEXT =
  "Welcome to Chanu SK Info Tech. Today we cover SAP FICO / S/4HANA R2R topics including GL, BRS, EBS, GR/IR, and T-codes FB50, OB52, and AFAB.";

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  avatars,
  onChangeAvatars,
  branding,
  onChangeBranding,
  customFavicon,
  onChangeCustomFavicon,
  voiceSettings,
  onChangeVoiceSettings,
  questionBank,
  onChangeQuestionBank,
  accessCodes,
  onChangeAccessCodes,
  adminPin,
  onChangeAdminPin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>("codes");

  // Access Codes tab state
  const [newStudentLabel, setNewStudentLabel] = useState("");
  const [newCustomCode, setNewCustomCode] = useState(() => generateRandomStudentCode());
  const [codeManagerStatus, setCodeManagerStatus] = useState("");
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [newPinDraft, setNewPinDraft] = useState(adminPin);

  // Branding / Appearance tab state
  const [brandingBusy, setBrandingBusy] = useState(false);
  const [brandingMessage, setBrandingMessage] = useState("");

  // Avatar tab state
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");

  // Voice tab state
  const [showKey, setShowKey] = useState(false);
  const [voiceTestStatus, setVoiceTestStatus] = useState("");
  const [isTestingVoice, setIsTestingVoice] = useState(false);

  // Syllabus tab state
  const [syllabusLevel, setSyllabusLevel] = useState<ExperienceLevelId>("fresher");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTopic, setDraftTopic] = useState("");
  const [draftQuestion, setDraftQuestion] = useState("");
  const [draftConcepts, setDraftConcepts] = useState("");
  const [draftTcodes, setDraftTcodes] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [syllabusStatus, setSyllabusStatus] = useState("");
  const [isImportingText, setIsImportingText] = useState(false);
  const [rawSyllabusText, setRawSyllabusText] = useState("");

  if (!isOpen) return null;

  // --- Branding / Appearance Handlers ---
  const handleUploadCompanyLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBrandingBusy(true);
    setBrandingMessage("");
    try {
      const logoUrl =
        file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")
          ? await processFaviconFile(file)
          : await compressLogoFile(file, 240);
      onChangeBranding({ ...branding, companyLogoUrl: logoUrl });
      setBrandingMessage("Updated Company Logo in top navigation bar.");
    } catch (err: unknown) {
      setBrandingMessage(err instanceof Error ? err.message : "Failed to upload logo.");
    } finally {
      setBrandingBusy(false);
    }
  };

  const handleUploadFavicon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBrandingBusy(true);
    setBrandingMessage("");
    try {
      const faviconUrl = await processFaviconFile(file);
      onChangeCustomFavicon(faviconUrl);
      setBrandingMessage("Updated Website Favicon in browser tab & localStorage.");
    } catch (err: unknown) {
      setBrandingMessage(err instanceof Error ? err.message : "Failed to upload favicon.");
    } finally {
      setBrandingBusy(false);
    }
  };

  const handleUploadPromoImage = async (
    slot: "primary" | "secondary",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBrandingBusy(true);
    setBrandingMessage("");
    try {
      const imageUrl = await compressImageFile(file, 1200);
      if (slot === "primary") {
        onChangeBranding({ ...branding, primaryPromoImageUrl: imageUrl });
        setBrandingMessage("Updated Chanu SK Promotional Image (1st Preference).");
      } else {
        onChangeBranding({ ...branding, secondaryPromoImageUrl: imageUrl });
        setBrandingMessage("Updated Babji Shaik Promotional Image (2nd Preference).");
      }
    } catch (err: unknown) {
      setBrandingMessage(err instanceof Error ? err.message : "Failed to process promo image.");
    } finally {
      setBrandingBusy(false);
    }
  };

  // --- Avatar Handlers ---
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const remainingSlots = 10 - avatars.length;
    if (remainingSlots <= 0) {
      setAvatarMessage("Maximum limit of 10 avatars reached. Remove a photo to add a new one.");
      return;
    }

    setAvatarBusy(true);
    setAvatarMessage("");

    try {
      const selectedFiles = files.slice(0, remainingSlots);
      const newlyAdded: AvatarItem[] = [];
      for (const file of selectedFiles) {
        const compressedUrl = await compressImageFile(file, 560);
        newlyAdded.push({
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          url: compressedUrl,
          isDefault: false,
        });
      }
      onChangeAvatars([...avatars, ...newlyAdded]);
      if (files.length > remainingSlots) {
        setAvatarMessage(
          `Added ${newlyAdded.length} photo(s). Pool is capped at 10 photos.`
        );
      } else {
        setAvatarMessage(`Added ${newlyAdded.length} photo(s) to Chanu SK's avatar pool.`);
      }
    } catch (err: unknown) {
      setAvatarMessage(err instanceof Error ? err.message : "Failed to process image.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = (id: string) => {
    if (avatars.length <= 1) {
      setAvatarMessage("At least 1 trainer photo must remain in the pool.");
      return;
    }
    onChangeAvatars(avatars.filter((a) => a.id !== id));
    setAvatarMessage("");
  };

  const handleResetAvatars = () => {
    onChangeAvatars(DEFAULT_AVATARS);
    setAvatarMessage("Restored the 5 default Chanu SK portraits.");
  };

  // --- Voice Test Handler ---
  const handleTestVoice = () => {
    if (isTestingVoice) {
      stopTrainerVoice();
      setIsTestingVoice(false);
      setVoiceTestStatus("");
      return;
    }

    setVoiceTestStatus("Starting voice test...");
    void speakWithTrainerVoice(SAMPLE_PRONUNCIATION_TEXT, voiceSettings, {
      onStart: () => setIsTestingVoice(true),
      onEnd: () => setIsTestingVoice(false),
      onEngineUsed: (engine, notice) => {
        if (notice) {
          setVoiceTestStatus(notice);
        } else if (engine === "google-indian") {
          setVoiceTestStatus(
            `Indian Natural Voice Active • Cloud HD Audio (${voiceSettings.googleVoiceName}).`
          );
        } else if (engine === "elevenlabs") {
          setVoiceTestStatus("Playing via ElevenLabs cloned voice.");
        } else {
          setVoiceTestStatus(
            `Indian Natural Voice Active • Instant Web Speech (${voiceSettings.speechRate.toFixed(2)}x, pitch ${voiceSettings.speechPitch.toFixed(2)}).`
          );
        }
      },
    });
  };

  // --- Syllabus / Question Bank Handlers ---
  const filteredQuestions = questionBank.filter((q) => q.level === syllabusLevel);

  const startEditQuestion = (q: QuestionItem) => {
    setShowAddForm(false);
    setEditingId(q.id);
    setDraftTopic(q.topic);
    setDraftQuestion(q.question);
    setDraftConcepts(q.keyConcepts.join("\n"));
    setDraftTcodes(q.keyTcodes.join(", "));
  };

  const saveEditedQuestion = () => {
    if (!editingId || !draftTopic.trim() || !draftQuestion.trim()) return;
    const updated = questionBank.map((q) =>
      q.id === editingId
        ? {
            ...q,
            topic: draftTopic.trim(),
            question: draftQuestion.trim(),
            keyConcepts: draftConcepts
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            keyTcodes: draftTcodes
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean),
          }
        : q
    );
    onChangeQuestionBank(updated);
    setEditingId(null);
    setSyllabusStatus("Question updated in syllabus bank.");
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTopic.trim() || !draftQuestion.trim()) return;
    const newItem: QuestionItem = {
      id: `custom-${Date.now()}`,
      level: syllabusLevel,
      topic: draftTopic.trim(),
      question: draftQuestion.trim(),
      keyConcepts: draftConcepts
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      keyTcodes: draftTcodes
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
    };
    onChangeQuestionBank([newItem, ...questionBank]);
    setDraftTopic("");
    setDraftQuestion("");
    setDraftConcepts("");
    setDraftTcodes("");
    setShowAddForm(false);
    setSyllabusStatus("Added new question to active experience level.");
  };

  const handleDeleteQuestion = (id: string) => {
    const levelCount = questionBank.filter((q) => q.level === syllabusLevel).length;
    if (levelCount <= 5) {
      setSyllabusStatus("Keep at least 5 questions in this experience level.");
      return;
    }
    onChangeQuestionBank(questionBank.filter((q) => q.id !== id));
    setSyllabusStatus("Question removed.");
  };

  const handleFileUploadSyllabus = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const text = await file.text();
    if (file.name.toLowerCase().endsWith(".json")) {
      try {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          throw new Error("JSON file must contain an array of question objects.");
        }
        const imported: QuestionItem[] = parsed
          .filter((item) => item && typeof item.question === "string")
          .map((item, idx) => ({
            id: item.id || `import-${Date.now()}-${idx}`,
            level: EXPERIENCE_LEVELS.some((l) => l.id === item.level)
              ? item.level
              : syllabusLevel,
            topic: item.topic || "Imported SAP R2R Topic",
            question: item.question.trim(),
            keyConcepts: Array.isArray(item.keyConcepts) ? item.keyConcepts : [],
            keyTcodes: Array.isArray(item.keyTcodes) ? item.keyTcodes : [],
          }));
        if (imported.length === 0) {
          throw new Error("No valid questions found in JSON.");
        }
        onChangeQuestionBank([...imported, ...questionBank]);
        setSyllabusStatus(`Imported ${imported.length} questions from ${file.name}.`);
      } catch (err: unknown) {
        setSyllabusStatus(err instanceof Error ? err.message : "Invalid JSON syllabus file.");
      }
    } else {
      setRawSyllabusText(text);
      setSyllabusStatus(`Loaded text from ${file.name}. Click "Convert Syllabus Text to Questions" below.`);
    }
  };

  const handleParseSyllabusText = async () => {
    if (!rawSyllabusText.trim() || isImportingText) return;
    setIsImportingText(true);
    setSyllabusStatus("");
    try {
      const levelMeta = EXPERIENCE_LEVELS.find((l) => l.id === syllabusLevel)!;
      const response = await fetch("/api/parse-syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: rawSyllabusText,
          level: levelMeta.title,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to parse syllabus text.");
      }
      const generated: QuestionItem[] = (data.questions || []).map(
        (q: Omit<QuestionItem, "id" | "level">, idx: number) => ({
          id: `syllabus-${Date.now()}-${idx}`,
          level: syllabusLevel,
          topic: q.topic || "SAP R2R",
          question: q.question,
          keyConcepts: Array.isArray(q.keyConcepts) ? q.keyConcepts : [],
          keyTcodes: Array.isArray(q.keyTcodes) ? q.keyTcodes : [],
        })
      );
      onChangeQuestionBank([...generated, ...questionBank]);
      setRawSyllabusText("");
      setSyllabusStatus(`Added ${generated.length} end-user questions into ${levelMeta.title}.`);
    } catch (err: unknown) {
      setSyllabusStatus(err instanceof Error ? err.message : "Syllabus import failed.");
    } finally {
      setIsImportingText(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0B1F3A] px-6 py-4 text-white">
          <div>
            <h2 id="admin-modal-title" className="text-lg font-bold tracking-tight">
              Chanu SK Info Tech · Admin Setup Panel
            </h2>
            <p className="text-xs text-slate-300">
              Manage Chanu SK&apos;s random avatar pool, voice cloning, and SAP R2R syllabus bank
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopTrainerVoice();
              onClose();
            }}
            aria-label="Close Admin Settings"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-2.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("codes")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "codes"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Student Access Codes ({accessCodes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("branding")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "branding"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>Branding / Appearance</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("avatars")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "avatars"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Trainer Avatar Pool ({avatars.length}/10)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("voice")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "voice"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Voice &amp; Pronunciation</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("syllabus")}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "syllabus"
                ? "bg-[#0B1F3A] text-white"
                : "text-slate-600 hover:bg-slate-200/70"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Question Bank ({questionBank.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 0: STUDENT ACCESS CODES MANAGER */}
          {activeTab === "codes" && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanCode = newCustomCode.trim().toUpperCase();
                  if (!cleanCode) return;
                  if (accessCodes.some((c) => c.code.toUpperCase() === cleanCode)) {
                    setCodeManagerStatus(`Code "${cleanCode}" already exists.`);
                    return;
                  }
                  const created: StudentAccessCode = {
                    id: `code-${Date.now()}`,
                    code: cleanCode,
                    studentLabel: newStudentLabel.trim() || "Enrolled SAP R2R Student",
                    createdAt: new Date().toISOString(),
                    activatedAt: null,
                    totalUsed: 0,
                    dailyUsage: {},
                    isActive: true,
                  };
                  onChangeAccessCodes([created, ...accessCodes]);
                  setNewStudentLabel("");
                  setNewCustomCode(generateRandomStudentCode());
                  setCodeManagerStatus(`Created Student Access Code: ${created.code}`);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F3A]">
                      Generate Student Access Codes
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Normal student codes allow 10 mock interviews (max 2/day) over 60 days. Master owner code{" "}
                      <span className="font-mono font-semibold text-[#0B1F3A]">{OWNER_UNLIMITED_CODE}</span>{" "}
                      is permanently unlimited.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeAccessCodes(
                        accessCodes.map((c) => ({
                          ...c,
                          activatedAt: null,
                          totalUsed: 0,
                          dailyUsage: {},
                          isActive: true,
                        }))
                      );
                      setCodeManagerStatus(
                        "Reset My Test Quota complete: all usage counters restored to 0 of 10 (0 of 2 today)."
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#C8962E]/50 bg-[#C8962E]/10 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-[#C8962E]/20 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#C8962E]" />
                    <span>Reset My Test Quota</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Student Name / Batch Label
                    </label>
                    <input
                      type="text"
                      value={newStudentLabel}
                      onChange={(e) => setNewStudentLabel(e.target.value)}
                      placeholder="e.g., Priya Sharma - Batch 14"
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A]"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Access Passcode
                    </label>
                    <div className="mt-1 flex gap-1.5">
                      <input
                        type="text"
                        required
                        value={newCustomCode}
                        onChange={(e) => setNewCustomCode(e.target.value.toUpperCase())}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs uppercase text-[#0B1F3A]"
                      />
                      <button
                        type="button"
                        onClick={() => setNewCustomCode(generateRandomStudentCode())}
                        title="Randomize code"
                        className="rounded-md border border-slate-300 bg-white px-2.5 text-slate-600 hover:bg-slate-100"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="sm:col-span-3 flex items-end">
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#122B4F]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                      <span>Create Code</span>
                    </button>
                  </div>
                </div>

                {codeManagerStatus && (
                  <p className="text-xs font-medium text-[#1D4ED8]">{codeManagerStatus}</p>
                )}
              </form>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Access Code</th>
                      <th className="px-4 py-3">Student / Label</th>
                      <th className="px-4 py-3 text-right">Used</th>
                      <th className="px-4 py-3 text-right">Today</th>
                      <th className="px-4 py-3">60-Day Validity</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accessCodes.map((item) => {
                      const isOwnerCode =
                        item.code.trim().toUpperCase() === OWNER_UNLIMITED_CODE ||
                        Boolean(item.isUnlimited);
                      const todayUsed = item.dailyUsage?.[getTodayDateKey()] || 0;
                      let validityLabel = "Not activated (60d on 1st use)";
                      if (isOwnerCode) {
                        validityLabel = "Permanent (No Expiry)";
                      } else if (item.activatedAt) {
                        const elapsed = Date.now() - new Date(item.activatedAt).getTime();
                        const totalMs = VALIDITY_DAYS * 24 * 60 * 60 * 1000;
                        const daysLeft = Math.ceil((totalMs - elapsed) / (24 * 60 * 60 * 1000));
                        validityLabel =
                          daysLeft > 0 ? `${daysLeft} days left` : "Expired";
                      }
                      return (
                        <tr
                          key={item.id}
                          className={
                            isOwnerCode ? "bg-[#C8962E]/[0.05] hover:bg-[#C8962E]/[0.08]" : "hover:bg-slate-50/70"
                          }
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 font-mono font-semibold text-[#0B1F3A]">
                              <span>{item.code}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(item.code);
                                  setCopiedCodeId(item.id);
                                  setTimeout(() => setCopiedCodeId(null), 1500);
                                }}
                                aria-label={`Copy ${item.code}`}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0B1F3A]"
                              >
                                {copiedCodeId === item.id ? (
                                  <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-700">{item.studentLabel}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#0B1F3A]">
                            {isOwnerCode ? "Unlimited" : `${item.totalUsed} / ${MAX_TOTAL_TESTS}`}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                            {isOwnerCode ? "Unlimited" : `${todayUsed} / 2`}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {!item.isActive ? "Deactivated" : validityLabel}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onChangeAccessCodes(
                                    accessCodes.map((c) =>
                                      c.id === item.id
                                        ? {
                                            ...c,
                                            activatedAt: null,
                                            totalUsed: 0,
                                            dailyUsage: {},
                                            isActive: true,
                                          }
                                        : c
                                    )
                                  );
                                  setCodeManagerStatus(
                                    `Reset usage counter for ${item.code} back to 0 of ${MAX_TOTAL_TESTS}.`
                                  );
                                }}
                                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-[#0B1F3A] hover:bg-slate-100 whitespace-nowrap"
                              >
                                <RotateCcw className="h-3 w-3 text-[#C8962E]" />
                                <span>Reset Test Usage Counter</span>
                              </button>
                              {!isOwnerCode && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onChangeAccessCodes(
                                        accessCodes.map((c) =>
                                          c.id === item.id ? { ...c, isActive: !c.isActive } : c
                                        )
                                      );
                                    }}
                                    className="text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                                  >
                                    {item.isActive ? "Disable" : "Enable"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (accessCodes.length <= 1) {
                                        setCodeManagerStatus("Keep at least 1 active access code.");
                                        return;
                                      }
                                      onChangeAccessCodes(
                                        accessCodes.filter((c) => c.id !== item.id)
                                      );
                                    }}
                                    aria-label={`Delete ${item.code}`}
                                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <label className="text-xs font-semibold text-[#0B1F3A]">
                    Admin Unlock PIN:
                  </label>
                  <input
                    type="text"
                    value={newPinDraft}
                    onChange={(e) => setNewPinDraft(e.target.value)}
                    className="w-24 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-[#0B1F3A]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newPinDraft.trim().length < 4) {
                        setCodeManagerStatus("PIN must be at least 4 characters.");
                        return;
                      }
                      onChangeAdminPin(newPinDraft.trim());
                      setCodeManagerStatus("Admin PIN updated.");
                    }}
                    className="rounded-md bg-[#0B1F3A] px-3 py-1 text-xs font-semibold text-white hover:bg-[#122B4F]"
                  >
                    Update PIN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onChangeAccessCodes(DEFAULT_ACCESS_CODES);
                    setCodeManagerStatus("Restored default master code CHANUR2R2026.");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restore Master Code</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB: BRANDING / APPEARANCE */}
          {activeTab === "branding" && (
            <div className="space-y-6">
              {brandingMessage && (
                <p className="text-xs font-medium text-[#1D4ED8]">{brandingMessage}</p>
              )}

              {/* Company Logo & Website Favicon Upload */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Company Logo Upload */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {branding.companyLogoUrl ? (
                      <img
                        src={branding.companyLogoUrl}
                        alt="Company Logo Preview"
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
                      />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/70 bg-gradient-to-br from-[#0B1F3A] to-[#122B4F] font-display text-sm font-extrabold tracking-wider text-[#D4AF37]">
                        CSK
                      </span>
                    )}
                    <div>
                      <h3 className="text-sm font-bold text-[#0B1F3A]">
                        Company Logo Upload
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Displayed beside &ldquo;Chanu SK Info Tech&rdquo; in the top navigation bar. Saved in localStorage.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#122B4F] whitespace-nowrap">
                      {brandingBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                      )}
                      <span>Upload Logo File</span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.svg,image/*"
                        onChange={handleUploadCompanyLogo}
                        className="hidden"
                      />
                    </label>
                    {branding.companyLogoUrl !== DEFAULT_COMPANY_LOGO_URL && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeBranding({
                            ...branding,
                            companyLogoUrl: DEFAULT_COMPANY_LOGO_URL,
                          });
                          setBrandingMessage("Restored default Chanu SK Info Tech logo.");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Default Logo</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Website Favicon Upload */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                      <img
                        src={
                          customFavicon || branding.companyLogoUrl || DEFAULT_COMPANY_LOGO_URL
                        }
                        alt="Browser Tab Favicon Preview"
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#0B1F3A]">
                          Website Favicon Upload
                        </h3>
                        <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                          {customFavicon
                            ? "Custom Favicon"
                            : branding.companyLogoUrl
                              ? "Defaults to Company Logo"
                              : "Default Icon"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Accepts PNG, ICO, JPG, or SVG for the browser tab icon (saved in <span className="font-mono text-[11px]">chanusk_custom_favicon</span>).
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#122B4F] whitespace-nowrap">
                      {brandingBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                      )}
                      <span>Upload Favicon</span>
                      <input
                        type="file"
                        accept=".png,.ico,.jpg,.jpeg,.svg,image/png,image/x-icon,image/vnd.microsoft.icon,image/jpeg,image/svg+xml"
                        onChange={handleUploadFavicon}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const logoToCopy =
                          branding.companyLogoUrl || DEFAULT_COMPANY_LOGO_URL;
                        onChangeCustomFavicon(logoToCopy);
                        setBrandingMessage("Set Website Favicon to match Company Logo.");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5 text-[#C8962E]" />
                      <span>Use Company Logo as Favicon</span>
                    </button>
                    {customFavicon && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeCustomFavicon("");
                          setBrandingMessage(
                            "Reset custom favicon; browser tab defaults to Company Logo."
                          );
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Favicon</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Promotional Leadership Showcase Slots */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* 1st Preference: Chanu SK */}
                <div className="rounded-xl border-2 border-[#D4AF37]/50 bg-white p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C8962E]">
                        1st Preference · Primary Lead Spotlight
                      </span>
                      <h4 className="text-sm font-bold text-[#0B1F3A]">
                        Chanu SK Promo Card
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeBranding({
                          ...branding,
                          primaryPromoImageUrl: DEFAULT_BRANDING_SETTINGS.primaryPromoImageUrl,
                          primaryPromoTitle: DEFAULT_BRANDING_SETTINGS.primaryPromoTitle,
                          primaryPromoRole: DEFAULT_BRANDING_SETTINGS.primaryPromoRole,
                          primaryPromoSummary: DEFAULT_BRANDING_SETTINGS.primaryPromoSummary,
                        });
                        setBrandingMessage("Restored default Chanu SK Lead Spotlight.");
                      }}
                      className="text-[11px] font-semibold text-slate-500 hover:text-[#0B1F3A]"
                    >
                      Reset Default
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <img
                      src={branding.primaryPromoImageUrl}
                      alt={branding.primaryPromoTitle}
                      referrerPolicy="no-referrer"
                      className="h-20 w-36 shrink-0 rounded-lg border border-slate-200 bg-[#050E1C] object-contain"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#122B4F]">
                      <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                      <span>Chanu SK Promotional Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadPromoImage("primary", e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Display Name
                      </label>
                      <input
                        type="text"
                        value={branding.primaryPromoTitle}
                        onChange={(e) =>
                          onChangeBranding({ ...branding, primaryPromoTitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-[#0B1F3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Title / Role
                      </label>
                      <input
                        type="text"
                        value={branding.primaryPromoRole}
                        onChange={(e) =>
                          onChangeBranding({ ...branding, primaryPromoRole: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-[#0B1F3A]"
                      />
                    </div>
                  </div>
                </div>

                {/* 2nd Preference: Babji Shaik */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                        2nd Preference · Footer Spotlight
                      </span>
                      <h4 className="text-sm font-bold text-[#0B1F3A]">
                        Babji Shaik Promotional Card
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeBranding({
                          ...branding,
                          secondaryPromoImageUrl:
                            DEFAULT_BRANDING_SETTINGS.secondaryPromoImageUrl,
                          secondaryPromoTitle: DEFAULT_BRANDING_SETTINGS.secondaryPromoTitle,
                          secondaryPromoRole: DEFAULT_BRANDING_SETTINGS.secondaryPromoRole,
                          secondaryPromoSummary:
                            DEFAULT_BRANDING_SETTINGS.secondaryPromoSummary,
                        });
                        setBrandingMessage("Restored default Babji Shaik Promotional Spotlight.");
                      }}
                      className="text-[11px] font-semibold text-slate-500 hover:text-[#0B1F3A]"
                    >
                      Reset Default
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <img
                      src={branding.secondaryPromoImageUrl}
                      alt={branding.secondaryPromoTitle}
                      referrerPolicy="no-referrer"
                      className="h-20 w-36 shrink-0 rounded-lg border border-slate-200 bg-[#050E1C] object-contain"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      <span>Babji Shaik Promotional Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadPromoImage("secondary", e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Display Name
                      </label>
                      <input
                        type="text"
                        value={branding.secondaryPromoTitle}
                        onChange={(e) =>
                          onChangeBranding({ ...branding, secondaryPromoTitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-[#0B1F3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Title / Role
                      </label>
                      <input
                        type="text"
                        value={branding.secondaryPromoRole}
                        onChange={(e) =>
                          onChangeBranding({ ...branding, secondaryPromoRole: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-[#0B1F3A]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: AVATAR POOL */}
          {activeTab === "avatars" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">
                    Chanu SK Avatar Pool (5 to 10 Photos Recommended)
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Each interview session randomly selects one Chanu SK portrait from this pool and locks it as a clean, stationary studio portrait for the entire session.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#122B4F] whitespace-nowrap">
                    {avatarBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                    )}
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleResetAvatars}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                </div>
              </div>

              {avatars.length < 5 && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Currently {avatars.length} photo(s) in pool. Upload at least {5 - avatars.length} more photo(s) to maintain a 5–10 photo rotation pool.
                  </span>
                </div>
              )}

              {avatarMessage && (
                <p className="text-xs font-medium text-[#1D4ED8]">{avatarMessage}</p>
              )}

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                {avatars.map((avatar, index) => (
                  <div
                    key={avatar.id}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white"
                  >
                    <div className="aspect-square overflow-hidden bg-slate-100">
                      <img
                        src={avatar.url}
                        alt={avatar.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-2.5 py-2">
                      <span className="truncate text-[11px] font-medium text-slate-700">
                        #{index + 1} · {avatar.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAvatar(avatar.id)}
                        aria-label={`Remove ${avatar.name}`}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: VOICE & PRONUNCIATION */}
          {activeTab === "voice" && (
            <div className="space-y-6">
              {/* Primary Voice Engine Selector */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-[#0B1F3A]">
                  Interviewer Voice Engine
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeVoiceSettings({
                        ...voiceSettings,
                        voiceEngine: "indian-en-in",
                      })
                    }
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      voiceSettings.voiceEngine !== "elevenlabs"
                        ? "border-[#0B1F3A] bg-[#0B1F3A]/[0.04]"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B1F3A]">
                        Indian Natural Voice (en-IN)
                      </span>
                      <span className="text-[11px] font-semibold text-[#C8962E] whitespace-nowrap">
                        Primary Default
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Starts speaking within 200ms using Indian/British Male Web Speech (rate 0.98, pitch 0.95) or pre-fetches Google Cloud en-IN MP3s when GOOGLE_CLOUD_TTS_API_KEY is configured.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onChangeVoiceSettings({
                        ...voiceSettings,
                        voiceEngine: "elevenlabs",
                      })
                    }
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      voiceSettings.voiceEngine === "elevenlabs"
                        ? "border-[#0B1F3A] bg-[#0B1F3A]/[0.04]"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B1F3A]">
                        ElevenLabs Cloned Voice
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                        Optional
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Switch back anytime if you supply an active ElevenLabs API key and custom cloned Voice ID.
                    </p>
                  </button>
                </div>
              </div>

              {voiceSettings.voiceEngine !== "elevenlabs" ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-[#0B1F3A]">
                        Indian English Male Voice Profile (Zero-Delay)
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Uses instant en-IN / en-GB Male speech (&lt;200ms), or pre-fetches Cloud TTS MP3s in the background if GOOGLE_CLOUD_TTS_API_KEY is enabled.
                      </p>
                    </div>
                    <select
                      value={voiceSettings.googleVoiceName}
                      onChange={(e) =>
                        onChangeVoiceSettings({
                          ...voiceSettings,
                          googleVoiceName: e.target.value as VoiceSettings["googleVoiceName"],
                        })
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      <option value="en-IN-Neural2-B">
                        en-IN-Neural2-B (Cloud Male / Instant en-IN)
                      </option>
                      <option value="en-IN-Chirp3-HD-Orus">
                        en-IN-Chirp3-HD-Orus (Cloud HD Male)
                      </option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      ElevenLabs API Key
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        type={showKey ? "text" : "password"}
                        value={voiceSettings.elevenLabsApiKey}
                        onChange={(e) =>
                          onChangeVoiceSettings({
                            ...voiceSettings,
                            elevenLabsApiKey: e.target.value,
                          })
                        }
                        placeholder="xi-..."
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 pr-10 text-sm text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((s) => !s)}
                        aria-label="Toggle API key visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Falls back to Indian English Voice (en-IN) if omitted or unavailable.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A]">
                      ElevenLabs Voice ID (Chanu SK Cloned Voice)
                    </label>
                    <input
                      type="text"
                      value={voiceSettings.elevenLabsVoiceId}
                      onChange={(e) =>
                        onChangeVoiceSettings({
                          ...voiceSettings,
                          elevenLabsVoiceId: e.target.value,
                        })
                      }
                      placeholder="e.g., 21m00Tcm4TlvDq8ikWAM"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      Used alongside your ElevenLabs key via server proxy.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#0B1F3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voiceSettings.autoSpeak}
                    onChange={(e) =>
                      onChangeVoiceSettings({
                        ...voiceSettings,
                        autoSpeak: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#0B1F3A]"
                  />
                  <span>Automatically speak questions and mentor feedback</span>
                </label>

                <div className="flex flex-wrap items-center gap-5">
                  <div className="flex items-center gap-2.5">
                    <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                      Rate: {voiceSettings.speechRate.toFixed(2)}x
                    </label>
                    <input
                      type="range"
                      min="0.8"
                      max="1.2"
                      step="0.02"
                      value={voiceSettings.speechRate}
                      onChange={(e) =>
                        onChangeVoiceSettings({
                          ...voiceSettings,
                          speechRate: Number(e.target.value),
                        })
                      }
                      className="w-24 accent-[#0B1F3A]"
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                      Pitch: {voiceSettings.speechPitch.toFixed(2)}
                    </label>
                    <input
                      type="range"
                      min="0.8"
                      max="1.15"
                      step="0.01"
                      value={voiceSettings.speechPitch}
                      onChange={(e) =>
                        onChangeVoiceSettings({
                          ...voiceSettings,
                          speechPitch: Number(e.target.value),
                        })
                      }
                      className="w-24 accent-[#0B1F3A]"
                    />
                  </div>
                </div>
              </div>

              {/* Pronunciation Verification Preview */}
              <div className="rounded-lg border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-[#0B1F3A]">
                      SAP R2R Pronunciation Pre-Processor
                    </h4>
                    <p className="text-xs text-slate-500">
                      Ensures acronyms (SAP, FICO, S/4HANA, R2R, GL, BRS, EBS) and T-codes (FB50, OB52, AFAB) are spoken accurately while keeping normal spelling on-screen.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestVoice}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#122B4F] whitespace-nowrap"
                  >
                    <Mic className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>{isTestingVoice ? "Stop Audio Test" : "Test Voice & Pronunciation"}</span>
                  </button>
                </div>

                {voiceTestStatus && (
                  <p className="text-xs font-medium text-[#1D4ED8]">{voiceTestStatus}</p>
                )}

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <span className="font-semibold text-slate-700">On-Screen Text:</span>
                    <p className="mt-1 leading-relaxed text-slate-600">{SAMPLE_PRONUNCIATION_TEXT}</p>
                  </div>
                  <div className="rounded-md border border-[#C8962E]/30 bg-[#C8962E]/5 p-3">
                    <span className="font-semibold text-[#0B1F3A]">Phonetic String Sent to TTS:</span>
                    <p className="mt-1 font-mono leading-relaxed text-slate-700">
                      {formatTextForSpeech(SAMPLE_PRONUNCIATION_TEXT)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SYLLABUS & QUESTION BANK */}
          {activeTab === "syllabus" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => {
                        setSyllabusLevel(lvl.id);
                        setEditingId(null);
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        syllabusLevel === lvl.id
                          ? "bg-white text-[#0B1F3A] shadow-sm"
                          : "text-slate-600 hover:text-[#0B1F3A]"
                      }`}
                    >
                      {lvl.title} ({questionBank.filter((q) => q.level === lvl.id).length})
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm((v) => !v);
                      setEditingId(null);
                      setDraftTopic("");
                      setDraftQuestion("");
                      setDraftConcepts("");
                      setDraftTcodes("");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#122B4F] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>Add Question</span>
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap">
                    <Upload className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    <span>Upload JSON / TXT</span>
                    <input
                      type="file"
                      accept=".json,.txt"
                      onChange={handleFileUploadSyllabus}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeQuestionBank(DEFAULT_QUESTION_BANK);
                      setSyllabusStatus("Restored built-in SAP R2R question bank.");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Bank</span>
                  </button>
                </div>
              </div>

              {syllabusStatus && (
                <p className="text-xs font-medium text-[#1D4ED8]">{syllabusStatus}</p>
              )}

              {/* Paste / Loaded Syllabus Text Importer */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B1F3A]">
                    Import Additional SAP R2R Syllabus Text (for {EXPERIENCE_LEVELS.find((l) => l.id === syllabusLevel)?.title})
                  </span>
                  <button
                    type="button"
                    onClick={handleParseSyllabusText}
                    disabled={!rawSyllabusText.trim() || isImportingText}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45 whitespace-nowrap"
                  >
                    {isImportingText && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Convert Syllabus Text to Questions</span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={rawSyllabusText}
                  onChange={(e) => setRawSyllabusText(e.target.value)}
                  placeholder="Paste syllabus bullets or upload a .txt/.json file above to generate non-SPRO end-user questions..."
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              {/* Add New Question Form */}
              {showAddForm && (
                <form
                  onSubmit={handleAddQuestion}
                  className="rounded-lg border border-[#0B1F3A]/25 bg-white p-4 space-y-3"
                >
                  <h4 className="text-xs font-bold text-[#0B1F3A]">
                    New Question ({EXPERIENCE_LEVELS.find((l) => l.id === syllabusLevel)?.title})
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={draftTopic}
                      onChange={(e) => setDraftTopic(e.target.value)}
                      placeholder="Topic (e.g., EBS MT940 Tag :86:)"
                      className="rounded-md border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={draftTcodes}
                      onChange={(e) => setDraftTcodes(e.target.value)}
                      placeholder="Key T-Codes (comma separated, e.g., FF_5, FEBAN)"
                      className="rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={draftQuestion}
                    onChange={(e) => setDraftQuestion(e.target.value)}
                    placeholder="Interview question..."
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={draftConcepts}
                    onChange={(e) => setDraftConcepts(e.target.value)}
                    placeholder="Key conceptual points to check (one per line)..."
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-[#0B1F3A] px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      Save Question
                    </button>
                  </div>
                </form>
              )}

              {/* Question List */}
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                {filteredQuestions.map((q) => {
                  const isEditing = editingId === q.id;
                  return (
                    <div key={q.id} className="p-4">
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              value={draftTopic}
                              onChange={(e) => setDraftTopic(e.target.value)}
                              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={draftTcodes}
                              onChange={(e) => setDraftTcodes(e.target.value)}
                              placeholder="T-Codes comma-separated"
                              className="rounded-md border border-slate-300 px-3 py-1.5 font-mono text-xs"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={draftQuestion}
                            onChange={(e) => setDraftQuestion(e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          <textarea
                            rows={2}
                            value={draftConcepts}
                            onChange={(e) => setDraftConcepts(e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={saveEditedQuestion}
                              className="inline-flex items-center gap-1 rounded-md bg-[#0B1F3A] px-3 py-1 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-[#1D4ED8]">{q.topic}</span>
                              {q.keyTcodes.length > 0 && (
                                <span className="font-mono text-slate-500">
                                  · {q.keyTcodes.join(", ")}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium text-[#0B1F3A]">{q.question}</p>
                            {q.keyConcepts.length > 0 && (
                              <p className="text-xs text-slate-500">
                                Concepts: {q.keyConcepts.join(" | ")}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditQuestion(q)}
                              aria-label="Edit question"
                              className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1F3A]"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              aria-label="Delete question"
                              className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
