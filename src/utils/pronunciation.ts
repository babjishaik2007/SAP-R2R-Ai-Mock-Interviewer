/**
 * Strictly transforms SAP R2R acronyms, T-codes, Indian currency figures, percentages,
 * and technical symbols into natural spoken strings right before sending text to Cloud TTS
 * or browser SpeechSynthesis, while keeping visual on-screen text 100% unchanged.
 */

const TERM_MAP: Record<string, string> = {
  // Trainer & Company
  "chanu sk": "Chanu S K",

  // Compound SAP / Finance Terms & Special Symbols
  "s/4hana": "S 4 HANA",
  "s/4 hana": "S 4 HANA",
  s4hana: "S 4 HANA",
  "gr/ir": "G R I R",
  grir: "G R I R",
  "g/l": "General Ledger",
  gl: "General Ledger",
  "p&l": "Profit and Loss",
  "fi-aa": "F I A A",
  "fi-gl": "F I G L",
  "co-pa": "C O P A",
  copa: "C O P A",
  "f-i-c-o": "F I C O",
  "t-codes": "T Codes",
  "t-code": "T Code",
  tcodes: "T Codes",
  tcode: "T Code",

  // SAP Modules, Processes & Finance Acronyms
  sap: "S A P",
  fico: "F I C O",
  fi: "F I",
  co: "C O",
  mm: "M M",
  sd: "S D",
  aa: "A A",
  r2r: "Record to Report",
  p2p: "Procure to Pay",
  o2c: "Order to Cash",
  ap: "Accounts Payable",
  "a/p": "Accounts Payable",
  ar: "Accounts Receivable",
  "a/r": "Accounts Receivable",
  brs: "B R S",
  ebs: "E B S",
  mt940: "M T 940",
  "camt.053": "Camt 0 5 3",
  coa: "Chart of Accounts",
  grni: "G R N I",
  irni: "I R N I",
  auc: "Asset Under Construction",
  "asset under construction": "Asset Under Construction",
  lva: "Low Value Asset",
  fsv: "Financial Statement Version",
  icr: "I C R",
  icmr: "I C M R",
  wbs: "W B S",
  itc: "I T C",
  cgst: "C G S T",
  sgst: "S G S T",
  igst: "I G S T",
  gst: "G S T",
  tds: "T D S",
  rcm: "R C M",
  sox: "Sox",
  icfr: "I C F R",
  sod: "Segregation of Duties",
  kpis: "K P I s",
  kpi: "K P I",
  slas: "S L A s",
  sla: "S L A",
  sops: "S O P s",
  sop: "S O P",
  capex: "Cap-Ex",
  opex: "Op-Ex",
  ebitda: "E B I T D A",
  acdoca: "A C D O C A",
  ecc: "E C C",
  ifrs: "I F R S",
  "ind as": "Ind A S",
  indas: "Ind A S",

  // Additional supporting SAP terms
  spro: "S P R O",
  bkpf: "B K P F",
  bseg: "B S E G",
  bai2: "B A I 2",
  oim: "O I M",
  cogs: "Cost of Goods Sold",
  vlookup: "V lookup",
  xlookup: "X lookup",
  obyc: "O B Y C",
  vkoa: "V K O A",

  // Explicit SAP T-Codes
  fbicr3: "F B I C R 3",
  fbicr1: "F B I C R 1",
  fagl_fc_val: "F A G L F C Val",
  fagll03: "F A G L L 0 3",
  faglb03: "F A G L B 0 3",
  faglgvtr: "F A G L G V T R",
  faglf03: "F A G L F 0 3",
  feban: "Feb-an",
  feba: "F E B A",
  feb_bsproc: "Feb B S Proc",
  feba_bank_statement: "Feba bank statement",
  mmpv: "M M P V",
  miro: "Miro",
  migo: "Migo",
  sm35: "S M 35",
  sm37: "S M 37",
  ob52: "O B 52",
  ob08: "O B 08",
  ob58: "O B 58",
  fs00: "F S zero zero",
  fs10n: "F S 10 N",
  fb50l: "F B 50 L",
  fb50: "F B 50",
  fb60: "F B 60",
  fb65: "F B 65",
  fb70: "F B 70",
  fb75: "F B 75",
  fb02: "F B 02",
  fb03: "F B 03",
  fb08: "F B 08",
  fbs1: "F B S 1",
  fbd1: "F B D 1",
  fbra: "F B R A",
  fbv0: "F B V zero",
  fv50: "F V 50",
  fbl1n: "F B L 1 N",
  fbl3n: "F B L 3 N",
  fbl5n: "F B L 5 N",
  fbr2: "F B R 2",
  fbm3: "F B M 3",
  fch8: "F C H 8",
  f110: "F 110",
  ck11n: "C K 11 N",
  ck40n: "C K 40 N",
  as01: "A S 01",
  as02: "A S 02",
  as03: "A S 03",
  as11: "A S 11",
  aw01n: "A W 01 N",
  afab: "A F A B",
  aiab: "A I A B",
  aibu: "A I B U",
  abavn: "A B A V N",
  abumn: "A B U M N",
  abt1n: "A B T 1 N",
  abst2: "A B S T 2",
  ajab: "A J A B",
  ajrw: "A J R W",
  mr11: "M R 11",
  ke51: "K E 51",
  ko88: "K O 88",
  me21n: "M E 21 N",

  // Hyphenated T-Codes
  "f-01": "F dash 01",
  "f-02": "F dash 02",
  "f-03": "F dash 03",
  "f-28": "F dash 28",
  "f-44": "F dash 44",
  "f-48": "F dash 48",
  "f-53": "F dash 53",
  "f-54": "F dash 54",
  "f-90": "F dash 90",
  "f-92": "F dash 92",

  // Dotted T-Codes
  "f.01": "F dot 01",
  "f.05": "F dot 05",
  "f.07": "F dot 07",
  "f.13": "F dot 13",
  "f.14": "F dot 14",
  "f.15": "F dot 15",
  "f.16": "F dot 16",
  "f.19": "F dot 19",
  "f.80": "F dot 80",
  "f.81": "F dot 81",
  ff_5: "F F 5",
  "ff.5": "F F 5",
  ff67: "F F 67",
};

function escapeRegex(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SORTED_TERM_KEYS = Object.keys(TERM_MAP).sort((a, b) => b.length - a.length);
const SINGLE_PASS_TERM_REGEX = new RegExp(
  `(?<![A-Za-z0-9])(${SORTED_TERM_KEYS.map(escapeRegex).join("|")})(?![A-Za-z0-9])`,
  "gi"
);

/**
 * Converts any Indian comma-grouped number string (e.g. "1,50,000" or "1,00,00,000")
 * into natural spoken Indian English units (Lakhs / Crores / Thousands).
 */
export function convertIndianNumberToWords(numStr: string, includeRupeesPrefix = false): string {
  const clean = numStr.replace(/,/g, "").trim();
  const val = Number(clean);
  if (isNaN(val)) return numStr;

  const prefix = includeRupeesPrefix ? "Rupees " : "";

  if (val >= 10000000) {
    const crores = val / 10000000;
    const formatted = crores % 1 === 0 ? crores.toString() : crores.toFixed(1).replace(".", " point ");
    return `${prefix}${formatted} Crore${crores > 1 ? "s" : ""}`;
  }
  if (val >= 100000) {
    const lakhs = val / 100000;
    const formatted = lakhs % 1 === 0 ? lakhs.toString() : lakhs.toFixed(1).replace(".", " point ");
    return `${prefix}${formatted} Lakh${lakhs > 1 ? "s" : ""}`;
  }
  if (val >= 1000) {
    const thousands = Math.floor(val / 1000);
    const remainder = val % 1000;
    if (remainder === 0) {
      return `${prefix}${thousands} thousand`;
    }
    return `${prefix}${thousands} thousand ${remainder}`;
  }
  return `${prefix}${val}`;
}

export function formatTextForSpeech(input: string): string {
  if (!input) return "";
  let text = input;

  // 1. Remove stray markdown symbols (*, #, _)
  text = text.replace(/[*#_]/g, " ");

  // 2. MT940 tags like :60F:, :61:, :86:, :62F:, :28C: -> "tag 60 F", "tag 61", etc.
  text = text.replace(/:(\d{2})([A-Za-z]?):/g, (_m, digits: string, suffix: string) => {
    const tail = suffix ? ` ${suffix.toUpperCase()}` : "";
    return `tag ${digits}${tail}`;
  });

  // 3. Replace arrow "->" with " to "
  text = text.replace(/\s*->\s*/g, " to ");

  // 4. Long S_ALR_* reporting T-codes not in static map
  text = text.replace(/\bS_ALR_(\d+)\b/gi, (_m, nums: string) => {
    return `S A L R ${nums.split("").join(" ")}`;
  });

  // 5. Comprehensive Indian Currency & Comma Number Conversions
  // e.g. ₹1,50,000 -> Rupees 1 point 5 Lakhs | INR 12,50,000 -> Rupees 12 point 5 Lakhs
  text = text.replace(
    /(?:₹|INR)\s*([0-9]{1,3}(?:,[0-9]{2})*(?:,[0-9]{3})|[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)/gi,
    (_m, numGroup: string) => convertIndianNumberToWords(numGroup, true)
  );

  // Standalone ₹ or INR without comma/space
  text = text.replace(/₹/g, "Rupees ");
  text = text.replace(/\bINR\b/gi, "Rupees");

  // Standalone US Dollar figures ($20,000 or USD 20,000) -> "U S Dollars 20 thousand"
  text = text.replace(
    /(?:\$|USD)\s*([0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]+)?|[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)/gi,
    (_m, numGroup: string) => {
      const clean = numGroup.replace(/,/g, "").trim();
      const val = Number(clean);
      if (!isNaN(val) && val >= 1000) {
        const thousands = Math.round(val / 1000);
        return `U S Dollars ${thousands} thousand`;
      }
      return `U S Dollars ${clean}`;
    }
  );

  // Comma-grouped large numbers without currency symbols (e.g. 1,50,000 or 10,00,000)
  text = text.replace(
    /\b([0-9]{1,3}(?:,[0-9]{2})+(?:,[0-9]{3})|[0-9]{1,3}(?:,[0-9]{3})+)\b/g,
    (match) => convertIndianNumberToWords(match, false)
  );

  // 6. Percentages (e.g. 10%, 18.5%) -> "10 percent", "18 point 5 percent"
  text = text.replace(/([0-9]+(?:\.[0-9]+)?)\s*%/g, (_m, num: string) => {
    const formattedNum = num.includes(".") ? num.replace(".", " point ") : num;
    return `${formattedNum} percent`;
  });

  // 7. Dr/Cr or Dr / Cr -> "Debit or Credit"
  text = text.replace(/\bDr\s*\/\s*Cr\b/gi, "Debit or Credit");
  text = text.replace(/\bDr\b/gi, "Debit");
  text = text.replace(/\bCr\b/gi, "Credit");

  // 8. Single-pass case-insensitive dictionary replacement
  text = text.replace(SINGLE_PASS_TERM_REGEX, (matched) => {
    const key = matched.toLowerCase();
    return TERM_MAP[key] ?? matched;
  });

  // 9. Fallback for remaining unmapped SAP T-codes (uppercase e.g. XK03, FK01, FAGL03)
  text = text.replace(/\b([A-Z]{2,5})(\d{1,3})([A-Z]?)\b/g, (_m, letters: string, digits: string, suffix: string) => {
    const spacedLetters = letters.split("").join(" ");
    const spacedSuffix = suffix ? ` ${suffix}` : "";
    return `${spacedLetters} ${digits}${spacedSuffix}`;
  });

  // 10. Convert decimal points between digits (e.g., 1.5 -> "1 point 5") so TTS never treats decimals as sentence stops
  text = text.replace(/(\d)\.(\d)/g, "$1 point $2");

  // 11. Symbol & punctuation cleanup for natural speech
  // Replace " / " (slash with spaces) with ", or "
  text = text.replace(/\s+\/\s+/g, ", or ");
  // Replace "/" between words (like "Receivable/Payable" or "Debit/Credit") with " or "
  text = text.replace(/([A-Za-z0-9])\/([A-Za-z])/g, "$1 or $2");
  text = text.replace(/([A-Za-z])\/([A-Za-z0-9])/g, "$1 or $2");
  // Replace underscores in technical names with spaces
  text = text.replace(/_/g, " ");

  // Collapse extra whitespace cleanly
  return text.replace(/\s+/g, " ").trim();
}
