import {
  AccessValidationResult,
  AvatarItem,
  BrandingSettings,
  ExperienceLevelId,
  QuestionItem,
  SavedScorecardRecord,
  StudentAccessCode,
  VoiceSettings,
} from "../types/interview";
import { DEFAULT_QUESTION_BANK } from "../data/syllabus";

export const LEGACY_PRIMARY_PROMO = "/src/assets/images/chanu_avatar_executive_1796981464137.jpg";
export const LEGACY_SECONDARY_PROMO = "/src/assets/images/babji_mentor_portrait_1796998126558.jpg";
export const DEFAULT_COMPANY_LOGO_URL = "/assets/aistudio/chanu_sk_8b76c496.png";
export const CUSTOM_FAVICON_STORAGE_KEY = "chanusk_custom_favicon";
export const DOCUMENT_PORTAL_TITLE =
  "Chanu SK Info Tech | SAP Record to Report (R2R) Mock-Interview";

export const DEFAULT_BRANDING_SETTINGS: BrandingSettings = {
  companyLogoUrl: DEFAULT_COMPANY_LOGO_URL,
  primaryPromoImageUrl: "/assets/aistudio/Gemini_Generated_Image_4s8j5u4s8j5u4s8j_e66e469f.png",
  primaryPromoTitle: "Chanu SK",
  primaryPromoRole: "Founder & Lead SAP Mentor",
  primaryPromoSummary:
    "14+ years leading enterprise Record to Report transformations, global month-end close operations, and job-ready corporate finance mentorship.",
  secondaryPromoImageUrl: "/assets/aistudio/Gemini_Generated_Image_w4gsh3w4gsh3w4gs_97b012c8.png",
  secondaryPromoTitle: "Babji Shaik",
  secondaryPromoRole: "Web Developer & Digital Marketer",
  secondaryPromoSummary:
    "Coordinates batch onboarding, daily mock interview schedules, and candidate readiness progression across all experience levels.",
};

export const DEFAULT_AVATARS: AvatarItem[] = [
  {
    id: "default-1",
    name: "Chanu SK · Executive Portrait",
    url: "/src/assets/images/chanu_avatar_executive_1796981464137.jpg",
    isDefault: true,
  },
  {
    id: "default-2",
    name: "Chanu SK · Boardroom Mentor",
    url: "/src/assets/images/chanu_avatar_boardroom_1796981465743.jpg",
    isDefault: true,
  },
  {
    id: "default-3",
    name: "Chanu SK · Listening Session",
    url: "/src/assets/images/chanu_avatar_podium_1796981465685.jpg",
    isDefault: true,
  },
  {
    id: "default-4",
    name: "Chanu SK · Executive Office",
    url: "/src/assets/images/chanu_avatar_office_1796981465439.jpg",
    isDefault: true,
  },
  {
    id: "default-5",
    name: "Chanu SK · Studio Portrait",
    url: "/src/assets/images/chanu_avatar_studio_1796981465405.jpg",
    isDefault: true,
  },
];

export const OWNER_UNLIMITED_CODE = "CHANUADMIN99";

export const DEFAULT_ACCESS_CODES: StudentAccessCode[] = [
  {
    id: "owner-unlimited-99",
    code: OWNER_UNLIMITED_CODE,
    studentLabel: "Owner Unlimited Test Access (Permanent)",
    createdAt: "2026-01-01T00:00:00.000Z",
    activatedAt: null,
    totalUsed: 0,
    dailyUsage: {},
    isActive: true,
    isUnlimited: true,
  },
  {
    id: "master-chanu-2026",
    code: "CHANUR2R2026",
    studentLabel: "Master Student Test Code",
    createdAt: "2026-01-01T00:00:00.000Z",
    activatedAt: null,
    totalUsed: 0,
    dailyUsage: {},
    isActive: true,
  },
];

export const MAX_TOTAL_TESTS = 10;
export const MAX_DAILY_TESTS = 2;
export const VALIDITY_DAYS = 60;
export const DEFAULT_ADMIN_PIN = "1414";

const KEYS = {
  AVATARS: "chanu_r2r_avatars_v1",
  BRANDING: "chanu_r2r_branding_v1",
  BRANDING_LOGO_MIGRATED: "chanu_r2r_logo_migrated_v1",
  VOICE: "chanu_r2r_voice_v1",
  QUESTIONS: "chanu_r2r_questions_v1",
  HISTORY: "chanu_r2r_history_v1",
  ACCESS_CODES: "chanu_r2r_access_codes_v1",
  ADMIN_PIN: "chanu_r2r_admin_pin_v1",
  LAST_STUDENT_CODE: "chanu_r2r_last_student_code_v1",
};

export function loadBrandingSettings(): BrandingSettings {
  try {
    const raw = localStorage.getItem(KEYS.BRANDING);
    if (!raw) return DEFAULT_BRANDING_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BrandingSettings>;
    const primaryUrl =
      !parsed.primaryPromoImageUrl || parsed.primaryPromoImageUrl === LEGACY_PRIMARY_PROMO
        ? DEFAULT_BRANDING_SETTINGS.primaryPromoImageUrl
        : parsed.primaryPromoImageUrl;
    const secondaryUrl =
      !parsed.secondaryPromoImageUrl || parsed.secondaryPromoImageUrl === LEGACY_SECONDARY_PROMO
        ? DEFAULT_BRANDING_SETTINGS.secondaryPromoImageUrl
        : parsed.secondaryPromoImageUrl;

    let companyLogoUrl = parsed.companyLogoUrl;
    const hasMigratedLogo = localStorage.getItem(KEYS.BRANDING_LOGO_MIGRATED) === "1";
    if (!hasMigratedLogo) {
      localStorage.setItem(KEYS.BRANDING_LOGO_MIGRATED, "1");
      if (!companyLogoUrl) {
        companyLogoUrl = DEFAULT_COMPANY_LOGO_URL;
      }
    }

    const secondaryTitle =
      !parsed.secondaryPromoTitle || parsed.secondaryPromoTitle.trim() === "Babji"
        ? DEFAULT_BRANDING_SETTINGS.secondaryPromoTitle
        : parsed.secondaryPromoTitle;
    const rawSecondaryRole = parsed.secondaryPromoRole?.trim() || "";
    const secondaryRole =
      !rawSecondaryRole ||
      rawSecondaryRole === "Training Coordinator & Student Success" ||
      rawSecondaryRole === "Co-Host & Training Coordinator" ||
      rawSecondaryRole === "Training Coordinator"
        ? DEFAULT_BRANDING_SETTINGS.secondaryPromoRole
        : rawSecondaryRole;

    return {
      ...DEFAULT_BRANDING_SETTINGS,
      ...parsed,
      companyLogoUrl:
        typeof companyLogoUrl === "string" ? companyLogoUrl : DEFAULT_COMPANY_LOGO_URL,
      primaryPromoImageUrl: primaryUrl,
      secondaryPromoImageUrl: secondaryUrl,
      secondaryPromoTitle: secondaryTitle,
      secondaryPromoRole: secondaryRole,
    };
  } catch {
    return DEFAULT_BRANDING_SETTINGS;
  }
}

export function saveBrandingSettings(settings: BrandingSettings): void {
  localStorage.setItem(KEYS.BRANDING, JSON.stringify(settings));
}

export function loadCustomFavicon(): string {
  try {
    return localStorage.getItem(CUSTOM_FAVICON_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function saveCustomFavicon(faviconUrl: string): void {
  try {
    const trimmed = faviconUrl.trim();
    if (!trimmed) {
      localStorage.removeItem(CUSTOM_FAVICON_STORAGE_KEY);
    } else {
      localStorage.setItem(CUSTOM_FAVICON_STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function syncDocumentHeadBranding(faviconHref: string): void {
  if (typeof document === "undefined") return;
  document.title = DOCUMENT_PORTAL_TITLE;

  const targetHref = faviconHref.trim() || DEFAULT_COMPANY_LOGO_URL;
  const relValues: Array<"icon" | "shortcut icon"> = ["icon", "shortcut icon"];

  for (const relValue of relValues) {
    let link = document.querySelector<HTMLLinkElement>(`link[rel="${relValue}"]`);
    if (!link) {
      link = document.createElement("link");
      link.rel = relValue;
      document.head.appendChild(link);
    }
    if (targetHref.startsWith("data:image/svg+xml")) {
      link.type = "image/svg+xml";
    } else if (targetHref.startsWith("data:image/x-icon") || targetHref.endsWith(".ico")) {
      link.type = "image/x-icon";
    } else {
      link.type = "image/png";
    }
    link.href = targetHref;
  }
}

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  voiceEngine: "indian-en-in",
  googleVoiceName: "en-IN-Neural2-B",
  elevenLabsApiKey: "",
  elevenLabsVoiceId: "",
  autoSpeak: true,
  speechRate: 0.98,
  speechPitch: 0.95,
};

export function loadAvatars(): AvatarItem[] {
  try {
    const raw = localStorage.getItem(KEYS.AVATARS);
    if (!raw) return DEFAULT_AVATARS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_AVATARS;
  } catch {
    return DEFAULT_AVATARS;
  }
}

export function saveAvatars(avatars: AvatarItem[]): void {
  localStorage.setItem(KEYS.AVATARS, JSON.stringify(avatars));
}

export function loadVoiceSettings(): VoiceSettings {
  try {
    const raw = localStorage.getItem(KEYS.VOICE);
    if (!raw) return DEFAULT_VOICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VoiceSettings>;
    const migratedRate =
      parsed.voiceEngine === undefined && parsed.speechRate === 1.0
        ? DEFAULT_VOICE_SETTINGS.speechRate
        : parsed.speechRate;
    return {
      ...DEFAULT_VOICE_SETTINGS,
      ...parsed,
      voiceEngine:
        parsed.voiceEngine === "elevenlabs" || parsed.voiceEngine === "indian-en-in"
          ? parsed.voiceEngine
          : "indian-en-in",
      googleVoiceName:
        parsed.googleVoiceName === "en-IN-Neural2-B" ||
        parsed.googleVoiceName === "en-IN-Chirp3-HD-Orus"
          ? parsed.googleVoiceName
          : "en-IN-Chirp3-HD-Orus",
      speechRate: typeof migratedRate === "number" ? migratedRate : 0.98,
      speechPitch: typeof parsed.speechPitch === "number" ? parsed.speechPitch : 0.95,
    };
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export function saveVoiceSettings(settings: VoiceSettings): void {
  localStorage.setItem(KEYS.VOICE, JSON.stringify(settings));
}

export function loadQuestionBank(): QuestionItem[] {
  try {
    const raw = localStorage.getItem(KEYS.QUESTIONS);
    if (!raw) return DEFAULT_QUESTION_BANK;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return DEFAULT_QUESTION_BANK;
  } catch {
    return DEFAULT_QUESTION_BANK;
  }
}

export function saveQuestionBank(questions: QuestionItem[]): void {
  localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(questions));
}

export function loadHistory(): SavedScorecardRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScorecardRecord(record: SavedScorecardRecord): void {
  const existing = loadHistory();
  const updated = [record, ...existing].slice(0, 20);
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
}

export function loadAdminPin(): string {
  try {
    const raw = localStorage.getItem(KEYS.ADMIN_PIN);
    return raw && raw.trim() ? raw.trim() : DEFAULT_ADMIN_PIN;
  } catch {
    return DEFAULT_ADMIN_PIN;
  }
}

export function saveAdminPin(pin: string): void {
  localStorage.setItem(KEYS.ADMIN_PIN, pin.trim() || DEFAULT_ADMIN_PIN);
}

export function loadLastStudentCode(): string {
  try {
    return localStorage.getItem(KEYS.LAST_STUDENT_CODE) || "";
  } catch {
    return "";
  }
}

export function saveLastStudentCode(code: string): void {
  localStorage.setItem(KEYS.LAST_STUDENT_CODE, code.trim().toUpperCase());
}

function ensureOwnerCodePresent(list: StudentAccessCode[]): StudentAccessCode[] {
  const hasOwner = list.some(
    (c) => c.code.trim().toUpperCase() === OWNER_UNLIMITED_CODE
  );
  if (hasOwner) {
    return list.map((c) =>
      c.code.trim().toUpperCase() === OWNER_UNLIMITED_CODE
        ? { ...c, isActive: true, isUnlimited: true }
        : c
    );
  }
  return [DEFAULT_ACCESS_CODES[0], ...list];
}

export function loadAccessCodes(): StudentAccessCode[] {
  try {
    const raw = localStorage.getItem(KEYS.ACCESS_CODES);
    if (!raw) return DEFAULT_ACCESS_CODES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return ensureOwnerCodePresent(parsed);
    }
    return DEFAULT_ACCESS_CODES;
  } catch {
    return DEFAULT_ACCESS_CODES;
  }
}

export function saveAccessCodes(codes: StudentAccessCode[]): void {
  localStorage.setItem(KEYS.ACCESS_CODES, JSON.stringify(ensureOwnerCodePresent(codes)));
}

export function getTodayDateKey(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function validateStudentAccessCode(
  codes: StudentAccessCode[],
  rawInput: string
): AccessValidationResult {
  const normalized = rawInput.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      status: "empty",
      message: "Please enter your assigned Student Access Code.",
      testsRemaining: 0,
      daysRemaining: 0,
      dailyUsedToday: 0,
    };
  }

  const record = codes.find((c) => c.code.trim().toUpperCase() === normalized);
  if (!record) {
    return {
      valid: false,
      status: "invalid",
      message: "Invalid Student Access Code. Please verify your code with Chanu SK Info Tech.",
      testsRemaining: 0,
      daysRemaining: 0,
      dailyUsedToday: 0,
    };
  }

  // Permanent Owner Unlimited Test Code bypasses daily limit, 10-test cap, and 60-day expiry
  if (normalized === OWNER_UNLIMITED_CODE || record.isUnlimited) {
    const todayKey = getTodayDateKey();
    return {
      valid: true,
      isUnlimited: true,
      status: "ok",
      message: "Owner Unlimited Test Access Active · Daily & 10-Test Caps Bypassed",
      testsRemaining: 999,
      daysRemaining: 3650,
      dailyUsedToday: record.dailyUsage?.[todayKey] || 0,
      record,
    };
  }

  if (!record.isActive) {
    return {
      valid: false,
      status: "revoked",
      message: "This Student Access Code has been deactivated. Please contact Chanu SK Info Tech.",
      testsRemaining: Math.max(0, MAX_TOTAL_TESTS - record.totalUsed),
      daysRemaining: 0,
      dailyUsedToday: record.dailyUsage?.[getTodayDateKey()] || 0,
      record,
    };
  }

  const testsRemaining = Math.max(0, MAX_TOTAL_TESTS - record.totalUsed);
  const todayKey = getTodayDateKey();
  const dailyUsedToday = record.dailyUsage?.[todayKey] || 0;

  let daysRemaining = VALIDITY_DAYS;
  if (record.activatedAt) {
    const activatedMs = new Date(record.activatedAt).getTime();
    const validityMs = VALIDITY_DAYS * 24 * 60 * 60 * 1000;
    const elapsedMs = Date.now() - activatedMs;
    if (elapsedMs > validityMs) {
      return {
        valid: false,
        status: "expired",
        message: "Your 2-month access validity has expired. Please contact Chanu SK Info Tech to renew.",
        testsRemaining,
        daysRemaining: 0,
        dailyUsedToday,
        record,
      };
    }
    daysRemaining = Math.max(1, Math.ceil((validityMs - elapsedMs) / (24 * 60 * 60 * 1000)));
  }

  if (record.totalUsed >= MAX_TOTAL_TESTS) {
    return {
      valid: false,
      status: "quota_exhausted",
      message: "You have completed all 10 mock interviews in your plan.",
      testsRemaining: 0,
      daysRemaining,
      dailyUsedToday,
      record,
    };
  }

  if (dailyUsedToday >= MAX_DAILY_TESTS) {
    return {
      valid: false,
      status: "daily_limit",
      message:
        "Daily limit reached (2 of 2 mock interviews completed today). Please come back tomorrow for your next session.",
      testsRemaining,
      daysRemaining,
      dailyUsedToday,
      record,
    };
  }

  return {
    valid: true,
    status: "ok",
    message: `Tests Remaining: ${testsRemaining} of ${MAX_TOTAL_TESTS} | Valid for ${VALIDITY_DAYS} Days`,
    testsRemaining,
    daysRemaining,
    dailyUsedToday,
    record,
  };
}

export function consumeAccessCodeSession(
  codes: StudentAccessCode[],
  rawInput: string
): StudentAccessCode[] {
  const normalized = rawInput.trim().toUpperCase();
  const todayKey = getTodayDateKey();
  const nowIso = new Date().toISOString();

  return codes.map((c) => {
    if (c.code.trim().toUpperCase() !== normalized) return c;
    const prevDaily = c.dailyUsage?.[todayKey] || 0;
    return {
      ...c,
      activatedAt: c.activatedAt || nowIso,
      totalUsed: c.totalUsed + 1,
      dailyUsage: {
        ...(c.dailyUsage || {}),
        [todayKey]: prevDaily + 1,
      },
    };
  });
}

export function generateRandomStudentCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `CSK-${pick(4)}-${pick(4)}`;
}

/**
 * Randomly selects ONE avatar from the pool when a brand-new session starts.
 * Never exposed as a manual picker to the candidate.
 */
export function pickRandomSessionAvatar(pool: AvatarItem[]): AvatarItem {
  const validPool = pool.length > 0 ? pool : DEFAULT_AVATARS;
  const randomIndex = Math.floor(Math.random() * validPool.length);
  return validPool[randomIndex];
}

/**
 * Picks up to `count` (10) unique, non-repeating questions for the selected level.
 */
export function selectSessionQuestions(
  bank: QuestionItem[],
  level: ExperienceLevelId,
  count = 10
): QuestionItem[] {
  const levelPool = bank.filter((q) => q.level === level);
  const shuffled = [...levelPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Compresses an uploaded photo into a crisp JPEG data URL
 * so photos fit comfortably in browser localStorage.
 */
export function compressImageFile(file: File, maxDimension = 560): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > height && width > maxDimension) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else if (height >= width && height > maxDimension) {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an uploaded company logo as a crisp transparent-capable PNG data URL.
 */
export function compressLogoFile(file: File, maxDimension = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read logo file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid logo format."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > height && width > maxDimension) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else if (height >= width && height > maxDimension) {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable."));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Processes an uploaded website favicon (PNG, ICO, JPG, or SVG).
 * Preserves SVG and ICO data URLs directly and normalizes PNG/JPG to crisp 128x128 PNG.
 */
export function processFaviconFile(file: File): Promise<string> {
  const lowerName = file.name.toLowerCase();
  const isSvgOrIco =
    file.type === "image/svg+xml" ||
    file.type === "image/x-icon" ||
    file.type === "image/vnd.microsoft.icon" ||
    lowerName.endsWith(".svg") ||
    lowerName.endsWith(".ico");

  if (isSvgOrIco) {
    return new Promise((resolve, reject) => {
      if (file.size > 512 * 1024) {
        reject(new Error("Favicon SVG/ICO file must be under 512 KB."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read favicon file."));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
  }

  return compressLogoFile(file, 128);
}


