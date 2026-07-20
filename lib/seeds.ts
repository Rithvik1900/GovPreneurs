import type { Claim, Finding, MatrixRow, Theme } from "./types";

export const CASE_FILE_ID = "FA8075-24-R-0012";
export const CASE_FILE_DESC = "VA medical logistics resupply";

// ---------------------------------------------------------------------------
// Parse (screen 1)
// ---------------------------------------------------------------------------

export interface ParseItem {
  text: string;
  flag: boolean;
}

export const PARSE_ITEMS: ParseItem[] = [
  { text: "214 pages ingested across the RFP and 6 attachments", flag: false },
  { text: "52 shall-statements found", flag: false },
  {
    text: "Section L: 15-page limit, Times New Roman 12pt, submit via SAM.gov",
    flag: false,
  },
  {
    text: "Section M: best value tradeoff — technical, then past performance, then price",
    flag: false,
  },
  { text: "Amendment 3 changed the page limit from 15 to 12", flag: true },
  {
    text: "Pulled your capability statement, 3 past contracts, 2 mentor sessions, your Grant conversation",
    flag: false,
  },
];

// ---------------------------------------------------------------------------
// Compliance matrix (screen 2) — 10 hand-crafted real rows; the remaining rows
// implied by VOLUME_TOTALS/SECTION_TOTALS are shown as a "+N more rows in this
// volume" placeholder in the UI rather than fabricated.
// ---------------------------------------------------------------------------

export const VOLUME_TOTALS: Record<1 | 2 | 3, number> = { 1: 28, 2: 14, 3: 10 };
export const VOLUME_TITLES: Record<1 | 2 | 3, string> = {
  1: "Volume I — Technical & management",
  2: "Volume II — Past performance",
  3: "Volume III — Price",
};

// Section totals sum to volume totals: tech 16 + mgmt 12 = 28 (Vol I);
// past 14 (Vol II); price 10 (Vol III).
export const SECTION_TOTALS: Record<string, number> = {
  tech: 16,
  mgmt: 12,
  past: 14,
  price: 10,
};

export const SECTION_TITLES: Record<string, string> = {
  mgmt: "Management approach",
  tech: "Technical approach",
  past: "Past performance",
  price: "Price narrative",
};

export const SECTION_ORDER: Array<{ volume: 1 | 2 | 3; volLabel: string; key: string }> = [
  { volume: 1, volLabel: "Volume I — Technical & mgmt", key: "mgmt" },
  { volume: 1, volLabel: "Volume I — Technical & mgmt", key: "tech" },
  { volume: 2, volLabel: "Volume II — Past performance", key: "past" },
  { volume: 3, volLabel: "Volume III — Price", key: "price" },
];

export function seedMatrixRows(): MatrixRow[] {
  const handCrafted: MatrixRow[] = [
    {
      id: "L.3.2.1",
      cite: "L.3.2.1",
      requirement: "Describe your transition-in plan within 30 days of award",
      factorTag: "M.2 — Technical approach",
      scored: true,
      volume: 1,
      section: "tech",
      sourceQuote:
        "The offeror shall describe, in narrative form, its plan for transitioning services within 30 calendar days of contract award without disruption to ongoing operations.",
      sourceCite: "RFP attachment 2, page 41",
      status: "not-drafted",
    },
    {
      id: "L.3.2.4",
      cite: "L.3.2.4",
      requirement: "Detail your quality control plan, including inspection frequency",
      factorTag: "M.2 — Technical approach",
      scored: true,
      volume: 1,
      section: "tech",
      sourceQuote:
        "Offerors shall submit a quality control plan identifying inspection frequency, methods, and corrective action procedures.",
      sourceCite: "RFP section L, page 12",
      status: "not-drafted",
    },
    {
      id: "L.3.5.2",
      cite: "L.3.5.2",
      requirement: "Describe your safety program and OSHA compliance history",
      factorTag: "M.1 — Management approach",
      scored: true,
      volume: 1,
      // Lives in the "tech" draft section — the mockup's Technical-approach
      // paragraph is what actually answers this row.
      section: "tech",
      sourceQuote:
        "Offerors shall describe their safety program and disclose any OSHA citations within the past three years.",
      sourceCite: "RFP section L, page 15",
      status: "not-drafted",
    },
    {
      id: "L.3.3.1",
      cite: "L.3.3.1",
      requirement: "Identify key personnel and their relevant certifications",
      factorTag: "M.1 — Management approach",
      scored: true,
      volume: 1,
      section: "mgmt",
      sourceQuote:
        "The offeror shall identify all key personnel by name and role, and shall attach evidence of relevant certifications.",
      sourceCite: "RFP section L, page 13",
      status: "not-drafted",
    },
    {
      id: "L.3.5.3",
      cite: "L.3.5.3",
      requirement: "Teaming agreement, if applicable",
      factorTag: "M.1 — Management approach",
      scored: false,
      volume: 1,
      section: "mgmt",
      sourceQuote:
        "Offerors proposing a teaming arrangement shall submit the teaming agreement as an attachment.",
      sourceCite: "RFP section L, page 14",
      status: "not-drafted",
    },
    {
      id: "L.4.1.1",
      cite: "L.4.1.1",
      requirement: "Provide 3 past performance references of similar scope and value",
      factorTag: "M.3 — Past performance",
      scored: true,
      volume: 2,
      section: "past",
      sourceQuote:
        "The offeror shall submit no fewer than three references for contracts of similar scope, magnitude, and complexity performed within the past three years.",
      sourceCite: "RFP section L, page 18",
      status: "not-drafted",
    },
    {
      id: "L.4.1.3",
      cite: "L.4.1.3",
      requirement: "Include CPARS ratings or equivalent for each reference",
      factorTag: "M.3 — Past performance",
      scored: true,
      volume: 2,
      section: "past",
      sourceQuote:
        "For each reference cited, the offeror shall include CPARS ratings where available, or equivalent client-provided performance evaluations.",
      sourceCite: "RFP section L, page 19",
      status: "not-drafted",
    },
    {
      id: "L.4.2.1",
      cite: "L.4.2.1",
      requirement: "Describe relevance to VA medical logistics specifically",
      factorTag: "M.3 — Past performance",
      scored: true,
      volume: 2,
      section: "past",
      sourceQuote:
        "Offerors shall explain how each referenced contract relates specifically to medical logistics or healthcare-adjacent resupply operations.",
      sourceCite: "RFP section L, page 20",
      status: "not-drafted",
    },
    {
      id: "L.5.1.1",
      cite: "L.5.1.1",
      requirement: "Submit pricing using the attached CLIN structure",
      factorTag: "M.4 — Price reasonableness",
      scored: true,
      volume: 3,
      section: "price",
      sourceQuote:
        "Pricing shall be submitted in the format of attachment 4 (CLIN pricing template) with no deviation in line item structure.",
      sourceCite: "RFP attachment 4",
      status: "not-drafted",
    },
    {
      id: "L.5.2.2",
      cite: "L.5.2.2",
      requirement: "Provide subcontracting plan if applicable",
      factorTag: "Gate only — not scored",
      scored: false,
      volume: 3,
      section: "price",
      sourceQuote:
        "Offerors anticipating subcontracting more than 20% of contract value shall submit a subcontracting plan per FAR 52.219-9.",
      sourceCite: "RFP section L, page 24",
      status: "not-drafted",
    },
  ];

  return handCrafted;
}

// ---------------------------------------------------------------------------
// Win themes (screen 3)
// ---------------------------------------------------------------------------

export function seedThemes(): Theme[] {
  return [
    {
      id: "theme-transition",
      title:
        "Zero-transition-risk, incumbent-caliber team — without incumbent pricing",
      quote: "My biggest fear is looking too small for a base this size.",
      quoteSource: "— you, to Grant, June 14",
      evidence:
        "your Fort Bragg contract, 2019–2022 — 3 years, zero missed inspections",
      wins: ["Wins L.3.2.1", "Wins L.3.3.1"],
      ghost: "Ghosts incumbent cost overrun — speculative",
      sourcePanel:
        "\"Honestly my biggest worry is they'll look at us and think we're too small for a base this size. We're not — we ran three years at Bragg without a single missed inspection.\"",
      sourceCite: "Grant conversation, June 14, 10:42am",
      state: "proposed",
    },
    {
      id: "theme-rapid",
      title: "Boots on base within 30 minutes — not 30 days",
      quote:
        "Past performance you can drive to matters more than past performance on paper.",
      quoteSource: "— your mentor (Ret. Special Forces), session 2",
      evidence:
        "your HQ is 12 minutes from the main gate; response-time clause in your Bragg contract file",
      wins: ["Wins L.3.2.4"],
      sourcePanel:
        "\"Look — proposal reviewers who've actually worked the base care about response time more than any paragraph. If you can get boots there in 30 minutes and the incumbent's crew commutes an hour, say that plainly.\"",
      sourceCite: "Mentor session 2, transcript line 118",
      state: "proposed",
    },
    {
      id: "theme-continuity",
      title: "Veteran-owned workforce continuity — same crew, every rotation",
      quote:
        "I've heard the incumbent has huge turnover — is that something I can use?",
      quoteSource: "— you, to Grant, June 16",
      evidence:
        "92% crew retention across your 3-year contract, per your Past Performance file",
      wins: ["Wins L.3.3.1", "Wins L.4.2.1"],
      sourcePanel:
        "\"I keep hearing from folks on base that the current contractor's crew changes constantly. If that's true and we can't verify it, is that something I should even bring up?\"",
      sourceCite: "Grant conversation, June 16, 3:05pm",
      state: "proposed",
    },
    {
      id: "theme-automation",
      title: "Cost savings through proprietary automation tooling",
      evidenceOffered: "none on file",
      wins: [],
      state: "rejected",
      rejectReason:
        "We don't actually have automation tooling. This would be an unsubstantiated claim in a document I'm signing.",
    },
  ];
}

export function mineNewTheme(n: number): Theme {
  return {
    id: `theme-mined-${n}`,
    title: "Zero lost-time safety incidents across 3 federal contracts",
    quote:
      "Mined just now from your Past Performance file and safety records — not yet discussed with a mentor or Grant.",
    quoteSource: "Newly surfaced — not from a prior conversation",
    evidence: "zero OSHA-recordable incidents, 2019–present",
    wins: ["Wins L.3.5.2"],
    ghost: "Untested — you have not discussed this angle yet",
    newlyMined: true,
    state: "proposed",
  };
}

// ---------------------------------------------------------------------------
// Draft workspace (screen 4)
// ---------------------------------------------------------------------------

export type Segment =
  | { type: "text"; value: string }
  | { type: "claim"; claimId: string }
  | { type: "flag"; claimId: string; value: string }
  | { type: "theme"; themeKey: string; value: string };

export interface SeedParagraph {
  id: string;
  segments: Segment[];
}

export const DRAFT_SUBTITLES: Record<string, string> = {
  tech: "Volume I · feeds M.2",
  mgmt: "Volume I · feeds M.1",
  past: "Volume II · feeds M.3",
  price: "Volume III · feeds M.4",
};

export const SEED_PARAGRAPHS: Record<string, SeedParagraph[]> = {
  tech: [
    {
      id: "tech-p1",
      segments: [
        {
          type: "text",
          value:
            "Our team brings three years of continuous, incident-free service at Fort Bragg",
        },
        { type: "claim", claimId: "c1" },
        {
          type: "text",
          value:
            " directly relevant to the technical demands of this contract. We propose a transition-in period of 21 days",
        },
        { type: "claim", claimId: "c2" },
        {
          type: "text",
          value:
            ", five days ahead of the RFP's 30-day allowance, built on a documented handover protocol developed during that prior contract.",
        },
      ],
    },
    {
      id: "tech-p2",
      segments: [
        { type: "text", value: "Our safety record includes " },
        {
          type: "flag",
          claimId: "c3",
          value: "a 40% reduction in incident rates versus industry benchmarks",
        },
        {
          type: "text",
          value: " — this figure could not be matched to a source on file.",
        },
      ],
    },
    {
      id: "tech-p3",
      segments: [
        {
          type: "text",
          value: "Because our headquarters sits twelve minutes from the main gate",
        },
        { type: "claim", claimId: "c4" },
        {
          type: "text",
          value:
            ", service calls receive an on-site response within thirty minutes of notification — ",
        },
        {
          type: "theme",
          themeKey: "rapid",
          value:
            "not the extended mobilization window some incumbents require to bring in replacement crews",
        },
        { type: "text", value: "." },
      ],
    },
  ],
  mgmt: [
    {
      id: "mgmt-p1",
      segments: [
        {
          type: "text",
          value:
            "Our key personnel roster is unchanged from the team that completed three consecutive option years at Fort Bragg",
        },
        { type: "claim", claimId: "m1" },
        {
          type: "text",
          value: ", with a 92% crew retention rate over that period",
        },
        { type: "claim", claimId: "m2" },
        { type: "text", value: " — " },
        {
          type: "theme",
          themeKey: "continuity",
          value: "the same faces on base, rotation after rotation",
        },
        { type: "text", value: "." },
      ],
    },
  ],
  past: [
    {
      id: "past-p1",
      segments: [
        {
          type: "text",
          value: "Across three past performance references of comparable scope",
        },
        { type: "claim", claimId: "p1" },
        {
          type: "text",
          value:
            ", our firm has consistently received CPARS ratings of Satisfactory or above",
        },
        { type: "claim", claimId: "p2" },
        { type: "text", value: ", with no negative past performance findings on file." },
      ],
    },
  ],
  price: [
    {
      id: "price-p1",
      segments: [
        {
          type: "text",
          value: "Our pricing reflects the CLIN structure required in attachment 4",
        },
        { type: "claim", claimId: "pr1" },
        {
          type: "text",
          value:
            ", with labor rates consistent with our current Fort Bragg contract vehicle.",
        },
      ],
    },
  ],
};

export function seedClaims(section: string): Claim[] {
  switch (section) {
    case "tech":
      return [
        {
          id: "c1",
          label: "3 years incident-free at Fort Bragg",
          source: "Past performance file",
          state: "sourced",
        },
        {
          id: "c2",
          label: "21-day transition timeline",
          source: "Handover protocol document",
          state: "sourced",
          rowId: "L.3.2.1",
        },
        {
          id: "c3",
          label: "40% reduction in incident rate vs. benchmark",
          source: "Not yet sourced",
          state: "flagged",
          rowId: "L.3.5.2",
        },
        {
          id: "c4",
          label: "HQ twelve minutes from main gate",
          source: "Capability statement",
          state: "sourced",
        },
      ];
    case "mgmt":
      return [
        {
          id: "m1",
          label: "Same key personnel across 3 option years",
          source: "Past performance file",
          state: "sourced",
          rowId: "L.3.3.1",
        },
        {
          id: "m2",
          label: "92% crew retention",
          source: "Past performance file",
          state: "sourced",
        },
      ];
    case "past":
      return [
        {
          id: "p1",
          label: "3 references of comparable scope",
          source: "Past performance file",
          state: "sourced",
          rowId: "L.4.1.1",
        },
        {
          id: "p2",
          label: "CPARS Satisfactory or above",
          source: "Past performance file",
          state: "sourced",
          rowId: "L.4.1.3",
        },
      ];
    case "price":
      return [
        {
          id: "pr1",
          label: "CLIN structure matches attachment 4",
          source: "Pricing worksheet",
          state: "sourced",
          rowId: "L.5.1.1",
        },
      ];
    default:
      return [];
  }
}

export const EVIDENCE_PICKER_OPTIONS = [
  "Capability statement — safety section",
  "Past performance file — Bragg incident log",
  "Mentor session 2 — safety discussion",
];

// ---------------------------------------------------------------------------
// Red team (screen 5)
// ---------------------------------------------------------------------------

export const SEED_SCORE_HISTORY = [61, 74, 84];

export const FACTOR_META: Record<
  Finding["factor"],
  { title: string; meta: string; band: "good" | "ok" | "weak"; noFindingText?: string }
> = {
  tech: {
    title: "Technical approach",
    meta: "M.2 · weight 40% · Acceptable",
    band: "ok",
  },
  mgmt: {
    title: "Management approach",
    meta: "M.1 · weight 25% · Good",
    band: "good",
    noFindingText:
      "No significant weakness identified this pass — personnel continuity is clearly evidenced.",
  },
  past: {
    title: "Past performance",
    meta: "M.3 · weight 25% · Marginal",
    band: "weak",
  },
  price: {
    title: "Price",
    meta: "M.4 · weight 10% · Acceptable",
    band: "ok",
    noFindingText:
      "Compliant with CLIN structure — no weaknesses identified against reasonableness this pass.",
  },
};

export const FACTOR_ORDER: Finding["factor"][] = ["tech", "mgmt", "past", "price"];

export function seedFindings(): Finding[] {
  return [
    {
      id: "f1",
      factor: "tech",
      text: "Doesn't reference the 30-minute on-site response time claimed elsewhere in the proposal.",
      themeNote: 'Undercuts your "boots on base" theme',
      resolved: false,
    },
    {
      id: "f2",
      factor: "tech",
      text: "Inspection frequency is stated but not tied to a measurable standard an evaluator can score against.",
      resolved: false,
    },
    {
      id: "f3",
      factor: "past",
      text: "Only one of three references currently includes a CPARS rating — evaluators may discount unrated references entirely.",
      resolved: false,
    },
    {
      id: "f4",
      factor: "past",
      text: "Relevance to VA medical logistics is asserted but not explained — why does grounds maintenance experience transfer here?",
      themeNote: "Your strongest theme is under-argued in this factor",
      resolved: false,
    },
  ];
}

export const COMPETITOR_LENS_TEXT =
  "An incumbent bid would likely lead with proven VA-specific experience. Your draft doesn't yet make an explicit VA-medical-logistics relevance argument in Past Performance — that may be your highest-leverage fix before your next pass.";

// ---------------------------------------------------------------------------
// Final gates (screen 6)
// ---------------------------------------------------------------------------

export const CERTIFICATIONS = [
  "I certify the past performance information in this proposal is accurate and verifiable.",
  "I certify no claim in this document is unsupported by evidence on file.",
  "I certify the pricing submitted is accurate to the best of my knowledge.",
  "I certify I am authorized to submit this proposal on behalf of my business.",
];

export const PACKAGE_FILES = [
  `${CASE_FILE_ID}_VolI_Technical.pdf`,
  `${CASE_FILE_ID}_VolII_PastPerformance.pdf`,
  `${CASE_FILE_ID}_VolIII_Price.pdf`,
];
