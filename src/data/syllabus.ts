import { ExperienceLevelMeta, QuestionItem } from "../types/interview";

export const EXPERIENCE_LEVELS: ExperienceLevelMeta[] = [
  {
    id: "fresher",
    title: "Level 1: Fresher",
    experienceRange: "0 – 1 Year",
    subtitle: "R2R fundamentals, accounting principles, SAP navigation, and Excel essentials.",
    focusAreas: [
      "R2R Lifecycle & SAP Navigation",
      "Golden Rules & Special Journal Entries",
      "Revenue vs Capital & Park vs Hold",
      "VLOOKUP & Pivot Tables",
    ],
  },
  {
    id: "1-2-years",
    title: "Level 2: 1 to 2 Years Experience",
    experienceRange: "1 – 2 Years",
    subtitle: "Day-to-day GL operations, period-end accruals, recurring postings, and clearing.",
    focusAreas: [
      "Accruals, Deferrals & Reversals",
      "Outstanding & Prepaid Clearing",
      "Sample, Recurring & Reference Docs",
      "Fast Data Entry & Debit/Credit Notes",
    ],
  },
  {
    id: "3-5-years",
    title: "Level 3: 3 to 5 Years Experience",
    experienceRange: "3 – 5 Years",
    subtitle: "GL master governance, fixed assets lifecycle, provisions, BRS, and EBS MT940.",
    focusAreas: [
      "GL Master Extend, Block, Copy & Delete",
      "Asset Master Creation & Procurement",
      "Reserves, Provisions & Reporting",
      "Manual BRS & EBS MT940 Processing",
    ],
  },
  {
    id: "5-8-years",
    title: "Level 4: 5 to 8 Years Experience",
    experienceRange: "5 – 8 Years",
    subtitle: "Senior R2R Process Lead scenarios, close bottlenecks, intercompany, and audit defense.",
    focusAreas: [
      "Month-End Close Checklist & Bottlenecks",
      "Intracompany & Intercompany Mismatches",
      "Troubleshooting Unprocessed MT940 EBS",
      "Asset Depreciation Issues & Audit Defense",
    ],
  },
];

export const DEFAULT_QUESTION_BANK: QuestionItem[] = [
  // ==========================================
  // LEVEL 1: FRESHER (12 Questions, NO SPRO)
  // ==========================================
  {
    id: "lvl1-q1",
    level: "fresher",
    topic: "R2R Cycle Basics",
    question: "In simple terms, what does Record to Report (R2R) mean in finance operations, and what are the main stages from recording a transaction to finalizing reports?",
    keyConcepts: [
      "End-to-end finance process capturing business transactions into the General Ledger",
      "Data capture / journal posting, account reconciliation (bank/sub-ledger), period-end adjustments (accruals/depreciation), and financial statement reporting (P&L and Balance Sheet)",
    ],
    keyTcodes: ["FB50", "FBL3N", "FAGLL03"],
  },
  {
    id: "lvl1-q2",
    level: "fresher",
    topic: "SAP Basic Navigation",
    question: "When working in SAP GUI as an end user, what is the difference between using /n and /o in the command field, and how do Favorites help your daily R2R tasks?",
    keyConcepts: [
      "/n followed by a T-code closes the current screen and opens the new transaction in the same window",
      "/o followed by a T-code opens a new parallel SAP session window without closing the current screen",
      "/nend or /nex logs off; Favorites bookmark frequently used T-codes like FB50 or FBL3N for one-click access",
    ],
    keyTcodes: ["FB50", "FBL3N", "FS00"],
  },
  {
    id: "lvl1-q3",
    level: "fresher",
    topic: "Golden Rules of Accounting",
    question: "Explain the Three Golden Rules of Accounting and give one practical corporate example for each rule.",
    keyConcepts: [
      "Personal Account: Debit the receiver, Credit the giver (e.g., vendor or customer account)",
      "Real Account: Debit what comes in, Credit what goes out (e.g., cash, machinery, furniture)",
      "Nominal Account: Debit all expenses and losses, Credit all incomes and gains (e.g., rent expense, interest received)",
    ],
    keyTcodes: ["FB50", "F-02"],
  },
  {
    id: "lvl1-q4",
    level: "fresher",
    topic: "Journal Entry: Donation of Goods",
    question: "If a company donates inventory goods worth 15,000 INR to a charitable trust instead of cash, what journal entry do you pass, and why do we credit Purchases or Inventory instead of Sales?",
    keyConcepts: [
      "Debit Donation / Charity Expense A/c 15,000; Credit Purchases / Inventory A/c 15,000",
      "Goods were not sold to earn revenue, so Sales cannot be credited; the cost of goods leaves inventory",
    ],
    keyTcodes: ["FB50", "F-02"],
  },
  {
    id: "lvl1-q5",
    level: "fresher",
    topic: "Journal Entry: Free Sample Goods",
    question: "When a business distributes free product samples to prospective customers for promotion, how is the journal entry recorded in the books?",
    keyConcepts: [
      "Debit Advertisement / Sales Promotion / Free Samples Expense A/c; Credit Purchases / Inventory A/c",
      "Recorded at cost price, treating it as a marketing expense while reducing stock value",
    ],
    keyTcodes: ["FB50"],
  },
  {
    id: "lvl1-q6",
    level: "fresher",
    topic: "Trade Discount vs Cash Discount",
    question: "What is the difference between a Trade Discount and a Cash Discount in accounting, and which one is actually recorded in a separate ledger account?",
    keyConcepts: [
      "Trade Discount is given at the time of bulk purchase/sale and deducted directly from the invoice price—never recorded separately in the books",
      "Cash Discount is offered for prompt/early payment and IS recorded in a separate ledger (Discount Allowed as expense or Discount Received as income)",
    ],
    keyTcodes: ["F-53", "F-28", "FB60"],
  },
  {
    id: "lvl1-q7",
    level: "fresher",
    topic: "Revenue vs Capital Expenditure",
    question: "How do you distinguish between Revenue Expenditure and Capital Expenditure, and what happens to financial statements if a Capital Expenditure is wrongly booked as Revenue Expenditure?",
    keyConcepts: [
      "Capital Expenditure creates or enhances a long-term fixed asset (>1 year benefit) and goes to the Balance Sheet (e.g., buying machinery)",
      "Revenue Expenditure supports day-to-day operations within the current period and goes to P&L (e.g., routine repairs, electricity)",
      "Misclassifying CapEx as OpEx/Revenue Exp understates Assets and Net Profit in that year",
    ],
    keyTcodes: ["FB50", "F-90"],
  },
  {
    id: "lvl1-q8",
    level: "fresher",
    topic: "Park vs Hold Document",
    question: "In SAP GL posting, what is the practical difference between Holding a document and Parking a document?",
    keyConcepts: [
      "Hold Document: Temporary draft saved privately by the same user when data is incomplete; no document number is generated and it cannot be sent for approval",
      "Park Document (e.g., FV50): Generates a document number, can be viewed/edited by other authorized users or routed for workflow approval before final posting (FBV0)",
      "Neither Hold nor Park updates GL account balances until posted",
    ],
    keyTcodes: ["FB50", "FV50", "FBV0"],
  },
  {
    id: "lvl1-q9",
    level: "fresher",
    topic: "Standard GL Posting & Posting Keys",
    question: "In SAP, what is the purpose of Posting Keys 40 and 50 during a GL journal entry in FB50 or F-02, and how do you verify the posted document afterward?",
    keyConcepts: [
      "Posting Key 40 represents a GL Debit entry, and Posting Key 50 represents a GL Credit entry",
      "In FB50 you choose Debit/Credit indicator directly, while F-02 uses posting keys 40/50",
      "Posted documents can be viewed using FB03 (document display) or FBL3N / FAGLL03 (GL line items)",
    ],
    keyTcodes: ["FB50", "F-02", "FB03", "FBL3N"],
  },
  {
    id: "lvl1-q10",
    level: "fresher",
    topic: "Excel: VLOOKUP for Reconciliation",
    question: "As an R2R analyst reconciling two large GL or bank sheets in Excel, how does VLOOKUP work, and why should the fourth argument usually be FALSE or 0?",
    keyConcepts: [
      "VLOOKUP searches a unique key (like Document Number or Reference) in the leftmost column of a lookup table and pulls matching data from a specified column",
      "FALSE (or 0) enforces an exact match; TRUE (approximate match) can return wrong matches on unsorted accounting IDs",
    ],
    keyTcodes: ["FBL3N", "FAGLL03"],
  },
  {
    id: "lvl1-q11",
    level: "fresher",
    topic: "Excel: Pivot Tables in R2R",
    question: "How would you use an Excel Pivot Table after exporting GL line items from SAP (e.g., from FAGLL03) during month-end review?",
    keyConcepts: [
      "Summarize thousands of GL line items quickly by Cost Center, GL Account, Document Type, or Posting Period",
      "Identify totals, missing postings, duplicates, or unusual variances without altering raw exported SAP data",
    ],
    keyTcodes: ["FAGLL03", "FBL3N"],
  },
  {
    id: "lvl1-q12",
    level: "fresher",
    topic: "Double-Entry & Trial Balance",
    question: "Why must a journal entry always balance in SAP before posting, and what is the primary purpose of a Trial Balance?",
    keyConcepts: [
      "Double-entry accounting requires total Debits to equal total Credits so the accounting equation stays balanced",
      "SAP enforces zero balance at document level before saving; Trial Balance lists all GL debit/credit closing balances to verify arithmetic accuracy before preparing P&L and Balance Sheet",
    ],
    keyTcodes: ["FB50", "F.01", "FAGLB03"],
  },

  // ==========================================
  // LEVEL 2: 1 TO 2 YEARS EXPERIENCE (12 Questions, NO SPRO)
  // ==========================================
  {
    id: "lvl2-q1",
    level: "1-2-years",
    topic: "Accrual & Deferral Entries",
    question: "Explain the difference between an Accrual entry and a Deferral entry, and walk me through how you post and reverse a month-end accrual in SAP.",
    keyConcepts: [
      "Accrual: Expense incurred or revenue earned in the current period, not yet billed/paid (e.g., accrued utility expense)",
      "Deferral: Cash already paid or received in advance for a future period (e.g., prepaid annual insurance)",
      "In SAP, accrual/deferral documents are posted via FBS1 with a planned reversal date and reversed in the next period via F.81",
    ],
    keyTcodes: ["FBS1", "F.81"],
  },
  {
    id: "lvl2-q2",
    level: "1-2-years",
    topic: "Outstanding & Prepaid Clearing",
    question: "When an Outstanding Expense provision is booked at month-end and the actual vendor invoice arrives next month, how do you handle posting and clearing so the expense isn't double-counted?",
    keyConcepts: [
      "Reverse the month-end accrual on Day 1 of the new month (e.g., F.81 / FB08) so when the actual invoice is posted (FB60), net expense stays accurate",
      "Or if booked in an Open-Item Managed clearing GL, post the payment/invoice against the clearing GL and clear open items via F-03 or automatic clearing F.13",
    ],
    keyTcodes: ["FBS1", "F.81", "F-03", "F.13"],
  },
  {
    id: "lvl2-q3",
    level: "1-2-years",
    topic: "Prepaid Expense Amortization",
    question: "Suppose your company pays 1,20,000 INR upfront for a 12-month software license. How do you record the initial payment and recognize monthly expense in SAP?",
    keyConcepts: [
      "Initial entry: Debit Prepaid Expense (Asset) 1,20,000; Credit Bank/Vendor 1,20,000",
      "Each month for 12 months: Debit Software Expense 10,000; Credit Prepaid Expense 10,000 (can automate via Recurring Entry FBD1 / F.14)",
    ],
    keyTcodes: ["FBD1", "F.14", "FB50"],
  },
  {
    id: "lvl2-q4",
    level: "1-2-years",
    topic: "Sample Document vs Recurring Document",
    question: "Compare Sample Documents and Recurring Documents in SAP. Give a real business scenario where you would choose each one.",
    keyConcepts: [
      "Sample Document (F-01 / FBM3): A reusable template when account lines stay similar but amounts or dates vary each month (e.g., monthly payroll allocation or variable utility splits)",
      "Recurring Document (FBD1 / F.14): Used when GL accounts AND exact amounts repeat on a fixed schedule (e.g., fixed monthly office rent or straight-line prepaid amortization)",
      "Neither posts to GL when created; Recurring runs via batch/F.14 to generate actual documents",
    ],
    keyTcodes: ["F-01", "FBM3", "FBD1", "F.14"],
  },
  {
    id: "lvl2-q5",
    level: "1-2-years",
    topic: "Posting with Reference",
    question: "How does 'Post with Reference' work in SAP (such as FBR2 or inside FB50), and when do R2R end users rely on it?",
    keyConcepts: [
      "Copies line items, GL accounts, cost centers, and narrations from an existing posted document into a new entry",
      "Saves time and reduces manual keying errors on complex multi-line month-end entries where amounts or posting dates need slight adjustments",
    ],
    keyTcodes: ["FBR2", "FB50", "F-02"],
  },
  {
    id: "lvl2-q6",
    level: "1-2-years",
    topic: "Fast Data Entry",
    question: "What is Fast Data Entry in SAP GL posting, and how does it improve productivity for an R2R team?",
    keyConcepts: [
      "Allows entering multiple GL line items in a tabular/spreadsheet-like layout on one screen without navigating into individual line item screens",
      "Available via F-02 Fast Entry or FB50 table grid; speeds up high-volume manual journal entries such as petty cash, payroll splits, or adjustments",
    ],
    keyTcodes: ["FB50", "F-02"],
  },
  {
    id: "lvl2-q7",
    level: "1-2-years",
    topic: "Vendor & Customer Debit/Credit Notes",
    question: "When do you issue or post a Vendor Credit Memo (FB65) versus a Customer Credit Memo (FB75), and how do they affect sub-ledger balances?",
    keyConcepts: [
      "Vendor Credit Memo (FB65): Posted when returning goods to a supplier or receiving a billing overcharge reduction; reduces Accounts Payable liability",
      "Customer Credit Memo (FB75): Posted when a customer returns goods or gets a post-invoice rebate; reduces Accounts Receivable balance",
      "Must be linked/cleared with the original invoice during payment/incoming receipt",
    ],
    keyTcodes: ["FB65", "FB75", "F-53", "F-28"],
  },
  {
    id: "lvl2-q8",
    level: "1-2-years",
    topic: "Document Reversal & Negative Posting",
    question: "You posted a GL journal entry to the wrong Cost Center in the current open period. Can you edit the amount or GL account directly, and what is the proper SAP procedure to fix it?",
    keyConcepts: [
      "Posted accounting documents cannot have their amounts, GL accounts, or posting keys edited (audit trail rule)",
      "Reverse the wrong document using FB08 (or F.80 for mass reversal) with an appropriate reversal reason, then post the corrected entry",
      "Negative posting reversal avoids artificially inflating debit/credit turnover totals",
    ],
    keyTcodes: ["FB08", "F.80", "FB02"],
  },
  {
    id: "lvl2-q9",
    level: "1-2-years",
    topic: "Open Item Management & Clearing",
    question: "Why are clearing accounts—like GR/IR or Bank Clearing—set up with Open Item Management, and how do you clear matched debit and credit items in SAP?",
    keyConcepts: [
      "Open Item Management tracks unsettled line items individually so users know what is still pending/unreconciled",
      "Items are cleared manually via F-03 (by selecting matching debits and credits that net to zero) or automatically via F.13 based on assignment/reference rules",
    ],
    keyTcodes: ["F-03", "F.13", "FBL3N", "FAGLL03"],
  },
  {
    id: "lvl2-q10",
    level: "1-2-years",
    topic: "FBL3N vs FAGLL03 Line Item Reports",
    question: "When analyzing GL line items in SAP, how do FAGLL03 (or Fiori Display Line Items in General Ledger) and FBL3N help you investigate open vs cleared items?",
    keyConcepts: [
      "Allow filtering by Open Items, Cleared Items, or All Items as of a key date",
      "FAGLL03 supports New GL / Ledger-specific views (e.g., Leading Ledger 0L, Profit Center, Segment) unlike classic FBL3N",
    ],
    keyTcodes: ["FAGLL03", "FBL3N"],
  },
  {
    id: "lvl2-q11",
    level: "1-2-years",
    topic: "Recurring Entry Execution Workflow",
    question: "After creating a Recurring Entry original document in FBD1, what steps are required so the actual accounting entries appear in the General Ledger each month?",
    keyConcepts: [
      "FBD1 only stores the template schedule; it does not post financial values",
      "At month-end, run F.14 for the settlement period to generate a Batch Input Session (or direct posting in newer S/4HANA), then process the batch session in SM35 to post the actual FI documents",
    ],
    keyTcodes: ["FBD1", "F.14", "SM35", "F.15"],
  },
  {
    id: "lvl2-q12",
    level: "1-2-years",
    topic: "Document Change Rules (FB02)",
    question: "After an FI document is posted, which fields can an R2R end user still update via FB02, and why are financial fields locked?",
    keyConcepts: [
      "Non-financial descriptive fields such as Reference, Document Header Text, Line Item Text, Assignment, or Value Date/Payment Terms (depending on rules) can be updated",
      "Amount, GL Account, Posting Key, Company Code, and Posting Date are locked to preserve GAAP/IFRS audit integrity",
    ],
    keyTcodes: ["FB02", "FB03"],
  },

  // ==========================================
  // LEVEL 3: 3 TO 5 YEARS EXPERIENCE (12 Questions, NO SPRO)
  // ==========================================
  {
    id: "lvl3-q1",
    level: "3-5-years",
    topic: "GL Master Data: Extend, Copy, Block, Delete",
    question: "In FS00, explain how an R2R analyst handles four common GL Master Data tasks: extending a GL to another Company Code, copying a GL, blocking a GL, and marking a GL for deletion.",
    keyConcepts: [
      "Extend: Create the Company Code segment in FS00 for an existing Chart of Accounts GL so a new entity can post to it",
      "Copy: Use 'Create with Template' in FS00 to inherit account group, control data, and field status settings quickly",
      "Block: Temporarily prevents new postings (at CoA or CoCode level) while keeping historical balances intact",
      "Mark for Deletion: Flags unused GL accounts for future archiving; only safe once balance is zero and open items are cleared",
    ],
    keyTcodes: ["FS00"],
  },
  {
    id: "lvl3-q2",
    level: "3-5-years",
    topic: "Asset Master Creation & Procurement",
    question: "Walk me through the end-user flow for creating a Fixed Asset Master in SAP and procuring an asset directly through FI versus through MM.",
    keyConcepts: [
      "Create Asset Master using AS01 (selecting Asset Class, description, Cost Center, useful life/depreciation key defaults)",
      "FI Direct Acquisition (F-90): Capitalize directly with vendor invoice without a Purchase Order",
      "MM Procurement (ME21N -> MIGO -> MIRO): Create PO with account assignment 'A' (Asset) referencing the Asset number; capitalization occurs at MIGO or MIRO depending on valuated/non-valuated setup",
    ],
    keyTcodes: ["AS01", "F-90", "ME21N", "MIGO", "MIRO", "AW01N"],
  },
  {
    id: "lvl3-q3",
    level: "3-5-years",
    topic: "Asset Explorer & Lifecycle Operations",
    question: "How do you check an asset's planned vs posted depreciation and capitalized value in AW01N, and which T-codes handle Asset Retirement with Revenue vs Asset Scrapping?",
    keyConcepts: [
      "AW01N (Asset Explorer) displays Acquisition value, Posted/Planned Depreciation per period, Net Book Value, and asset transactions",
      "Retirement with revenue (customer sale): F-92 (with customer) or ABAON (without customer)",
      "Scrapping without revenue: ABAVN; Inter-asset transfer: ABUMN",
    ],
    keyTcodes: ["AW01N", "F-92", "ABAON", "ABAVN", "ABUMN"],
  },
  {
    id: "lvl3-q4",
    level: "3-5-years",
    topic: "Reserves & Provisions Accounting",
    question: "What is the accounting distinction between a Provision and a Reserve, and how does an R2R analyst track creation, utilization, and reversal of provisions?",
    keyConcepts: [
      "Provision: Liability of uncertain timing or amount for a present obligation (e.g., warranty, legal claim, doubtful debts)—charged to P&L",
      "Reserve: Appropriation out of profits (retained earnings / equity)—e.g., General Reserve or Capital Reserve",
      "Track provision movements via open-item or dedicated GL roll-forward: Opening + Additions - Utilizations - Reversals = Closing",
    ],
    keyTcodes: ["FB50", "FBS1", "FAGLL03"],
  },
  {
    id: "lvl3-q5",
    level: "3-5-years",
    topic: "Manual Bank Reconciliation (BRS)",
    question: "Explain how Manual Bank Reconciliation works in SAP using FF67, including the role of Main Bank GL versus Incoming and Outgoing Bank Clearing GLs.",
    keyConcepts: [
      "Main Bank GL reflects only confirmed bank statement entries; Incoming/Outgoing Clearing GLs capture payments/receipts recorded in SAP prior to bank clearing",
      "In FF67, user enters opening/closing bank statement balances and line items; SAP posts Bank Clearing to Main Bank and clears open items in sub-ledgers or clearing GLs",
      "Unprocessed items are reviewed in FEBA / FEBAN",
    ],
    keyTcodes: ["FF67", "FEBA", "FEBAN", "FBL3N"],
  },
  {
    id: "lvl3-q6",
    level: "3-5-years",
    topic: "EBS & MT940 Format Basics",
    question: "What is an Electronic Bank Statement (EBS) in SAP, how do you upload it via FF_5, and what do key MT940 tags like :60F:, :61:, :86:, and :62F: represent?",
    keyConcepts: [
      "EBS automates bank statement import and clearing via FF_5",
      ":60F: Opening Balance, :61: Statement Line (value date, debit/credit, amount, bank ref), :86: Information to Account Owner (payment narrative/invoice references used for matching), :62F: Closing Balance",
      "Two posting areas: Area 1 (GL Bank Clearing to Main Bank) and Area 2 (Sub-ledger Vendor/Customer clearing)",
    ],
    keyTcodes: ["FF_5", "FEBAN", "FEBA"],
  },
  {
    id: "lvl3-q7",
    level: "3-5-years",
    topic: "GL Balances & Financial Reporting",
    question: "When preparing monthly financial statements in SAP, how do you verify GL balances using FAGLB03 and run a Balance Sheet / P&L via Financial Statement Version (F.01 / S_ALR_87012284)?",
    keyConcepts: [
      "FAGLB03 displays period-by-period debit, credit, cumulative balance, and carryforward for a GL account (drill down to FAGLL03)",
      "F.01 / S_ALR_87012284 (or Fiori Financial Statements) pulls Trial Balance grouped into Assets, Liabilities, Equity, Revenue, and Expenses per FSV",
      "Verify retained earnings / net profit balance and check for unassigned GL accounts",
    ],
    keyTcodes: ["FAGLB03", "FAGLL03", "F.01", "S_ALR_87012284"],
  },
  {
    id: "lvl3-q8",
    level: "3-5-years",
    topic: "GR/IR Clearing & Reconciliation",
    question: "Why does the GR/IR (Goods Receipt / Invoice Receipt) clearing account carry open balances, and how does an R2R analyst reconcile and clear it using F.13 or MR11?",
    keyConcepts: [
      "Timing differences between MIGO (Goods Receipt) and MIRO (Vendor Invoice) create open credits or debits on GR/IR",
      "F.13 automatically clears matched GR and IR lines using PO/Line Item assignment",
      "For aged genuine quantity/price discrepancies where no invoice or goods will arrive, coordinate with procurement and maintain via MR11",
    ],
    keyTcodes: ["F.13", "FAGLL03", "MR11"],
  },
  {
    id: "lvl3-q9",
    level: "3-5-years",
    topic: "Foreign Currency Valuation",
    question: "At month-end, why do R2R teams execute Foreign Currency Valuation (FAGL_FC_VAL) on open foreign-currency AP/AR items and bank GLs?",
    keyConcepts: [
      "To revalue foreign-currency open items and foreign bank balances to the month-end closing exchange rate per accounting standards (IAS 21 / ASC 830)",
      "Recognizes unrealized foreign exchange gain or loss in P&L while adjusting Balance Sheet valuation",
      "Usually reverses automatically on Day 1 of the next period for open items",
    ],
    keyTcodes: ["FAGL_FC_VAL", "OB08", "FAGLL03"],
  },
  {
    id: "lvl3-q10",
    level: "3-5-years",
    topic: "Sub-Asset & Asset Under Construction (AUC)",
    question: "When would an end user create a Sub-Asset (AS11) instead of a brand-new Main Asset (AS01), and how is an Asset Under Construction (AUC) settled?",
    keyConcepts: [
      "AS11 creates a sub-number under a main asset for major add-ons/enhancements tracked with separate capitalization dates or useful lives (e.g., adding a new module to an existing machine)",
      "AUC collects capital costs during construction and is settled to final fixed asset(s) using AIAB (distribution rule) and AIBU (settlement)",
    ],
    keyTcodes: ["AS11", "AS01", "AIAB", "AIBU"],
  },
  {
    id: "lvl3-q11",
    level: "3-5-years",
    topic: "GL Balance Carryforward",
    question: "What happens during Year-End GL Balance Carryforward (FAGLGVTR), and how do Balance Sheet accounts behave differently from P&L accounts?",
    keyConcepts: [
      "Balance Sheet accounts carry forward their closing balances as opening balances into the new fiscal year",
      "P&L accounts zero out and their net profit/loss rolls into the Retained Earnings account",
      "In S/4HANA, FAGLGVTR carries forward both GL and Asset/Sub-ledger balances",
    ],
    keyTcodes: ["FAGLGVTR", "FAGLB03"],
  },
  {
    id: "lvl3-q12",
    level: "3-5-years",
    topic: "GL Reconciliation Accounts Control",
    question: "Why can't an R2R user post a manual journal entry directly via FB50 to a Vendor, Customer, or Fixed Asset Reconciliation GL account?",
    keyConcepts: [
      "Reconciliation accounts in FS00 are locked against direct manual GL postings so that sub-ledgers (AP, AR, AA) always stay 100% synchronized with the General Ledger",
      "Postings must flow through the sub-ledger (vendor, customer, or asset number) which automatically updates the reconciliation GL",
    ],
    keyTcodes: ["FS00", "FB50", "FB60", "F-90"],
  },

  // ==========================================
  // LEVEL 4: 5 TO 8 YEARS EXPERIENCE (12 Questions, NO SPRO)
  // ==========================================
  {
    id: "lvl4-q1",
    level: "5-8-years",
    topic: "Month-End Closing Checklist & Bottlenecks",
    question: "As an R2R Process Lead, outline the critical-path sequence of a Month-End Closing checklist and how you resolve common bottlenecks between sub-ledgers and GL close.",
    keyConcepts: [
      "Sequence: MM/SD inventory & billing cutoffs -> AP/AR invoice & payment cutoffs -> Depreciation run (AFAB) -> Accruals/Deferrals (FBS1) & Recurring (F.14) -> EBS & BRS -> GR/IR & FX Valuation (FAGL_FC_VAL) -> Sub-ledger to GL reconciliation -> Close period (OB52) -> Financial Statements",
      "Bottlenecks: Unposted MIGO/MIRO, stuck IDocs/billing docs, open EBS items, or premature OB52 period lock; resolved via daily T-2 pre-close checks and coordinated cutoff windows",
    ],
    keyTcodes: ["OB52", "AFAB", "FAGL_FC_VAL", "FF_5", "F.01"],
  },
  {
    id: "lvl4-q2",
    level: "5-8-years",
    topic: "Intercompany & Intracompany Reconciliation Mismatches",
    question: "During close, Entity A shows 4.2M receivable from Entity B, while Entity B shows only 3.9M payable to Entity A. How do you diagnose and resolve Intercompany and Intracompany mismatches?",
    keyConcepts: [
      "Check cutoff/in-transit invoices posted by one entity and not yet booked by the partner",
      "Identify FX rate differences, disputed charges, wrong trading partner codes on documents, or unallocated bank transfers",
      "Use Intercompany Reconciliation tools (FBICR1/FBICR3 or S/4HANA ICMR) to match document references, communicate cutoff adjustments before elimination, and enforce matching Trading Partner fields",
    ],
    keyTcodes: ["FBICR1", "FBICR3", "FAGLL03"],
  },
  {
    id: "lvl4-q3",
    level: "5-8-years",
    topic: "Troubleshooting Unprocessed MT940 Items in EBS",
    question: "After importing an MT940 bank statement via FF_5, 35 items land in red/unprocessed status in FEBAN. Walk through the top root causes and how you troubleshoot and clear them.",
    keyConcepts: [
      "Root causes: Customer/vendor omitted or mistyped invoice reference in tag :86:, lump-sum payment covering multiple invoices, short payment due to bank charges/withholding tax/discounts outside tolerance, or missing posting rule for a new bank transaction code",
      "In FEBAN: Inspect tag :86: note, search open customer/vendor items manually, split deductions/bank fees to expense GLs using residual/partial clearing, and document recurring reference patterns to reduce future exceptions",
    ],
    keyTcodes: ["FF_5", "FEBAN", "FEBA", "FBL5N", "FBL1N"],
  },
  {
    id: "lvl4-q4",
    level: "5-8-years",
    topic: "Asset Depreciation Run (AFAB) Troubleshooting",
    question: "Your monthly Asset Depreciation Run (AFAB) fails or misses newly capitalized assets right before close. How do you troubleshoot it, and when do you use Repeat Run vs Restart Run?",
    keyConcepts: [
      "Run AFAB in Test Mode first and inspect error log (e.g., locked Cost Center, missing posting period in OB52, or unposted asset acquisition)",
      "Repeat Run: Used when depreciation already ran for the period, and additional assets were capitalized or adjusted afterward—posts only the delta",
      "Restart Run: Used strictly when a prior AFAB run crashed/aborted mid-way to resume from the failed asset without duplicating already-posted entries",
      "Verify Asset-to-GL tie-out via ABST2 / FAGLF03",
    ],
    keyTcodes: ["AFAB", "AW01N", "ABST2", "FAGLF03", "OB52"],
  },
  {
    id: "lvl4-q5",
    level: "5-8-years",
    topic: "Audit Justification for Provisions & Accruals",
    question: "External auditors challenge a large year-end Accrued Expense and Warranty Provision booked by your team. What evidence and SAP audit trail do you present to defend it?",
    keyConcepts: [
      "Consistent methodology/calculation schedule (historical claim rates, vendor POs/contracts, time-apportioned schedules)",
      "Clear document attachments/workflow approvals (Park & Post trail in FBV0), management sign-off, and subsequent-month settlement or reversal evidence (F.81 / actual invoices) proving non-arbitrariness",
    ],
    keyTcodes: ["FBS1", "F.81", "FB03", "FAGLL03"],
  },
  {
    id: "lvl4-q6",
    level: "5-8-years",
    topic: "Posting Period Control (OB52) Governance",
    question: "During month-end close, how should an R2R Lead govern posting period access in OB52 without blocking late audit adjustments or reopening prior periods carelessly?",
    keyConcepts: [
      "Use Authorization Groups in OB52 (Period 1 for close adjustments restricted to Finance Leads, Period 2 for current operational postings)",
      "Close sub-ledgers (A, D, K, M) first while keeping GL (S) briefly open for final close entries, then lock everything once Trial Balance is signed off",
    ],
    keyTcodes: ["OB52"],
  },
  {
    id: "lvl4-q7",
    level: "5-8-years",
    topic: "S/4HANA Universal Journal (ACDOCA) Benefits for R2R",
    question: "From an R2R Process Lead's operational perspective, how does S/4HANA's Universal Journal (ACDOCA) eliminate traditional ECC month-end reconciliation headaches?",
    keyConcepts: [
      "Combines FI, CO, Asset Accounting, and Material Ledger into a single source of truth—no separate FI-CO or FI-AA reconciliation batch jobs (like ABST2/KALC) needed at close",
      "Real-time drill-down from financial statements to line items with Cost Center, Profit Center, Segment, and Asset dimensions on every line",
    ],
    keyTcodes: ["FAGLL03", "F.01", "ACDOCA"],
  },
  {
    id: "lvl4-q8",
    level: "5-8-years",
    topic: "Aged GR/IR & Unreconciled Bank Clearing Audit",
    question: "Auditors flag 90+ day aged items in your GR/IR account and Unreconciled Bank Clearing accounts. What root-cause cleanup process do you lead?",
    keyConcepts: [
      "GR/IR: Segment by age & reason (missing vendor invoice -> follow up with AP/vendor; duplicate GR -> reverse MIGO; price/qty variance -> MR11 write-off with approval)",
      "Bank Clearing: Trace stale unpresented checks or unallocated receipts, investigate voided payments (FCH8), or reclassify/clear stale items per treasury policy",
    ],
    keyTcodes: ["FAGLL03", "MR11", "F.13", "FCH8", "FEBAN"],
  },
  {
    id: "lvl4-q9",
    level: "5-8-years",
    topic: "Asset Fiscal Year Close & Reconciliation",
    question: "Before closing a fiscal year in Asset Accounting (AJAB / FAA_CMP), what prerequisite checks must an R2R Lead validate?",
    keyConcepts: [
      "Verify all 12 periods of depreciation (AFAB) are posted with zero errors for all depreciation areas",
      "Confirm all AUCs ready for capitalization are settled (AIBU), no incomplete/error asset postings exist, and Asset Accounting matches GL reconciliation accounts (ABST2 / FAGLF03)",
    ],
    keyTcodes: ["AFAB", "AJAB", "AIBU", "ABST2"],
  },
  {
    id: "lvl4-q10",
    level: "5-8-years",
    topic: "Handling Post-Close Prior Period Adjustments",
    question: "A material supplier invoice missed the cutoff and is discovered two days after books are locked and management reports are issued. How do you evaluate and execute the correction?",
    keyConcepts: [
      "Assess materiality with Controller/CFO before reopening any closed period",
      "If immaterial, book in the current open period; if material, obtain Controller sign-off, temporarily reopen OB52 for authorized lead only, post accrual/adjustment with full audit memo, re-run reporting & FX/carryforward if year-end, then re-lock OB52",
    ],
    keyTcodes: ["OB52", "FB50", "F.01"],
  },
  {
    id: "lvl4-q11",
    level: "5-8-years",
    topic: "Balance Sheet Account Reconciliation Governance",
    question: "How do you design a risk-based Balance Sheet reconciliation cadence for a global R2R team so high-risk accounts receive deeper scrutiny?",
    keyConcepts: [
      "Classify Balance Sheet GLs by risk/materiality (High: Cash/Bank, AR/AP, GR/IR, Intercompany, Tax, Provisions -> monthly full open-item substantiation; Low: Fixed deposits, static prepaids -> quarterly or automated tolerance review)",
      "Enforce preparer vs reviewer segregation of duties, aging thresholds, and action owners for every reconciling item",
    ],
    keyTcodes: ["FAGLB03", "FAGLL03", "F.01"],
  },
  {
    id: "lvl4-q12",
    level: "5-8-years",
    topic: "Parallel Ledgers & Multi-GAAP Close",
    question: "When a company reports under both IFRS (Leading Ledger 0L) and Local GAAP (Non-Leading Ledger), how do R2R end users post ledger-specific adjustments and verify reporting?",
    keyConcepts: [
      "Standard postings hit all ledgers automatically; GAAP differences (e.g., different depreciation useful life or lease treatment) are posted specifically to the target Ledger Group using FB50L",
      "Verify ledger-specific balances in FAGLB03 / FAGLL03 / F.01 by selecting the respective Ledger",
    ],
    keyTcodes: ["FB50L", "FAGLB03", "FAGLL03", "F.01"],
  },
];
