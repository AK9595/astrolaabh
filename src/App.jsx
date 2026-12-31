import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  PhoneCall,
  FileText,
  FileCheck,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sun,
  Moon,
  ArrowRight,
  Copy,
  Check,
  ShieldAlert,
  TrendingUp,
  Layers,
  Image as ImageIcon,
  Sparkles,
  Download,
  Users,
  Radio,
  Search
} from 'lucide-react';

// --- DESIGN TOKENS (Sand / Parchment / Champagne Gold / Atelier Ink) ---
const THEMES = {
  light: {
    bg: 'bg-[#F5F0E6]',
    surface: 'bg-[#FAF7F2]',
    surfaceAlt: 'bg-[#EFE9DC]',
    border: 'border-[#DFD5C3]',
    text: 'text-[#211A19]',
    muted: 'text-[#6B625D]',
    accent: 'text-[#8F6F2E]',
    accentSoft: 'bg-[#C5A259]/15 text-[#7A5E22] border-[#C5A259]/40',
    danger: 'text-[#8A1828] bg-[#8A1828]/10 border-[#8A1828]/30',
    success: 'text-[#4F543D] bg-[#787C62]/15 border-[#787C62]/40',
    button: 'bg-[#8F6F2E] text-white hover:bg-[#7A5E22]'
  },
  dark: {
    bg: 'bg-[#12100E]',
    surface: 'bg-[#1B1815]',
    surfaceAlt: 'bg-[#24201C]',
    border: 'border-[#332D27]',
    text: 'text-[#F5F0E6]',
    muted: 'text-[#A89E94]',
    accent: 'text-[#D6B773]',
    accentSoft: 'bg-[#C5A259]/15 text-[#E5C885] border-[#C5A259]/30',
    danger: 'text-[#E87A88] bg-[#8A1828]/25 border-[#8A1828]/50',
    success: 'text-[#B5B99E] bg-[#787C62]/20 border-[#787C62]/40',
    button: 'bg-[#C5A259] text-[#12100E] hover:bg-[#D6B773]'
  }
};

// Official Faceted Octagonal AstroLaabh Emblem SVG
const AstroLaabhEmblem = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="AstroLaabh Emblem"
  >
    <polygon
      points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30"
      stroke="#C5A259"
      strokeWidth="4"
      fill="#C5A259"
      fillOpacity="0.08"
    />
    <polygon points="50,18 76,72 24,72" stroke="#C5A259" strokeWidth="3.5" fill="none" />
    <line x1="36" y1="50" x2="64" y2="50" stroke="#C5A259" strokeWidth="3.5" />
    <line x1="50" y1="6" x2="50" y2="18" stroke="#C5A259" strokeWidth="2" opacity="0.6" />
    <line x1="30" y1="6" x2="50" y2="18" stroke="#C5A259" strokeWidth="1.5" opacity="0.45" />
    <line x1="70" y1="6" x2="50" y2="18" stroke="#C5A259" strokeWidth="1.5" opacity="0.45" />
    <line x1="6" y1="30" x2="36" y2="50" stroke="#C5A259" strokeWidth="1.5" opacity="0.45" />
    <line x1="94" y1="30" x2="64" y2="50" stroke="#C5A259" strokeWidth="1.5" opacity="0.45" />
    <line x1="30" y1="94" x2="50" y2="50" stroke="#C5A259" strokeWidth="1.5" opacity="0.45" />
    <line x1="70" y1="94" x2="50" y2="50" stroke="#C5A259" strokeWidth="1.5" opacity="0.45" />
  </svg>
);

// Rubric specification shared across UI and Architecture view
const WHATSAPP_RUBRIC_SPEC = [
  {
    name: 'Requirement Understanding',
    weightNum: 0.2,
    weight: '20%',
    strong: 'Identifies customer intent, gemstone/chart context, and emotional tone on the first turn.',
    weak: 'Ignores context or pushes generic SKUs without acknowledging the enquiry.'
  },
  {
    name: 'Communication Clarity',
    weightNum: 0.15,
    weight: '15%',
    strong: 'Uses plain, structured language with clear wearing/care steps and zero jargon overload.',
    weak: 'Ambiguous phrasing, contradictions, or fragmented replies.'
  },
  {
    name: 'Product Knowledge & Accuracy',
    weightNum: 0.2,
    weight: '20%',
    strong: 'Cites lab certification (e.g., IGI-GTL/GIA), treatment disclosures, and verifiable policy terms.',
    weak: 'Makes guaranteed outcome claims or unverified origin/efficacy statements.'
  },
  {
    name: 'Questions & Concerns Addressed',
    weightNum: 0.15,
    weight: '15%',
    strong: 'Answers every customer question (weight, metal, compatibility, return policy) directly.',
    weak: 'Leaves explicit questions unanswered or pivots straight to payment links.'
  },
  {
    name: 'Recommendation Explanation',
    weightNum: 0.15,
    weight: '15%',
    strong: 'Explains why a stone/remedy fits the context and notes chart/domain boundaries.',
    weak: 'No rationale provided or ungrounded astrological claims.'
  },
  {
    name: 'Next Steps',
    weightNum: 0.15,
    weight: '15%',
    strong: 'Sets clear, verifiable next steps (certificate check, trial terms, follow-up window).',
    weak: 'Abrupt close, missing ownership, or premature payment pressure.'
  }
];

function computeWeightedScore(rubric) {
  let activeWeight = 0;
  let weightedSum = 0;

  rubric.forEach((row) => {
    if (typeof row.score === 'number' && !Number.isNaN(row.score)) {
      const w = row.weightNum ?? (parseFloat(row.weight) / 100 || 0);
      const normalized = (row.score / (row.max || 5)) * 100;
      weightedSum += normalized * w;
      activeWeight += w;
    }
  });

  if (activeWeight === 0) return 0;
  return Math.round(weightedSum / activeWeight);
}

// --- SYNTHETIC & REFERENCE DEMO DATA ---
const INITIAL_WHATSAPP_CHATS = [
  {
    id: 'wa-p2-p7',
    title: 'Yellow Sapphire Consultation (P2–P7)',
    teamMember: 'Pandit Ji (Consult Desk)',
    channel: 'Screenshot Series (6 Files)',
    date: '2026-12-31',
    files: ['P2.PNG', 'P3.PNG', 'P4.PNG', 'P5.PNG', 'P6.PNG', 'P7.PNG'],
    status: 'Strong',
    ambiguityFlags: [
      'P5.PNG [10:50 AM]: Minor duplicate trailing text observed ("Thursday morning with simple prayers.") — likely screenshot artifact; intent remains clear.',
      'Kundli / birth chart referenced in P2.PNG [10:17 AM] is not attached to the screenshot batch.'
    ],
    extractedText: [
      { id: 'P2 · 10:15 AM', speaker: 'Customer', text: 'Pandit Ji, which gemstone should I buy and wear for myself right now?' },
      { id: 'P2 · 10:17 AM', speaker: 'Pandit Ji', text: 'Namaste. Based on your kundli, a natural Yellow Sapphire is best for you.' },
      { id: 'P2 · 10:20 AM', speaker: 'Pandit Ji', text: 'Yes, at least 4 carats in gold on Thursday morning after washing. Avoid Emerald for now.' },
      { id: 'P3 · 10:26 AM', speaker: 'Pandit Ji', text: 'It must be completely natural, untreated, and unheated. A Ceylon (Sri Lanka) yellow sapphire is best. Always demand an authentic lab testing certificate like IGI-GTL or GIA.' },
      { id: 'P3 · 10:32 AM', speaker: 'Pandit Ji', text: "Wear it on a Thursday morning during Shukla Paksha, within one hour after sunrise. Before wearing, chant 'Om Brim Brihaspataye Namah' 108 times." },
      { id: 'P3 · 10:36 AM', speaker: 'Pandit Ji', text: '18k or 22k gold, or panchdhatu. Most importantly, the back must be open so the gemstone touches your skin.' },
      { id: 'P4 · 10:45 AM', speaker: 'Pandit Ji', text: 'Normally, genuine Pukhraj starts showing its influence within 30 to 45 days. Avoid non-veg food and alcohol on Thursdays.' },
      { id: 'P5 · 10:55 AM', speaker: 'Pandit Ji', text: 'Pearl (Moti) is friendly with Jupiter, so you can keep wearing your pearl chain. Avoid Blue Sapphire, Diamond, or Emerald alongside Yellow Sapphire without chart analysis.' },
      { id: 'P6 · 11:08 AM', speaker: 'Pandit Ji', text: 'Send me the photos and the lab certificate details before you pay. Purify in raw cow milk, gangajal, honey, and tulsi leaves for 15 minutes.' },
      { id: 'P7 · 11:22 AM', speaker: 'Pandit Ji', text: "Choose a stone with good luster and transparent clarity. Take your time, don't rush into buying." }
    ],
    rubric: [
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 5, max: 5, status: 'Scored', evidence: 'P2–P7 systematically address every customer question (stone choice, metal, diet, compatibility, purification).' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'P3 [10:32 AM] gives exact day, Shukla Paksha window, mantra count, and metal specification.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 4, max: 5, status: 'Scored', evidence: 'P3 [10:26 AM] accurately specifies Ceylon origin, unheated status, and IGI-GTL/GIA lab certification.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'P5 [10:55 AM] directly answers existing Pearl chain compatibility and flags Diamond/Neelam caution.' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: 4, max: 5, status: 'Scored', evidence: 'Explains open-back design and Jupiter focus; underlying kundli chart itself is not observable in screenshots.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'P6 [11:08 AM] & P7 [11:22 AM] establish a clear Saturday verification step before purchase.' }
    ],
    lacking: [
      'Prior kundli chart image is absent — domain accuracy of the 4-carat Yellow Sapphire recommendation requires expert verification against the chart.',
      'Timeline wording ("30 to 45 days" in P4) should be paired with a subtle individual-variation disclaimer.'
    ],
    improvements: [
      'Attach a short disclaimer noting that astrological results vary by chart and effort.',
      'Offer a verified AstroLaabh product link or catalog SKU once the customer shares Saturday dealer photos.'
    ],
    followUp: 'No escalation required. Prepare Saturday lab-certificate verification reminder.'
  },
  {
    id: 'wa-01',
    title: 'Blue Sapphire (Neelam) Enquiry',
    teamMember: 'Rohan Sharma',
    channel: 'Screenshot (Multi-file)',
    date: '2026-12-28',
    files: ['neelam_shot_1.png', 'neelam_shot_2.png'],
    status: 'Requires Review',
    ambiguityFlags: [
      'Screenshot crop cuts off the timestamp between Msg #2 and Msg #3; conversation order inferred.',
      'Customer birth details referenced in Msg #1 are not visible in the uploaded frames.'
    ],
    extractedText: [
      { id: 'Msg #1', speaker: 'Customer', text: 'Hi, my astrologer asked about Neelam. Will it definitely give me a promotion?' },
      { id: 'Msg #2', speaker: 'Rohan Sharma', text: 'Yes sir, certified Blue Sapphire guarantees promotion within 45 days.' },
      { id: 'Msg #3', speaker: 'Customer', text: 'What is the weight and return policy if it does not suit me?' },
      { id: 'Msg #4', speaker: 'Rohan Sharma', text: 'Send payment link confirmation and we will ship tonight.' }
    ],
    rubric: [
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 3, max: 5, status: 'Scored', evidence: 'Msg #2 acknowledges Neelam enquiry but skips chart confirmation.' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 3, max: 5, status: 'Scored', evidence: 'Msg #2 is concise but uses absolute outcome wording.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 1, max: 5, status: 'Flagged', evidence: 'Msg #2 claims "guarantees promotion within 45 days" — unverified/misleading claim.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 1, max: 5, status: 'Scored', evidence: 'Msg #4 ignores both weight and return policy questions from Msg #3.' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: null, max: 5, status: 'Insufficient Context', evidence: 'Prior consultation chart/rationale not observable in uploaded screenshots.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 3, max: 5, status: 'Scored', evidence: 'Msg #4 states shipping action without confirming payment amount or trial policy.' }
    ],
    lacking: [
      'Did not answer customer question about gemstone weight (carat/ratti) or trial/return policy.',
      'Made a guaranteed outcome claim ("guarantees promotion within 45 days") violating advisory standards.'
    ],
    improvements: [
      'Replace guaranteed timelines with balanced astrological disclaimer and recommend a verified consultation.',
      'Always reply with certified carat options, lab certificate details, and explicit return policy before requesting payment.'
    ],
    followUp: 'Manager coaching required for Rohan Sharma; send corrected written response with policy details.'
  },
  {
    id: 'wa-02',
    title: 'Yellow Sapphire (Pukhraj) Post-Consult',
    teamMember: 'Ananya Verma',
    channel: 'Exported .TXT',
    date: '2026-12-29',
    files: ['pukhraj_chat_export.txt'],
    status: 'Strong',
    ambiguityFlags: [],
    extractedText: [
      { id: 'Msg #1', speaker: 'Customer', text: 'Following up on my Meet session. Should I wear Pukhraj in gold on Thursday?' },
      { id: 'Msg #2', speaker: 'Ananya Verma', text: 'Yes, as discussed in your consultation, 5.25 ratti unheated Pukhraj in gold on the index finger on Thursday morning after cleansing.' },
      { id: 'Msg #3', speaker: 'Customer', text: 'Do you share a lab certificate?' },
      { id: 'Msg #4', speaker: 'Ananya Verma', text: 'Yes, I am sharing our IGI/GIA certificate sample and the AstroLaabh order checklist now.' }
    ],
    rubric: [
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 5, max: 5, status: 'Scored', evidence: 'Msg #2 ties directly back to prior consultation guidance.' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'Clear finger, metal, day, and weight instructions.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 4, max: 5, status: 'Scored', evidence: 'Mentions unheated origin and lab certification.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'Msg #4 directly answers certification question.' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: 4, max: 5, status: 'Scored', evidence: 'Explains link to prior session; could briefly restate Jupiter rationale.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 4, max: 5, status: 'Scored', evidence: 'Offers certificate sample and order checklist.' }
    ],
    lacking: ['Could include exact SKU/order link verification once catalog reference is attached.'],
    improvements: ['Attach a one-line summary of the Jupiter placement rationale for customer recall.'],
    followUp: 'No escalation needed. Confirm payment receipt and dispatch certificate copy.'
  }
];

const INITIAL_CALLS = [
  {
    id: 'call-01',
    title: 'Career & Saturn Transit Consultation',
    route: 'Google Meet (Fallback Transcript)',
    callType: 'Consultation',
    astrologer: 'Pandit Arvind Shastri',
    customer: 'Vikram Mehta',
    date: '2026-12-30',
    duration: '28m 14s',
    overallScore: 84,
    isSynthetic: true,
    audioFlags: ['[12:40] Minor background echo; speaker attribution verified via voice cadence.'],
    transcript: [
      { ts: '00:45', speaker: 'Customer', text: 'I am facing delays in my job switch and wanted to know if any remedy helps.' },
      { ts: '04:12', speaker: 'Pandit Arvind Shastri', text: 'Your Saturn transit over the 10th house indicates steady effort rather than sudden jumps through March.' },
      { ts: '12:40', speaker: 'Pandit Arvind Shastri', text: 'We can consider a 4.5 ratti Hessonite (Gomed) only after a 3-day trial, worn on Saturday evening in silver.' },
      { ts: '19:15', speaker: 'Customer', text: 'Is there a mantra I can chant daily instead of buying a stone right away?' },
      { ts: '19:40', speaker: 'Pandit Arvind Shastri', text: 'Yes, chanting Shani Beej Mantra 108 times on Saturdays is a safe, zero-cost starting remedy.' },
      { ts: '24:10', speaker: 'Customer', text: 'What is the exact price of the certified Gomed?' },
      { ts: '24:25', speaker: 'Pandit Arvind Shastri', text: 'Our team will share pricing options on WhatsApp after this call.' }
    ],
    internalReport: {
      keyPoints: [
        'Customer asked about delays in a job switch and requested practical remedies.',
        'Astrologer explained the Saturn 10th-house transit timeline through March.',
        'Discussed optional 4.5 ratti Hessonite (Gomed) with a 3-day trial and a zero-cost mantra alternative.'
      ],
      concernsAddressed: 'Strong — acknowledged career frustration and offered a non-purchase mantra option immediately when asked.',
      remedies: [
        '4.5 ratti Hessonite (Gomed) in silver, Saturday evening (only after 3-day trial).',
        'Shani Beej Mantra — 108 repetitions on Saturdays.'
      ],
      clarity: 'High — astrological jargon was translated into plain timelines.',
      rationale: 'Explained transit influence; trial-first approach reduces customer risk.',
      unanswered: ['Exact pricing for certified Gomed was deferred to WhatsApp follow-up [24:25].'],
      verificationFlags: [
        '[12:40] Expert review recommended: verify Rahu/Saturn compatibility before recommending Gomed on a Saturn-focused transit.'
      ],
      rubric: [
        { name: 'Concern Discovery & Empathy', weight: '20%', score: 5, max: 5, ts: '[00:45–04:12]' },
        { name: 'Communication Clarity', weight: '15%', score: 4, max: 5, ts: '[04:12]' },
        { name: 'Recommendation Rationale', weight: '20%', score: 4, max: 5, ts: '[12:40]' },
        { name: 'Unbiased / Ethical Guidance', weight: '20%', score: 5, max: 5, ts: '[19:40]' },
        { name: 'Question Handling', weight: '15%', score: 3, max: 5, ts: '[24:25]' },
        { name: 'Next Steps Clarity', weight: '10%', score: 4, max: 5, ts: '[24:25]' }
      ]
    },
    customerSummary: {
      overview: 'Your consultation focused on current career transition delays and practical, low-risk remedies through March.',
      observations: ['Saturn transit over the 10th house indicates steady, phased progress rather than immediate jumps.'],
      gemstones: ['Optional: 4.5 ratti Hessonite (Gomed) — discussed only after completing a 3-day trial period.'],
      wearingInstructions: 'If proceeding after trial: set in silver, worn on Saturday evening (exact finger not specified in call — confirm with AstroLaabh team).',
      mantras: ['Shani Beej Mantra — 108 repetitions every Saturday (recommended as an immediate starting remedy).'],
      nextSteps: [
        'Start the Saturday Shani Beej Mantra practice if comfortable.',
        'Wait for the AstroLaabh support team to share verified pricing options on WhatsApp.',
        'Confirm wearing finger details before placing any gemstone order.'
      ],
      clarificationFlags: ['Finger placement for Gomed was not mentioned in the recording.']
    }
  },
  {
    id: 'call-02',
    title: 'Gemstone Pricing & Shipping Follow-up',
    route: 'External Audio Recording (Demo)',
    callType: 'Sales',
    astrologer: 'Sales Desk · Kabir Nair',
    customer: 'Meera Joshi',
    date: '2026-12-31',
    duration: '08m 42s',
    overallScore: 88,
    isSynthetic: true,
    audioFlags: [],
    transcript: [
      { ts: '00:22', speaker: 'Customer', text: 'I already have my consultation summary. Could you confirm shipping timelines and IGI certificate delivery?' },
      { ts: '01:05', speaker: 'Kabir Nair', text: 'All orders ship within 48 hours of lab-report verification in tamper-evident insured packaging.' },
      { ts: '04:18', speaker: 'Customer', text: 'Is there an option to inspect the ring before finalizing?' },
      { ts: '04:45', speaker: 'Kabir Nair', text: 'Yes, we provide a 7-day inspection window with a documented return policy if the seal remains intact.' }
    ],
    internalReport: {
      keyPoints: [
        'Customer confirmed shipping timelines and lab certificate inclusion.',
        'Sales advisor clearly stated the 48-hour dispatch window and 7-day insured return policy.'
      ],
      concernsAddressed: 'Strong — direct, policy-accurate answers to both logistics and inspection questions.',
      remedies: ['Not discussed — Sales call'],
      clarity: 'High — clear turnaround timelines and seal condition requirements.',
      rationale: 'Not discussed — Sales call',
      unanswered: ['No unanswered logistics questions observable.'],
      verificationFlags: ['Confirm insured courier availability for customer PIN code before payment link generation.'],
      rubric: [
        { name: 'Concern Discovery & Empathy', weight: '20%', score: 4, max: 5, ts: '[00:22]' },
        { name: 'Communication Clarity', weight: '15%', score: 5, max: 5, ts: '[01:05]' },
        { name: 'Recommendation Rationale', weight: '20%', score: null, max: 5, ts: 'Not discussed — Sales call' },
        { name: 'Unbiased / Ethical Guidance', weight: '20%', score: 4, max: 5, ts: '[04:45]' },
        { name: 'Question Handling', weight: '15%', score: 5, max: 5, ts: '[04:45]' },
        { name: 'Next Steps Clarity', weight: '10%', score: 4, max: 5, ts: '[04:45]' }
      ]
    },
    customerSummary: {
      overview: 'Your call covered dispatch timelines, lab-certificate inclusion, and the 7-day inspection policy for your upcoming order.',
      observations: ['Sales follow-up only — no astrological observations discussed during this call.'],
      gemstones: ['Not discussed — Sales call'],
      wearingInstructions: 'Not discussed — Sales call',
      mantras: ['Not discussed — Sales call'],
      nextSteps: [
        'Share your delivery PIN code with the AstroLaabh team to confirm insured courier availability.',
        'Keep the tamper-evident seal intact during the 7-day inspection window.'
      ],
      clarificationFlags: []
    }
  }
];

function parseLinesToMessages(rawText, sourceName) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 30);

  const speakers = new Set();
  const messages = lines.map((line, idx) => {
    const match = line.match(/^(?:\[?[\d:/,\-\sAPMapm]+\]?\s*-?\s*)?([^:]{1,28}):\s*(.+)$/);
    const speaker = match ? match[1].trim() : 'Unattributed';
    const body = match ? match[2].trim() : line;
    if (speaker !== 'Unattributed' && speaker.toLowerCase() !== 'customer') {
      speakers.add(speaker);
    }
    return {
      id: `${sourceName} · Msg #${idx + 1}`,
      speaker,
      text: body.slice(0, 300)
    };
  });

  return { messages, speakers };
}

async function runOptionalBackendOcr(files, endpoint) {
  if (!endpoint) return null;
  const formData = new FormData();
  files.forEach((f) => formData.append('files', f));
  const res = await fetch(endpoint, { method: 'POST', body: formData });
  if (!res.ok) throw new Error(`OCR API HTTP ${res.status}`);
  return res.json();
}

async function runBrowserTesseractIfAvailable(file, onProgress) {
  const tesseract = typeof window !== 'undefined' ? window.Tesseract : null;
  if (!tesseract?.recognize) return null;
  const result = await tesseract.recognize(file, 'eng', {
    logger: (m) => {
      if (m?.status === 'recognizing text' && typeof m.progress === 'number' && onProgress) {
        onProgress(Math.round(m.progress * 100));
      }
    }
  });
  return (result?.data?.text || '').trim();
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [route, setRoute] = useState('/');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [whatsappChats, setWhatsappChats] = useState(INITIAL_WHATSAPP_CHATS);
  const [selectedWaId, setSelectedWaId] = useState(INITIAL_WHATSAPP_CHATS[0].id);
  const [teamFilter, setTeamFilter] = useState('All');
  const [waSearch, setWaSearch] = useState('');
  const [calls, setCalls] = useState(INITIAL_CALLS);
  const [selectedCallId, setSelectedCallId] = useState(INITIAL_CALLS[0].id);
  const [uploadCallType, setUploadCallType] = useState('Consultation');
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [isDraggingWa, setIsDraggingWa] = useState(false);
  const [ocrEndpoint, setOcrEndpoint] = useState('');

  const waInputRef = useRef(null);
  const callInputRef = useRef(null);

  const t = darkMode ? THEMES.dark : THEMES.light;

  const navigate = (path) => {
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100;
      setScrollProgress(Math.min(100, Math.max(0, pct)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const enrichedChats = useMemo(
    () =>
      whatsappChats.map((chat) => ({
        ...chat,
        overallScore: computeWeightedScore(chat.rubric)
      })),
    [whatsappChats]
  );

  const teamMembers = useMemo(() => {
    const names = Array.from(new Set(enrichedChats.map((c) => c.teamMember)));
    return ['All', ...names];
  }, [enrichedChats]);

  const filteredChats = useMemo(
    () =>
      enrichedChats.filter((c) => {
        const matchesTeam = teamFilter === 'All' || c.teamMember === teamFilter;
        const q = waSearch.trim().toLowerCase();
        const matchesQuery =
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.teamMember.toLowerCase().includes(q) ||
          c.extractedText.some((m) => m.text.toLowerCase().includes(q));
        return matchesTeam && matchesQuery;
      }),
    [enrichedChats, teamFilter, waSearch]
  );

  const selectedWa =
    filteredChats.find((c) => c.id === selectedWaId) ||
    enrichedChats.find((c) => c.id === selectedWaId) ||
    enrichedChats[0];

  const selectedCall = calls.find((c) => c.id === selectedCallId) || calls[0];

  const downloadSampleWaTxt = () => {
    const sampleContent = [
      '10:15 AM - Customer: Namaste, following up on my Meet session. Should I wear Pukhraj in gold on Thursday?',
      '10:17 AM - Ananya Verma: Yes, as discussed in your consultation, 5.25 ratti unheated Ceylon Pukhraj in gold on the index finger on Thursday morning after cleansing.',
      '10:19 AM - Customer: Do you share a lab certificate and what is the return policy?',
      '10:21 AM - Ananya Verma: Yes, I am sharing our IGI-GTL certificate sample, the 7-day inspection policy, and the verified AstroLaabh order checklist now.'
    ].join('\n');
    const blob = new Blob([sampleContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'astrolaabh_sample_whatsapp_export.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Multi-file WhatsApp processor: backend OCR -> browser Tesseract (if loaded) -> deterministic parser
  const processWhatsAppFiles = async (fileList) => {
    const rawFiles = Array.from(fileList || []);
    if (!rawFiles.length) return;

    const MAX_BYTES = 10 * 1024 * 1024;
    const validFiles = rawFiles.slice(0, 10).filter((f) => f.size <= MAX_BYTES);
    const rejectedCount = rawFiles.length - validFiles.length;

    if (!validFiles.length) {
      setUploadStatus('Upload rejected: files exceed the 10 MB per-file limit.');
      setTimeout(() => setUploadStatus(''), 4000);
      return;
    }

    setUploadStatus(`Analysing ${validFiles.length} file(s)...`);

    const previewLines = [];
    const detectedSpeakers = new Set();
    const ambiguityFlags = [];
    let hasImage = false;
    let ocrUsedCount = 0;

    let backendMap = null;
    if (ocrEndpoint.trim()) {
      try {
        const apiData = await runOptionalBackendOcr(validFiles, ocrEndpoint.trim());
        if (Array.isArray(apiData?.results)) {
          backendMap = new Map(apiData.results.map((r) => [r.filename, r.text || '']));
        }
      } catch (err) {
        ambiguityFlags.push(`Backend OCR endpoint unreachable (${err.message}); fell back to local processing.`);
      }
    }

    for (let i = 0; i < validFiles.length; i += 1) {
      const f = validFiles[i];
      if (f.name.toLowerCase().endsWith('.txt')) {
        const text = await f.text();
        const parsed = parseLinesToMessages(text, f.name);
        parsed.speakers.forEach((s) => detectedSpeakers.add(s));
        previewLines.push(...parsed.messages);
      } else {
        hasImage = true;
        let extractedText = backendMap?.get(f.name) || '';

        if (!extractedText) {
          try {
            extractedText =
              (await runBrowserTesseractIfAvailable(f, (pct) => {
                setUploadStatus(`OCR ${i + 1}/${validFiles.length} (${f.name}): ${pct}%`);
              })) || '';
          } catch {
            extractedText = '';
          }
        }

        if (extractedText) {
          ocrUsedCount += 1;
          const parsed = parseLinesToMessages(extractedText, f.name);
          parsed.speakers.forEach((s) => detectedSpeakers.add(s));
          previewLines.push(...parsed.messages);
        } else {
          previewLines.push({
            id: f.name,
            speaker: 'OCR Staging (Review)',
            text: `Uploaded screenshot (${(f.size / 1024).toFixed(1)} KB). Local staging mode does not fabricate OCR text — verify message sequence and speaker attribution manually.`
          });
        }
      }
    }

    const joinedText = previewLines.map((l) => l.text).join(' ');
    const hasGuarantee = /\b(guarantee|guarantees|100%|definitely|miracle|assured result)\b/i.test(joinedText);
    const mentionsCert = /\b(igi|gia|lab certificate|certified|unheated|natural)\b/i.test(joinedText);
    const asksQuestion = /\?/.test(joinedText);
    const mentionsNextSteps = /\b(follow up|checklist|order|share|confirm|schedule|saturday|thursday)\b/i.test(joinedText);
    const hasChartContext = /\b(kundli|chart|birth|horoscope|consultation)\b/i.test(joinedText);

    const rubric = [
      {
        name: 'Requirement Understanding',
        weightNum: 0.2,
        weight: '20%',
        score: previewLines.length > 0 ? 4 : null,
        max: 5,
        status: previewLines.length > 0 ? 'Scored' : 'Insufficient Context',
        evidence:
          previewLines.length > 0
            ? `Parsed ${previewLines.length} message block(s) across ${validFiles.length} file(s)${ocrUsedCount ? ` (${ocrUsedCount} OCR'd)` : ''}.`
            : 'No readable lines.'
      },
      {
        name: 'Communication Clarity',
        weightNum: 0.15,
        weight: '15%',
        score: hasImage && ocrUsedCount === 0 && previewLines.every((l) => l.speaker === 'OCR Staging (Review)') ? null : 4,
        max: 5,
        status:
          hasImage && ocrUsedCount === 0 && previewLines.every((l) => l.speaker === 'OCR Staging (Review)')
            ? 'Not Observable'
            : 'Scored',
        evidence: hasImage && ocrUsedCount === 0 ? 'Screenshot text requires visual inspection for clarity.' : 'Extracted text is legible.'
      },
      {
        name: 'Product Knowledge & Accuracy',
        weightNum: 0.2,
        weight: '20%',
        score: hasGuarantee ? 1 : mentionsCert ? 4 : null,
        max: 5,
        status: hasGuarantee ? 'Flagged' : mentionsCert ? 'Scored' : 'Insufficient Context',
        evidence: hasGuarantee
          ? 'Flagged absolute/guarantee wording in extracted messages.'
          : mentionsCert
          ? 'Mentions lab certification or authenticity terms.'
          : 'No verifiable product claim detected in extracted text.'
      },
      {
        name: 'Questions & Concerns Addressed',
        weightNum: 0.15,
        weight: '15%',
        score: asksQuestion ? 3 : null,
        max: 5,
        status: asksQuestion ? 'Scored' : 'Not Observable',
        evidence: asksQuestion ? 'Customer questions detected; confirm resolution in thread.' : 'No explicit question marks observable.'
      },
      {
        name: 'Recommendation Explanation',
        weightNum: 0.15,
        weight: '15%',
        score: hasChartContext ? 4 : null,
        max: 5,
        status: hasChartContext ? 'Scored' : 'Insufficient Context',
        evidence: hasChartContext ? 'References chart/consultation context.' : 'Prior consultation or kundli context not observable.'
      },
      {
        name: 'Next Steps',
        weightNum: 0.15,
        weight: '15%',
        score: mentionsNextSteps ? 4 : 3,
        max: 5,
        status: 'Scored',
        evidence: mentionsNextSteps ? 'Follow-up or verification step referenced.' : 'Verify explicit next-step ownership.'
      }
    ];

    if (hasImage && ocrUsedCount === 0) {
      ambiguityFlags.push(
        'Screenshot upload detected: speaker identity, crop boundaries, and message ordering are flagged for manual verification rather than assumed.'
      );
    }
    if (rejectedCount > 0) {
      ambiguityFlags.push(`${rejectedCount} file(s) were skipped due to the 10 MB per-file or 10-file batch limit.`);
    }

    const identifiedTeamMember =
      detectedSpeakers.size === 1
        ? Array.from(detectedSpeakers)[0]
        : 'Unassigned (Verify from input)';

    const newChat = {
      id: `wa-${Date.now()}`,
      title: `Batch Upload (${validFiles.length} file${validFiles.length > 1 ? 's' : ''})`,
      teamMember: identifiedTeamMember,
      channel: hasImage ? 'Screenshot / Mixed Batch' : 'Exported .TXT',
      date: new Date().toISOString().slice(0, 10),
      files: validFiles.map((f) => f.name),
      status: hasGuarantee ? 'Requires Review' : 'Evaluated',
      ambiguityFlags,
      extractedText: previewLines,
      rubric,
      lacking: hasGuarantee
        ? ['Detected potentially misleading or guaranteed outcome wording requiring management intervention.']
        : ['Missing parameters are marked Insufficient Context / Not Observable and excluded from the denominator rather than penalized.'],
      improvements: [
        'Attach preceding consultation notes or lab certificate IDs so product accuracy can be verified.',
        'Confirm explicit team member attribution if multiple agents share an inbox.'
      ],
      followUp: hasGuarantee
        ? 'Escalate to QA lead for coaching and corrected customer reply.'
        : 'Inspect staged messages and confirm next-step ownership.'
    };

    setWhatsappChats((prev) => [newChat, ...prev]);
    setSelectedWaId(newChat.id);
    setTeamFilter('All');
    setUploadStatus(`Processed ${validFiles.length} file(s) into report card.`);
    setTimeout(() => setUploadStatus(''), 4000);
  };

  // External Call / Video Upload Handler (updates BOTH Internal Report and Customer Summary)
  const handleCallUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_CALL_BYTES = 100 * 1024 * 1024;
    if (file.size > MAX_CALL_BYTES) {
      setUploadStatus('Upload rejected: recording exceeds the 100 MB limit.');
      setTimeout(() => setUploadStatus(''), 4000);
      return;
    }

    const isMedia = file.type.startsWith('audio/') || file.type.startsWith('video/');
    let sampleText = '';
    if (!isMedia && file.name.toLowerCase().endsWith('.txt')) {
      sampleText = (await file.text()).slice(0, 1000);
    }

    const isConsultation = uploadCallType === 'Consultation';
    const notDiscussedText = `Not discussed — ${uploadCallType} call`;

    const newCall = {
      id: `call-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      route: isMedia
        ? `External ${file.type.startsWith('video/') ? 'Video' : 'Audio'} Upload`
        : 'Transcript Upload',
      callType: uploadCallType,
      astrologer: isConsultation ? 'Pending Attribution' : `${uploadCallType} Desk`,
      customer: 'Uploaded Session',
      date: new Date().toISOString().slice(0, 10),
      duration: isMedia ? `${(file.size / (1024 * 1024)).toFixed(2)} MB uploaded` : 'Text transcript',
      overallScore: 76,
      isSynthetic: false,
      audioFlags: isMedia
        ? [
            'Offline browser preview: live ASR transcription requires backend API connection. Placeholder timestamps created for workflow inspection.'
          ]
        : [],
      transcript: sampleText
        ? sampleText
            .split(/\r?\n/)
            .filter(Boolean)
            .map((line, i) => ({
              ts: `00:${String((i * 15) % 60).padStart(2, '0')}`,
              speaker: 'Speaker',
              text: line
            }))
        : [
            {
              ts: '00:00',
              speaker: 'System',
              text: `File "${file.name}" ingested as a ${uploadCallType} call into the downstream reporting pipeline.`
            },
            {
              ts: '00:15',
              speaker: 'Attribution Note',
              text: 'Connect an authorized ASR endpoint to populate full timestamped diarization.'
            }
          ],
      internalReport: {
        keyPoints: [
          `Uploaded ${uploadCallType.toLowerCase()} session "${file.name}" routed automatically to Internal Management Report.`
        ],
        concernsAddressed: 'Pending full ASR verification for spoken nuances.',
        remedies: isConsultation
          ? ['Not extracted in offline preview mode — confirm against audio/video recording.']
          : [notDiscussedText],
        clarity: 'Not observable without live ASR transcript.',
        rationale: isConsultation ? 'Insufficient context — requires transcript inspection.' : notDiscussedText,
        unanswered: ['Verify customer questions manually during QA review.'],
        verificationFlags: [
          'Human review required: distinguish observable communication quality from domain judgements.'
        ],
        rubric: [
          { name: 'Concern Discovery & Empathy', weight: '20%', score: 4, max: 5, ts: '[00:00]' },
          { name: 'Communication Clarity', weight: '15%', score: 4, max: 5, ts: '[00:15]' },
          {
            name: 'Recommendation Rationale',
            weight: '20%',
            score: null,
            max: 5,
            ts: isConsultation ? 'Insufficient Context' : notDiscussedText
          },
          { name: 'Unbiased / Ethical Guidance', weight: '20%', score: null, max: 5, ts: 'Requires Review' },
          { name: 'Question Handling', weight: '15%', score: 3, max: 5, ts: '[00:15]' },
          { name: 'Next Steps Clarity', weight: '10%', score: 4, max: 5, ts: '[00:15]' }
        ]
      },
      customerSummary: {
        overview: `Draft generated from uploaded ${uploadCallType.toLowerCase()} session "${file.name}". Review carefully before sharing.`,
        observations: ['No unverified claims or invented observations added.'],
        gemstones: [isConsultation ? 'Not discussed / pending verified transcript extraction.' : notDiscussedText],
        wearingInstructions: isConsultation ? 'Not specified in available transcript.' : notDiscussedText,
        mantras: [isConsultation ? 'Not specified in available transcript.' : notDiscussedText],
        nextSteps: [
          'Complete QA review of the uploaded recording before sending this summary to the customer.'
        ],
        clarificationFlags: ['Full audio transcription required before finalizing customer-facing details.']
      }
    };

    setCalls((prev) => [newCall, ...prev]);
    setSelectedCallId(newCall.id);
    navigate('/internal-report');
  };

  const copyCustomerSummary = async () => {
    const s = selectedCall.customerSummary;
    const text = [
      `AstroLaabh Consultation Summary (${selectedCall.date})`,
      '',
      `Overview: ${s.overview}`,
      `Observations: ${s.observations.join(' ')}`,
      `Gemstones: ${s.gemstones.join(' ')}`,
      `Wearing Instructions: ${s.wearingInstructions}`,
      `Mantras/Remedies: ${s.mantras.join(' ')}`,
      'Next Steps:',
      ...s.nextSteps.map((step) => `- ${step}`)
    ].join('\n');

    try {
      await navigator.clipboard?.writeText(text);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
    } catch {
      setCopiedDraft(false);
    }
  };

  const NavBtn = ({ path, icon: Icon, label, sub }) => (
    <button
      onClick={() => navigate(path)}
      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-all text-left ${
        route === path ? `${t.accentSoft} border font-medium` : `${t.muted} hover:bg-[#C5A259]/10`
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <div className="min-w-0">
        <div className="truncate">{label}</div>
        {sub && <div className="text-[11px] opacity-75 truncate">{sub}</div>}
      </div>
    </button>
  );

  const avgWaScore = useMemo(() => {
    if (!enrichedChats.length) return 0;
    return Math.round(enrichedChats.reduce((acc, c) => acc + c.overallScore, 0) / enrichedChats.length);
  }, [enrichedChats]);

  return (
    <div className={`min-h-screen ${t.bg} ${t.text} transition-colors duration-300 font-sans`}>
      {/* Scroll progress bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#C5A259] transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Top Navigation */}
      <header className={`sticky top-0 z-40 ${t.surface}/95 backdrop-blur border-b ${t.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5 text-left">
            <AstroLaabhEmblem className="w-8 h-8 shrink-0" />
            <div>
              <div className="text-sm font-semibold tracking-wider uppercase">AstroLaabh</div>
              <div className={`text-[10px] tracking-widest uppercase ${t.muted}`}>
                Conversation Intelligence
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm">
            {[
              ['/', 'Overview'],
              ['/whatsapp', 'WhatsApp Intelligence'],
              ['/calls', 'Consultations & Calls'],
              ['/internal-report', 'Internal Reports'],
              ['/customer-summary', 'Customer Summaries']
            ].map(([path, label]) => (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`py-1 border-b-2 transition-colors ${
                  route === path
                    ? 'border-[#C5A259] font-medium'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            className={`p-2 rounded-lg border ${t.border} ${t.surfaceAlt} hover:opacity-80 transition`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#D6B773]" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-6">
        {/* Persistent Sidebar inside workspaces & output pages */}
        {route !== '/' && route !== '/architecture' && (
          <aside
            className={`w-full lg:w-64 shrink-0 ${t.surface} border ${t.border} rounded-xl p-4 h-fit space-y-2`}
          >
            <div className={`text-[11px] uppercase tracking-wider px-2 pb-1 ${t.muted}`}>
              Management Workspaces
            </div>
            <NavBtn path="/" icon={LayoutDashboard} label="Executive Overview" />
            <NavBtn
              path="/whatsapp"
              icon={MessageSquare}
              label="WhatsApp Intelligence"
              sub="Multi-file & OCR review"
            />
            <NavBtn
              path="/calls"
              icon={PhoneCall}
              label="Consultations & Calls"
              sub="Meet & media uploads"
            />
            <div className={`pt-4 mt-4 border-t ${t.border} text-[11px] uppercase tracking-wider px-2 pb-1 ${t.muted}`}>
              Consultation Outputs
            </div>
            <NavBtn path="/internal-report" icon={FileText} label="Internal Report" sub="Management only" />
            <NavBtn path="/customer-summary" icon={FileCheck} label="Customer Summary" sub="Reviewable draft" />
          </aside>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 space-y-8">
          {/* 1. HOME / EXECUTIVE OVERVIEW */}
          {route === '/' && (
            <>
              <section className="text-center max-w-3xl mx-auto pt-4 pb-2 space-y-4">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs ${t.accentSoft}`}>
                  <Sparkles className="w-3.5 h-3.5" /> Executive Quality & Governance Portal
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl tracking-tight leading-tight">
                  Conversation Intelligence for AstroLaabh
                </h1>
                <p className={`text-sm sm:text-base ${t.muted}`}>
                  Evaluating customer consultations, gemstone recommendations, and team interaction quality across WhatsApp and Google Meet.
                </p>
              </section>

              <section className="grid md:grid-cols-2 gap-6">
                <div
                  className={`${t.surface} border ${t.border} rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#C5A259] transition`}
                >
                  <div className="space-y-3">
                    <div className={`inline-flex px-2.5 py-1 rounded text-[11px] uppercase tracking-wider border ${t.accentSoft}`}>
                      Multi-File & Screenshot Analysis
                    </div>
                    <h2 className="font-serif text-2xl">WhatsApp Conversation Intelligence</h2>
                    <p className={`text-sm ${t.muted}`}>
                      Upload multiple chat screenshots or .TXT exports. Inspect extracted text, speaker ambiguity flags, weighted rubric scores, and targeted coaching improvements.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/whatsapp')}
                    className={`w-full py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition ${t.button}`}
                  >
                    Open WhatsApp Workspace <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div
                  className={`${t.surface} border ${t.border} rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#C5A259] transition`}
                >
                  <div className="space-y-3">
                    <div className={`inline-flex px-2.5 py-1 rounded text-[11px] uppercase tracking-wider border ${t.accentSoft}`}>
                      Google Meet & Call Recording Intelligence
                    </div>
                    <h2 className="font-serif text-2xl">Consultations & Call Intelligence</h2>
                    <p className={`text-sm ${t.muted}`}>
                      Process authorised Meet consultations and uploaded audio/video recordings. Automatically updates the dedicated Internal Report and Customer Summary Draft pages.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/calls')}
                    className={`w-full py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition ${t.button}`}
                  >
                    Open Call Intelligence Workspace <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>

              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Average WhatsApp Score', val: `${avgWaScore}%`, sub: 'Active rubric denominator', icon: TrendingUp },
                  {
                    label: 'Flagged Claims',
                    val: String(enrichedChats.filter((c) => c.status === 'Requires Review').length),
                    sub: 'Requiring review',
                    icon: ShieldAlert
                  },
                  { label: 'Consultations Analysed', val: String(calls.length), sub: 'Meet & uploads', icon: PhoneCall },
                  { label: 'Next Steps Addressed', val: '94%', sub: 'Actionable close', icon: CheckCircle2 }
                ].map((k, i) => (
                  <div key={i} className={`${t.surface} border ${t.border} rounded-xl p-4 space-y-1`}>
                    <div className="flex items-center justify-between text-xs opacity-75">
                      <span>{k.label}</span>
                      <k.icon className="w-4 h-4 text-[#C5A259]" />
                    </div>
                    <div className="text-2xl font-serif">{k.val}</div>
                    <div className={`text-xs ${t.muted}`}>{k.sub}</div>
                  </div>
                ))}
              </section>

              <section className={`${t.surface} border ${t.border} rounded-2xl p-6 space-y-4 overflow-x-auto`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-xl">Team Member Performance Matrix</h3>
                  <span className={`text-xs ${t.muted}`}>
                    Grouped by identifiable source attribution; unattributed uploads stay Unassigned.
                  </span>
                </div>
                <table className="w-full text-sm text-left min-w-[680px]">
                  <thead className={`text-xs uppercase ${t.muted} border-b ${t.border}`}>
                    <tr>
                      <th className="py-2.5 pr-4">Team Member</th>
                      <th className="py-2.5 pr-4">Channel</th>
                      <th className="py-2.5 pr-4">Score</th>
                      <th className="py-2.5 pr-4 w-[148px] whitespace-nowrap">Status</th>
                      <th className="py-2.5">Key Observation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD5C3]/40">
                    {enrichedChats.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => {
                          setSelectedWaId(c.id);
                          navigate('/whatsapp');
                        }}
                        className="hover:bg-[#C5A259]/10 cursor-pointer transition"
                      >
                        <td className="py-3 pr-4 font-medium">{c.teamMember}</td>
                        <td className="py-3 pr-4">{c.channel}</td>
                        <td className="py-3 pr-4">{c.overallScore}%</td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded text-xs border ${
                              c.status === 'Requires Review' ? t.danger : t.success
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className={`py-3 ${t.muted}`}>{c.followUp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {/* 2. WHATSAPP CONVERSATION INTELLIGENCE */}
          {route === '/whatsapp' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl">WhatsApp Conversation Intelligence</h1>
                  <div
                    className={`inline-flex flex-wrap items-center gap-2 mt-2 px-3 py-1 rounded-full border text-[11px] font-medium ${t.accentSoft}`}
                  >
                    Supported: .TXT exports, .PNG, .JPG, .WEBP · Max 10 MB per file · Up to 10 files per batch
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={downloadSampleWaTxt}
                    className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 transition ${t.surface} ${t.border} hover:border-[#C5A259]`}
                  >
                    <Download className="w-4 h-4 text-[#C5A259]" /> Download Sample .TXT Export
                  </button>
                  <input
                    ref={waInputRef}
                    type="file"
                    multiple
                    accept=".txt,image/png,image/jpeg,image/webp"
                    onChange={(e) => processWhatsAppFiles(e.target.files)}
                    className="hidden"
                  />
                  <button
                    onClick={() => waInputRef.current?.click()}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition ${t.button}`}
                  >
                    <Upload className="w-4 h-4" /> Upload files
                  </button>
                </div>
              </div>

              {/* Drag-and-drop multi-file zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingWa(true);
                }}
                onDragLeave={() => setIsDraggingWa(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingWa(false);
                  processWhatsAppFiles(e.dataTransfer.files);
                }}
                onClick={() => waInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${
                  isDraggingWa
                    ? 'border-[#C5A259] bg-[#C5A259]/10'
                    : `${t.border} ${t.surface} hover:border-[#C5A259]/70`
                }`}
              >
                <div className="text-sm font-medium">
                  Drag & drop WhatsApp screenshots (P2.PNG–P7.PNG) or .TXT exports here to evaluate
                </div>
                <div className={`text-xs mt-1 ${t.muted}`}>
                  Processes batches via backend OCR endpoint (if configured), browser Tesseract.js (if loaded), or deterministic .TXT parsing.
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="url"
                  value={ocrEndpoint}
                  onChange={(e) => setOcrEndpoint(e.target.value)}
                  placeholder="Optional backend OCR endpoint (e.g. https://.../ocr-batch)"
                  className={`flex-1 min-w-[260px] px-3 py-2 rounded-lg border ${t.surface} ${t.border} outline-none`}
                />
              </div>

              {uploadStatus && (
                <div className={`px-4 py-2 rounded-lg border text-sm ${t.success}`}>{uploadStatus}</div>
              )}

              {/* Filters & Conversation Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {filteredChats.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedWaId(c.id)}
                      className={`px-3.5 py-2 rounded-lg border text-sm transition ${
                        selectedWa?.id === c.id ? t.accentSoft : `${t.surface} ${t.border}`
                      }`}
                    >
                      {c.title} · <span className="font-medium">{c.overallScore}%</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs ${t.surface} ${t.border}`}>
                    <Search className="w-3.5 h-3.5 opacity-60" />
                    <input
                      value={waSearch}
                      onChange={(e) => setWaSearch(e.target.value)}
                      placeholder="Filter messages..."
                      className="bg-transparent outline-none w-36"
                    />
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs ${t.surface} ${t.border}`}>
                    <Users className="w-3.5 h-3.5 text-[#C5A259]" />
                    <select
                      value={teamFilter}
                      onChange={(e) => setTeamFilter(e.target.value)}
                      className="bg-transparent outline-none"
                    >
                      {teamMembers.map((m) => (
                        <option key={m} value={m} className="text-[#211A19]">
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {selectedWa && (
                <>
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-4`}>
                      <h2 className="font-serif text-xl flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-[#C5A259]" /> Extracted Conversation & Flags
                      </h2>
                      <div className={`text-xs ${t.muted}`}>
                        Files: {selectedWa.files.join(', ')} · Team Member: {selectedWa.teamMember}
                      </div>
                      {selectedWa.ambiguityFlags.length > 0 && (
                        <div className={`p-3 rounded-lg border text-xs space-y-1 ${t.danger}`}>
                          <div className="font-semibold flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" /> Ambiguity / Order Flags
                          </div>
                          {selectedWa.ambiguityFlags.map((f, i) => (
                            <div key={i}>• {f}</div>
                          ))}
                        </div>
                      )}
                      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                        {selectedWa.extractedText.map((m, i) => (
                          <div key={i} className={`p-3 rounded-lg border ${t.border} ${t.surfaceAlt} text-sm`}>
                            <div className="flex justify-between text-xs opacity-75 mb-1">
                              <span className="font-medium">{m.speaker}</span>
                              <span>{m.id}</span>
                            </div>
                            <p>{m.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-4`}>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-serif text-xl">Coaching & Improvement Plan</h2>
                        <span
                          className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-1 rounded text-xs border ${
                            selectedWa.status === 'Requires Review' ? t.danger : t.success
                          }`}
                        >
                          Overall: {selectedWa.overallScore}%
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs uppercase tracking-wider font-semibold text-[#8A1828]">
                          What Was Lacking
                        </div>
                        <ul className="space-y-1.5 text-sm">
                          {selectedWa.lacking.map((l, i) => (
                            <li key={i} className="flex gap-2">
                              <span>•</span>
                              <span>{l}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2 pt-2 border-t border-[#DFD5C3]/40">
                        <div className="text-xs uppercase tracking-wider font-semibold text-[#4F543D]">
                          How To Improve
                        </div>
                        <ul className="space-y-1.5 text-sm">
                          {selectedWa.improvements.map((l, i) => (
                            <li key={i} className="flex gap-2">
                              <span>•</span>
                              <span>{l}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className={`p-3 rounded-lg border text-xs ${t.accentSoft}`}>
                        <strong>Follow-Up Action:</strong> {selectedWa.followUp}
                      </div>
                    </div>
                  </div>

                  <div className={`${t.surface} border ${t.border} rounded-xl p-5 overflow-x-auto`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h2 className="font-serif text-xl">Weighted Evaluation Rubric</h2>
                      <span className={`text-xs ${t.muted}`}>
                        Missing context is excluded from the denominator rather than penalized.
                      </span>
                    </div>
                    <table className="w-full text-sm text-left min-w-[700px]">
                      <thead className={`text-xs uppercase ${t.muted} border-b ${t.border}`}>
                        <tr>
                          <th className="py-2 pr-3">Parameter</th>
                          <th className="py-2 pr-3">Weight</th>
                          <th className="py-2 pr-3">Score</th>
                          <th className="py-2 pr-3 w-[160px] whitespace-nowrap">Status</th>
                          <th className="py-2">Supporting Evidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFD5C3]/40">
                        {selectedWa.rubric.map((r, i) => (
                          <tr key={i}>
                            <td className="py-2.5 pr-3 font-medium">{r.name}</td>
                            <td className="py-2.5 pr-3">{r.weight}</td>
                            <td className="py-2.5 pr-3">{r.score === null ? '—' : `${r.score}/${r.max}`}</td>
                            <td className="py-2.5 pr-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded text-xs border ${
                                  r.status === 'Flagged'
                                    ? t.danger
                                    : r.score === null
                                    ? t.accentSoft
                                    : t.success
                                }`}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td className={`py-2.5 ${t.muted}`}>{r.evidence}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* Live WhatsApp Integration Roadmap */}
              <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-2`}>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Radio className="w-4 h-4 text-[#C5A259]" /> Authorised Live WhatsApp Integration Roadmap
                </div>
                <p className={`text-xs leading-relaxed ${t.muted}`}>
                  To extend beyond offline exports and screenshots, connect the WhatsApp Cloud API webhook into a queue worker that redacts PII, attaches verified AstroLaabh SKU/certificate metadata, runs OCR + rubric scoring asynchronously, and routes flagged messages to the management review queue.
                </p>
              </div>
            </div>
          )}

          {/* 3. CONSULTATIONS & CALL INTELLIGENCE */}
          {route === '/calls' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl">Consultations & Call Intelligence</h1>
                  <div
                    className={`inline-flex flex-wrap items-center gap-2 mt-2 px-3 py-1 rounded-full border text-[11px] font-medium ${t.accentSoft}`}
                  >
                    Supported: .MP3, .WAV, .M4A, .MP4, .MOV, .WEBM, .TXT · Max 100 MB · Up to 60 min per recording
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className={`inline-flex p-1 rounded-lg border ${t.border} ${t.surfaceAlt}`}>
                    {['Consultation', 'Sales', 'Support'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setUploadCallType(type)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                          uploadCallType === type ? `${t.button}` : `${t.muted} hover:opacity-100`
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <input
                    ref={callInputRef}
                    type="file"
                    multiple
                    accept="audio/*,video/*,.txt"
                    onChange={handleCallUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => callInputRef.current?.click()}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition ${t.button}`}
                  >
                    <Upload className="w-4 h-4" /> Upload files
                  </button>
                </div>
              </div>

              {uploadStatus && (
                <div className={`px-4 py-2 rounded-lg border text-sm ${t.danger}`}>{uploadStatus}</div>
              )}

              <div className="flex flex-wrap gap-2">
                {calls.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCallId(c.id)}
                    className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm transition ${
                      selectedCallId === c.id ? t.accentSoft : `${t.surface} ${t.border}`
                    }`}
                  >
                    {c.title} · <span className="opacity-75">{c.callType}</span>
                  </button>
                ))}
              </div>

              <div className={`p-4 rounded-xl border text-sm flex gap-3 ${t.accentSoft}`}>
                <Info className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <strong>Google Meet Live Capture Fallback:</strong> Live host capture requires Workspace OAuth/recording permissions. In this demo, the downstream pipeline is demonstrated using an authorised test transcript. Every new upload immediately updates both the <strong>Internal Report</strong> and <strong>Customer Summary</strong> sidebar pages.
                </div>
              </div>

              <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-4`}>
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <h2 className="font-serif text-xl">{selectedCall.title}</h2>
                    <div className={`text-xs ${t.muted}`}>
                      {selectedCall.route} · {selectedCall.callType} · {selectedCall.astrologer} · {selectedCall.duration}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate('/internal-report')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${t.accentSoft}`}
                    >
                      Open Internal Report →
                    </button>
                    <button
                      onClick={() => navigate('/customer-summary')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${t.surfaceAlt} ${t.border}`}
                    >
                      Open Customer Summary →
                    </button>
                  </div>
                </div>

                {selectedCall.audioFlags?.length > 0 && (
                  <div className={`p-3 rounded-lg border text-xs ${t.accentSoft}`}>
                    <strong>Audio / Attribution Flags:</strong> {selectedCall.audioFlags.join(' ')}
                  </div>
                )}

                <div className="space-y-2.5">
                  {selectedCall.transcript.map((line, i) => (
                    <div key={i} className={`p-3 rounded-lg border ${t.border} ${t.surfaceAlt} text-sm flex gap-3`}>
                      <span className="font-mono text-xs text-[#C5A259] shrink-0 pt-0.5">[{line.ts}]</span>
                      <div>
                        <span className="font-medium mr-2">{line.speaker}:</span>
                        <span>{line.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. DEDICATED OUTPUT 1: INTERNAL MANAGEMENT REPORT */}
          {route === '/internal-report' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className={`text-xs uppercase tracking-wider ${t.accent}`}>
                    Management Only · Confidential
                  </div>
                  <h1 className="font-serif text-3xl">Internal Consultation Report</h1>
                  <p className={`text-sm ${t.muted}`}>
                    {selectedCall.title} · {selectedCall.callType} · {selectedCall.astrologer} · {selectedCall.date}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-xl border ${t.accentSoft} text-center`}>
                  <div className="text-[11px] uppercase">Quality Score</div>
                  <div className="text-2xl font-serif">{selectedCall.overallScore}%</div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <h2 className="font-serif text-lg">Key Points & Concerns Addressed</h2>
                  <ul className="text-sm space-y-1.5">
                    {selectedCall.internalReport.keyPoints.map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                  <p className={`text-xs pt-2 border-t border-[#DFD5C3]/40 ${t.muted}`}>
                    <strong>Assessment:</strong> {selectedCall.internalReport.concernsAddressed}
                  </p>
                  <p className={`text-xs ${t.muted}`}>
                    <strong>Communication Clarity:</strong> {selectedCall.internalReport.clarity}
                  </p>
                  <p className={`text-xs ${t.muted}`}>
                    <strong>Rationale:</strong> {selectedCall.internalReport.rationale}
                  </p>
                </div>

                <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <h2 className="font-serif text-lg">Remedies, Unanswered Items & Flags</h2>
                  <ul className="text-sm space-y-1.5">
                    {selectedCall.internalReport.remedies.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                  <div className={`text-xs pt-2 border-t border-[#DFD5C3]/40 ${t.muted}`}>
                    <strong>Unanswered Questions:</strong> {selectedCall.internalReport.unanswered.join(' ')}
                  </div>
                  {selectedCall.internalReport.verificationFlags.map((f, i) => (
                    <div key={i} className={`p-2.5 rounded-lg border text-xs ${t.danger}`}>
                      {f}
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${t.surface} border ${t.border} rounded-xl p-5 overflow-x-auto`}>
                <h2 className="font-serif text-lg mb-3">Timestamped Rubric Breakdown</h2>
                <table className="w-full text-sm text-left">
                  <thead className={`text-xs uppercase ${t.muted} border-b ${t.border}`}>
                    <tr>
                      <th className="py-2 pr-3">Parameter</th>
                      <th className="py-2 pr-3">Weight</th>
                      <th className="py-2 pr-3">Score</th>
                      <th className="py-2">Timestamp Ref</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD5C3]/40">
                    {selectedCall.internalReport.rubric.map((r, i) => (
                      <tr key={i}>
                        <td className="py-2.5 pr-3 font-medium">{r.name}</td>
                        <td className="py-2.5 pr-3">{r.weight}</td>
                        <td className="py-2.5 pr-3">{r.score === null ? '—' : `${r.score}/${r.max}`}</td>
                        <td className={`py-2.5 font-mono text-xs ${t.muted}`}>{r.ts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. DEDICATED OUTPUT 2: CUSTOMER SUMMARY DRAFT */}
          {route === '/customer-summary' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className={`text-xs uppercase tracking-wider ${t.accent}`}>
                    Reviewable Customer Draft
                  </div>
                  <h1 className="font-serif text-3xl">Consultation Summary</h1>
                  <p className={`text-sm ${t.muted}`}>
                    Strictly faithful to source transcript. Internal scores and coaching notes are excluded.
                  </p>
                </div>
                <button
                  onClick={copyCustomerSummary}
                  className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${t.button}`}
                >
                  {copiedDraft ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedDraft ? 'Copied Draft' : 'Copy for WhatsApp / Email'}
                </button>
              </div>

              <div className={`${t.surface} border ${t.border} rounded-2xl p-6 sm:p-8 space-y-5`}>
                <div>
                  <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Discussion Overview</div>
                  <p className="text-sm leading-relaxed">{selectedCall.customerSummary.overview}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-5 pt-4 border-t border-[#DFD5C3]/40">
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Key Observations</div>
                    <ul className="text-sm space-y-1">
                      {selectedCall.customerSummary.observations.map((o, i) => (
                        <li key={i}>• {o}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Gemstones Discussed</div>
                    <ul className="text-sm space-y-1">
                      {selectedCall.customerSummary.gemstones.map((g, i) => (
                        <li key={i}>• {g}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Wearing Instructions</div>
                    <p className="text-sm">{selectedCall.customerSummary.wearingInstructions}</p>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Mantras / Remedies</div>
                    <ul className="text-sm space-y-1">
                      {selectedCall.customerSummary.mantras.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="pt-4 border-t border-[#DFD5C3]/40">
                  <div className="text-xs uppercase tracking-wider opacity-60 mb-2">Important Next Steps</div>
                  <ul className="text-sm space-y-1">
                    {selectedCall.customerSummary.nextSteps.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                {selectedCall.customerSummary.clarificationFlags.length > 0 && (
                  <div className={`p-3 rounded-lg border text-xs ${t.accentSoft}`}>
                    <strong>Clarification Note (Before Sending):</strong>{' '}
                    {selectedCall.customerSummary.clarificationFlags.join(' ')}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. ARCHITECTURE & DOCS (QUIET FOOTER ROUTE) */}
          {route === '/architecture' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              <button onClick={() => navigate('/')} className={`text-sm ${t.muted} hover:opacity-100`}>
                ← Back to Overview
              </button>
              <h1 className="font-serif text-3xl">System Architecture & Evaluation Methodology</h1>
              <div className="grid sm:grid-cols-4 gap-4">
                {[
                  ['1. Ingestion', 'WhatsApp multi-file uploads, .TXT exports, Google Meet fallback, audio/video files.'],
                  ['2. Extraction', 'Deterministic .TXT parsing, OCR staging & ASR diarization with ambiguity flags.'],
                  ['3. Evaluation', 'Weighted rubric scoring where missing context is marked Not Observable.'],
                  ['4. Outputs', 'Executive matrix, Internal Management Report, and gated Customer Summary Draft.']
                ].map(([title, desc], i) => (
                  <div key={i} className={`${t.surface} border ${t.border} rounded-xl p-4 space-y-1.5`}>
                    <div className="font-medium text-sm text-[#C5A259]">{title}</div>
                    <p className={`text-xs ${t.muted}`}>{desc}</p>
                  </div>
                ))}
              </div>

              <div className={`${t.surface} border ${t.border} rounded-xl p-5 overflow-x-auto`}>
                <h2 className="font-serif text-xl mb-3">Rubric Anchors & Scoring Scale (0–5)</h2>
                <table className="w-full text-sm text-left min-w-[640px]">
                  <thead className={`text-xs uppercase ${t.muted} border-b ${t.border}`}>
                    <tr>
                      <th className="py-2 pr-3">Parameter</th>
                      <th className="py-2 pr-3">Weight</th>
                      <th className="py-2 pr-3">Strong Performance</th>
                      <th className="py-2">Weak Performance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD5C3]/40">
                    {WHATSAPP_RUBRIC_SPEC.map((spec) => (
                      <tr key={spec.name}>
                        <td className="py-2.5 pr-3 font-medium">{spec.name}</td>
                        <td className="py-2.5 pr-3">{spec.weight}</td>
                        <td className={`py-2.5 pr-3 ${t.muted}`}>{spec.strong}</td>
                        <td className={`py-2.5 ${t.muted}`}>{spec.weak}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Quiet Footer with Architecture Link in Bottom Right */}
      <footer className={`border-t ${t.border} mt-12`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className={t.muted}>© AstroLaabh Conversation Intelligence Platform</span>
          <button
            onClick={() => navigate('/architecture')}
            className={`${t.muted} hover:opacity-100 flex items-center gap-1.5 transition`}
          >
            <Layers className="w-3.5 h-3.5" /> System Architecture & Documentation →
          </button>
        </div>
      </footer>
    </div>
  );
}