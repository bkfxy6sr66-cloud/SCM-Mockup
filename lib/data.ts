// Mock data for the Structured Content Management System.
// All product names, indications and numbers are fictional.

export type DocType = "CCDS" | "SMPC_EU_EN" | "SMPC_DE" | "SMPC_FR" | "PIL_EU_EN";
export type DocStatus = "Draft" | "In Review" | "Approved" | "Effective" | "Updated" | "Superseded";
export type ReuseKind = "new" | "verbatim" | "derivative";
export type ChangeKind = "none" | "updated" | "added" | "removed";

export interface ComponentBlock {
  id: string;
  /** QRD section code, e.g. "4.1" */
  code: string;
  /** QRD section title, e.g. "Therapeutic indications" */
  title: string;
  /** Rich-text-ish paragraphs (plain strings for the mockup). */
  paragraphs: string[];
  /** Source of truth – the CCDS component id this block is linked to. */
  sourceCcdsId?: string;
  reuse?: ReuseKind;
  change?: ChangeKind;
  /** Human note describing why the change is flagged. */
  changeNote?: string;
}

export interface LabellingDoc {
  id: string;
  type: DocType;
  title: string;
  language: "EN" | "DE" | "FR";
  version: string;
  status: DocStatus;
  updatedAt: string; // ISO
  owner: string;
  components: ComponentBlock[];
  productId: string;
}

export interface Product {
  id: string;
  name: string;
  inn: string; // International Non-proprietary Name
  atc: string; // ATC code
  form: string; // pharmaceutical form
  strength: string;
  marketingAuthorisationHolder: string;
  therapeuticArea: string;
  documents: LabellingDoc[];
}

/* --------------------------------------------------------------- */
/* QRD section skeleton (Annex I – SmPC)                            */
/* --------------------------------------------------------------- */

export const QRD_SMPC_SECTIONS: { code: string; title: string }[] = [
  { code: "1", title: "Name of the medicinal product" },
  { code: "2", title: "Qualitative and quantitative composition" },
  { code: "3", title: "Pharmaceutical form" },
  { code: "4.1", title: "Therapeutic indications" },
  { code: "4.2", title: "Posology and method of administration" },
  { code: "4.3", title: "Contraindications" },
  { code: "4.4", title: "Special warnings and precautions for use" },
  { code: "4.5", title: "Interaction with other medicinal products" },
  { code: "4.6", title: "Fertility, pregnancy and lactation" },
  { code: "4.7", title: "Effects on ability to drive and use machines" },
  { code: "4.8", title: "Undesirable effects" },
  { code: "4.9", title: "Overdose" },
  { code: "5.1", title: "Pharmacodynamic properties" },
  { code: "5.2", title: "Pharmacokinetic properties" },
  { code: "5.3", title: "Preclinical safety data" },
  { code: "6", title: "Pharmaceutical particulars" },
];

/* --------------------------------------------------------------- */
/* Product A: Cardivex 10 mg – update flow from CCDS → SmPC(EU, EN)   */
/* --------------------------------------------------------------- */

const cardivexCcds: LabellingDoc = {
  id: "doc-cardivex-ccds",
  productId: "prod-cardivex",
  type: "CCDS",
  title: "Cardivex 10 mg – CCDS",
  language: "EN",
  version: "v4.2",
  status: "Effective",
  updatedAt: "2026-03-28T09:14:00Z",
  owner: "Global Labelling",
  components: [
    {
      id: "ccds-4.1",
      code: "4.1",
      title: "Therapeutic indications",
      paragraphs: [
        "Cardivex is indicated in adults for the treatment of essential hypertension.",
        "Cardivex is also indicated in adults for the treatment of chronic stable angina pectoris.",
        "Cardivex is indicated in adults as adjunctive therapy for the reduction of cardiovascular risk in patients with established atherosclerotic cardiovascular disease.",
      ],
    },
    {
      id: "ccds-4.2",
      code: "4.2",
      title: "Posology and method of administration",
      paragraphs: [
        "The recommended starting dose is 5 mg once daily. The dose may be titrated to 10 mg once daily based on clinical response.",
      ],
    },
    {
      id: "ccds-4.3",
      code: "4.3",
      title: "Contraindications",
      paragraphs: [
        "Hypersensitivity to the active substance or to any of the excipients listed in section 6.1.",
        "Severe hypotension.",
        "Shock (including cardiogenic shock).",
      ],
    },
  ],
};

const cardivexSmpcEu: LabellingDoc = {
  id: "doc-cardivex-smpc-eu",
  productId: "prod-cardivex",
  type: "SMPC_EU_EN",
  title: "Cardivex 10 mg – EU SmPC (EN)",
  language: "EN",
  version: "v3.8",
  status: "Updated",
  updatedAt: "2026-04-15T07:40:00Z",
  owner: "EU Regulatory Affairs",
  components: [
    {
      id: "smpc-eu-1",
      code: "1",
      title: "Name of the medicinal product",
      paragraphs: ["Cardivex 10 mg film-coated tablets"],
      sourceCcdsId: undefined,
      reuse: "new",
      change: "none",
    },
    {
      id: "smpc-eu-2",
      code: "2",
      title: "Qualitative and quantitative composition",
      paragraphs: [
        "Each film-coated tablet contains 10 mg of cardivexin (as cardivexin mesilate).",
        "Excipient(s) with known effect: each tablet contains 84 mg of lactose monohydrate.",
        "For the full list of excipients, see section 6.1.",
      ],
      reuse: "new",
      change: "none",
    },
    {
      id: "smpc-eu-3",
      code: "3",
      title: "Pharmaceutical form",
      paragraphs: [
        "Film-coated tablet.",
        "White to off-white, round, biconvex film-coated tablet of 8 mm diameter, debossed with \"CVX 10\" on one side.",
      ],
      reuse: "new",
      change: "none",
    },
    {
      id: "smpc-eu-4.1",
      code: "4.1",
      title: "Therapeutic indications",
      paragraphs: [
        "Cardivex is indicated in adults for the treatment of essential hypertension.",
        "Cardivex is also indicated in adults for the treatment of chronic stable angina pectoris.",
      ],
      sourceCcdsId: "ccds-4.1",
      reuse: "derivative",
      change: "updated",
      changeNote:
        "CCDS v4.2 (28-Mar-2026) adds a third indication on reduction of cardiovascular risk. Not yet reflected in the EU SmPC.",
    },
    {
      id: "smpc-eu-4.2",
      code: "4.2",
      title: "Posology and method of administration",
      paragraphs: [
        "The recommended starting dose is 5 mg once daily. The dose may be titrated to 10 mg once daily based on clinical response.",
        "Special populations: no dose adjustment is required in elderly patients. See section 4.4 for patients with hepatic impairment.",
      ],
      sourceCcdsId: "ccds-4.2",
      reuse: "derivative",
      change: "none",
    },
    {
      id: "smpc-eu-4.3",
      code: "4.3",
      title: "Contraindications",
      paragraphs: [
        "Hypersensitivity to the active substance or to any of the excipients listed in section 6.1.",
        "Severe hypotension.",
        "Shock (including cardiogenic shock).",
      ],
      sourceCcdsId: "ccds-4.3",
      reuse: "verbatim",
      change: "none",
    },
    {
      id: "smpc-eu-4.4",
      code: "4.4",
      title: "Special warnings and precautions for use",
      paragraphs: [
        "Patients with severe hepatic impairment: use with caution; consider dose reduction.",
        "Symptomatic hypotension may occur, particularly after the first dose.",
      ],
      reuse: "new",
      change: "none",
    },
    {
      id: "smpc-eu-4.8",
      code: "4.8",
      title: "Undesirable effects",
      paragraphs: [
        "Summary of the safety profile: the most frequently reported adverse reactions were headache, flushing and peripheral oedema.",
        "Tabulated list of adverse reactions grouped by system organ class and frequency is provided below.",
      ],
      reuse: "derivative",
      change: "none",
    },
  ],
};

const cardivexSmpcDe: LabellingDoc = {
  id: "doc-cardivex-smpc-de",
  productId: "prod-cardivex",
  type: "SMPC_DE",
  title: "Cardivex 10 mg – Fachinformation (DE)",
  language: "DE",
  version: "v3.7",
  status: "Effective",
  updatedAt: "2026-02-11T10:00:00Z",
  owner: "DACH Regulatory",
  components: [
    {
      id: "smpc-de-4.1",
      code: "4.1",
      title: "Anwendungsgebiete",
      paragraphs: [
        "Cardivex wird bei Erwachsenen zur Behandlung der essentiellen Hypertonie angewendet.",
        "Cardivex wird bei Erwachsenen auch zur Behandlung der chronisch stabilen Angina pectoris angewendet.",
      ],
      sourceCcdsId: "ccds-4.1",
      reuse: "derivative",
      change: "none",
    },
  ],
};

const cardivexSmpcFr: LabellingDoc = {
  id: "doc-cardivex-smpc-fr",
  productId: "prod-cardivex",
  type: "SMPC_FR",
  title: "Cardivex 10 mg – RCP (FR)",
  language: "FR",
  version: "v3.7",
  status: "Effective",
  updatedAt: "2026-02-11T10:00:00Z",
  owner: "Affaires Réglementaires FR",
  components: [
    {
      id: "smpc-fr-4.1",
      code: "4.1",
      title: "Indications thérapeutiques",
      paragraphs: [
        "Cardivex est indiqué chez l'adulte dans le traitement de l'hypertension artérielle essentielle.",
        "Cardivex est également indiqué chez l'adulte dans le traitement de l'angor stable chronique.",
      ],
      sourceCcdsId: "ccds-4.1",
      reuse: "derivative",
      change: "none",
    },
  ],
};

/* --------------------------------------------------------------- */
/* Product B: Neuromil 25 mg – PIL with reuse tracking                */
/* --------------------------------------------------------------- */

const neuromilCcds: LabellingDoc = {
  id: "doc-neuromil-ccds",
  productId: "prod-neuromil",
  type: "CCDS",
  title: "Neuromil 25 mg – CCDS",
  language: "EN",
  version: "v2.1",
  status: "Effective",
  updatedAt: "2026-01-20T13:22:00Z",
  owner: "Global Labelling",
  components: [
    {
      id: "ccds-n-4.1",
      code: "4.1",
      title: "Therapeutic indications",
      paragraphs: [
        "Neuromil is indicated in adults for the symptomatic treatment of moderate to severe neuropathic pain of peripheral origin.",
      ],
    },
    {
      id: "ccds-n-4.3",
      code: "4.3",
      title: "Contraindications",
      paragraphs: [
        "Hypersensitivity to the active substance or to any of the excipients listed in section 6.1.",
      ],
    },
    {
      id: "ccds-n-4.8",
      code: "4.8",
      title: "Undesirable effects",
      paragraphs: [
        "The most frequently reported adverse reactions were somnolence, dizziness and dry mouth.",
      ],
    },
  ],
};

const neuromilSmpc: LabellingDoc = {
  id: "doc-neuromil-smpc-eu",
  productId: "prod-neuromil",
  type: "SMPC_EU_EN",
  title: "Neuromil 25 mg – EU SmPC (EN)",
  language: "EN",
  version: "v2.0",
  status: "Effective",
  updatedAt: "2026-01-28T09:00:00Z",
  owner: "EU Regulatory Affairs",
  components: [
    {
      id: "smpc-n-4.1",
      code: "4.1",
      title: "Therapeutic indications",
      paragraphs: [
        "Neuromil is indicated in adults for the symptomatic treatment of moderate to severe neuropathic pain of peripheral origin.",
      ],
      sourceCcdsId: "ccds-n-4.1",
      reuse: "verbatim",
      change: "none",
    },
  ],
};

const neuromilPil: LabellingDoc = {
  id: "doc-neuromil-pil",
  productId: "prod-neuromil",
  type: "PIL_EU_EN",
  title: "Neuromil 25 mg – Package Leaflet (EN)",
  language: "EN",
  version: "v2.0",
  status: "Effective",
  updatedAt: "2026-02-02T08:10:00Z",
  owner: "Labelling Operations",
  components: [
    {
      id: "pil-n-1",
      code: "1",
      title: "What Neuromil is and what it is used for",
      paragraphs: [
        "Neuromil contains the active substance neuromilin.",
        "It is used in adults to treat moderate to severe nerve pain (neuropathic pain) caused by nerve damage outside the brain and spinal cord.",
      ],
      sourceCcdsId: "ccds-n-4.1",
      reuse: "derivative",
      change: "none",
      changeNote:
        "Rewritten in patient-friendly language from SmPC §4.1 following QRD readability guidance.",
    },
    {
      id: "pil-n-2",
      code: "2",
      title: "What you need to know before you take Neuromil",
      paragraphs: [
        "Do not take Neuromil if you are allergic to neuromilin or any of the other ingredients of this medicine (listed in section 6).",
        "Talk to your doctor before taking Neuromil if you have kidney problems, a history of substance misuse, or if you are over 65 years of age.",
      ],
      sourceCcdsId: "ccds-n-4.3",
      reuse: "derivative",
      change: "none",
    },
    {
      id: "pil-n-3",
      code: "3",
      title: "How to take Neuromil",
      paragraphs: [
        "Always take this medicine exactly as your doctor has told you. Check with your doctor or pharmacist if you are not sure.",
        "The recommended starting dose is one 25 mg capsule twice a day. Your doctor may increase the dose if needed.",
      ],
      reuse: "new",
      change: "none",
      changeNote: "New PIL-only content (practical dosing guidance for patients).",
    },
    {
      id: "pil-n-4",
      code: "4",
      title: "Possible side effects",
      paragraphs: [
        "Like all medicines, this medicine can cause side effects, although not everybody gets them.",
        "The most common side effects are feeling sleepy, dizziness and a dry mouth.",
      ],
      sourceCcdsId: "ccds-n-4.8",
      reuse: "derivative",
      change: "none",
    },
    {
      id: "pil-n-5",
      code: "5",
      title: "How to store Neuromil",
      paragraphs: [
        "Keep this medicine out of the sight and reach of children.",
        "Do not use this medicine after the expiry date which is stated on the carton and blister after \"EXP\".",
        "This medicine does not require any special storage conditions.",
      ],
      reuse: "verbatim",
      change: "none",
      changeNote: "Verbatim re-use of the QRD standard storage statement.",
    },
    {
      id: "pil-n-6",
      code: "6",
      title: "Contents of the pack and other information",
      paragraphs: [
        "The active substance is neuromilin. Each capsule contains 25 mg of neuromilin.",
        "The other ingredients are: lactose monohydrate, maize starch, talc, magnesium stearate.",
      ],
      reuse: "new",
      change: "none",
    },
  ],
};

/* --------------------------------------------------------------- */
/* Catalogue                                                          */
/* --------------------------------------------------------------- */

export const PRODUCTS: Product[] = [
  {
    id: "prod-cardivex",
    name: "Cardivex",
    inn: "cardivexin",
    atc: "C09CA99",
    form: "Film-coated tablet",
    strength: "10 mg",
    marketingAuthorisationHolder: "Helix Pharma Europe B.V.",
    therapeuticArea: "Cardiovascular",
    documents: [cardivexCcds, cardivexSmpcEu, cardivexSmpcDe, cardivexSmpcFr],
  },
  {
    id: "prod-neuromil",
    name: "Neuromil",
    inn: "neuromilin",
    atc: "N03AX99",
    form: "Hard capsule",
    strength: "25 mg",
    marketingAuthorisationHolder: "Helix Pharma Europe B.V.",
    therapeuticArea: "Neurology",
    documents: [neuromilCcds, neuromilSmpc, neuromilPil],
  },
];

/* --------------------------------------------------------------- */
/* Helpers                                                            */
/* --------------------------------------------------------------- */

export function getProduct(productId: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === productId);
}

export function getDocument(docId: string): { product: Product; doc: LabellingDoc } | undefined {
  for (const p of PRODUCTS) {
    const d = p.documents.find((x) => x.id === docId);
    if (d) return { product: p, doc: d };
  }
  return undefined;
}

export function getCcdsForProduct(productId: string): LabellingDoc | undefined {
  const p = getProduct(productId);
  return p?.documents.find((d) => d.type === "CCDS");
}

export function docTypeLabel(t: DocType): string {
  switch (t) {
    case "CCDS": return "CCDS";
    case "SMPC_EU_EN": return "EU SmPC (EN)";
    case "SMPC_DE": return "SmPC (DE)";
    case "SMPC_FR": return "SmPC (FR)";
    case "PIL_EU_EN": return "Package Leaflet (EN)";
  }
}

export function statusTone(s: DocStatus): string {
  switch (s) {
    case "Effective": return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "Updated": return "bg-amber-50 text-amber-700 border border-amber-200";
    case "In Review": return "bg-sky-50 text-sky-700 border border-sky-200";
    case "Draft": return "bg-ink-100 text-ink-700 border border-ink-200";
    case "Approved": return "bg-brand-50 text-brand-700 border border-brand-200";
    case "Superseded": return "bg-ink-100 text-ink-500 border border-ink-200 line-through";
  }
}

export function reuseTone(r: ReuseKind | undefined): { label: string; cls: string } {
  switch (r) {
    case "verbatim": return { label: "Verbatim reuse", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" };
    case "derivative": return { label: "Derivative reuse", cls: "bg-sky-50 text-sky-700 border border-sky-200" };
    case "new": return { label: "Newly created", cls: "bg-brand-50 text-brand-700 border border-brand-200" };
    default: return { label: "Unlinked", cls: "bg-ink-100 text-ink-600 border border-ink-200" };
  }
}
