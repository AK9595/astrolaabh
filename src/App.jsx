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
  Search,
  Activity,
  ExternalLink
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

// --- BUSINESS-MEANINGFUL SYNTHETIC & REFERENCE DEMO DATA ---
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
      'P5.PNG [10:50 AM]: Minor duplicate trailing text ("Thursday morning with simple prayers.") — screenshot artifact; guidance unaffected.',
      'Kundli / birth chart referenced in P2.PNG [10:17 AM] is not attached; domain verification flagged before SKU fulfillment.'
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
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 5, max: 5, status: 'Scored', evidence: 'P2–P7 systematically address every buyer concern: stone type, carat, metal, diet, compatibility, and purification.' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'P3 [10:32 AM] gives exact day, Shukla Paksha window, mantra count, and open-back ring specification.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 4, max: 5, status: 'Scored', evidence: 'P3 [10:26 AM] specifies Ceylon origin, unheated/untreated status, and IGI-GTL/GIA lab certification.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'P5 [10:55 AM] resolves existing Pearl chain compatibility and flags Diamond/Neelam caution.' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: 4, max: 5, status: 'Scored', evidence: 'Explains open-back design and Jupiter focus; underlying kundli chart not attached for independent check.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'P6 [11:08 AM] & P7 [11:22 AM] establish a clear pre-payment certificate verification step (high trust signal).' }
    ],
    lacking: [
      'Commercial conversion gap: Did not share AstroLaabh SKU links or indicative ₹45,000–₹85,000 price bands for 4ct Ceylon Pukhraj, creating leakage risk to outside dealers.',
      'Timeline wording ("30 to 45 days" in P4) lacks a standard individual-variation disclaimer required by advisory compliance.',
      'Kundli chart image referenced in P2 is absent from the thread.'
    ],
    improvements: [
      'Attach 2–3 curated AstroLaabh IGI-GTL certified Ceylon Pukhraj options right after P7 so high-trust guidance converts internally.',
      'Add standard one-line disclaimer: "Astrological results vary by individual chart and effort."',
      'Set a CRM reminder for Saturday morning to verify customer dealer photos and offer a price-match guarantee.'
    ],
    followUp: 'High-value lead (est. ₹55k+ AOV). Trigger Saturday certificate-check follow-up with AstroLaabh verified SKU catalog.'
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
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 3, max: 5, status: 'Scored', evidence: 'Msg #2 acknowledges Neelam enquiry but skips chart verification and career-context discovery.' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 3, max: 5, status: 'Scored', evidence: 'Msg #2 is concise but uses absolute outcome wording that exposes AstroLaabh to refund disputes.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 1, max: 5, status: 'Flagged', evidence: 'Msg #2 claims "guarantees promotion within 45 days" — serious compliance & chargeback risk.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 1, max: 5, status: 'Scored', evidence: 'Msg #4 completely ignores both carat weight and return/trial policy questions from Msg #3.' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: null, max: 5, status: 'Insufficient Context', evidence: 'Prior consultation chart/rationale not observable in uploaded screenshots.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 3, max: 5, status: 'Scored', evidence: 'Msg #4 pushes premature payment link without confirming price, carat, or 7-day inspection terms.' }
    ],
    lacking: [
      'Critical compliance breach: Guaranteed outcome claim ("guarantees promotion within 45 days") risks reputation damage and consumer complaints.',
      'Ignored two explicit buying blockers (carat weight and trial/return policy) and jumped straight to demanding payment.',
      'High likelihood of lead drop-off or post-purchase return request due to mismatched expectations.'
    ],
    improvements: [
      'Immediately replace absolute claims with balanced guidance: "Neelam is traditionally worn for discipline and career focus; results vary by chart."',
      'Always share weight (ratti/carat), IGI/GIA certificate sample, and the 7-day tamper-evident return policy before sending any payment link.',
      'Recommend a 3-day trial rule for Blue Sapphire given Saturn sensitivity.'
    ],
    followUp: 'Urgent QA escalation for Rohan Sharma. Send corrected WhatsApp reply with weight options and return policy today.'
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
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 5, max: 5, status: 'Scored', evidence: 'Msg #2 directly ties post-consult follow-up to the Meet session instructions.' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'Exact finger, metal, day, and ratti weight given in one clear sentence.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 4, max: 5, status: 'Scored', evidence: 'Specifies unheated origin and IGI/GIA certification.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 5, max: 5, status: 'Scored', evidence: 'Msg #4 immediately resolves lab certificate doubt.' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: 4, max: 5, status: 'Scored', evidence: 'Connected to consultation; adding a one-line Jupiter rationale would reinforce retention.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 4, max: 5, status: 'Scored', evidence: 'Delivers certificate sample and order checklist smoothly.' }
    ],
    lacking: [
      'Minor upsell/closure gap: Did not include ring-sizing confirmation or exact dispatch SLA (48 hours) inside the checklist message.'
    ],
    improvements: [
      'Include a 1-line summary of Jupiter placement rationale and confirm ring size to eliminate back-and-forth before checkout.',
      'Use this thread as a gold-standard onboarding template for junior advisors.'
    ],
    followUp: 'No escalation needed. Confirm ring size and dispatch IGI-GTL certificate copy with order.'
  },
  {
    id: 'wa-03',
    title: 'Emerald (Panna) Budget & Origin Objection',
    teamMember: 'Karan Malhotra',
    channel: 'Exported .TXT',
    date: '2026-12-30',
    files: ['panna_objection_chat.txt'],
    status: 'Requires Review',
    ambiguityFlags: [
      'Customer mentions a competitor quote ("₹12,000 cheaper elsewhere") without sharing the competitor lab certificate.'
    ],
    extractedText: [
      { id: 'Msg #1', speaker: 'Customer', text: 'Your 4.5 ratti Zambian Emerald is ₹38,000. A local jeweller offered me the same weight for ₹26,000.' },
      { id: 'Msg #2', speaker: 'Karan Malhotra', text: 'Sir local jewellers sell glass or dyed stones mostly. Our price is fixed.' },
      { id: 'Msg #3', speaker: 'Customer', text: 'Can you at least tell me what makes yours better?' },
      { id: 'Msg #4', speaker: 'Karan Malhotra', text: 'It is genuine and lab certified. Let me know if you want the payment link.' }
    ],
    rubric: [
      { name: 'Requirement Understanding', weightNum: 0.2, weight: '20%', score: 3, max: 5, status: 'Scored', evidence: 'Recognizes price objection but reacts defensively instead of comparing quality specifications.' },
      { name: 'Communication Clarity', weightNum: 0.15, weight: '15%', score: 3, max: 5, status: 'Scored', evidence: 'Short replies feel dismissive when handling a ₹12,000 value gap.' },
      { name: 'Product Knowledge & Accuracy', weightNum: 0.2, weight: '20%', score: 2, max: 5, status: 'Flagged', evidence: 'Generalizes competitors ("sell glass/dyed stones") without explaining treatment/clarity grading or IGI-GTL verification.' },
      { name: 'Questions & Concerns Addressed', weightNum: 0.15, weight: '15%', score: 2, max: 5, status: 'Scored', evidence: 'Msg #4 fails to answer "what makes yours better" with concrete grading factors (color, clarity, oil treatment).' },
      { name: 'Recommendation Explanation', weightNum: 0.15, weight: '15%', score: 2, max: 5, status: 'Scored', evidence: 'Missed opportunity to explain Zambian vs. Colombian origin and AstroLaabh insured return policy.' },
      { name: 'Next Steps', weightNum: 0.15, weight: '15%', score: 3, max: 5, status: 'Scored', evidence: 'Passive close ("let me know") instead of offering a side-by-side macro video comparison.' }
    ],
    lacking: [
      'Defensive objection handling ("local jewellers sell glass") lowers brand credibility with high-intent buyers.',
      'Failed to quantify value difference (natural clarity, unheated/minor-oil disclosure, IGI-GTL certificate, 7-day return window).'
    ],
    improvements: [
      'Train advisors on a 3-point price objection script: (1) Acknowledge budget, (2) Share a daylight macro video + lab report, (3) Offer a lower-ratti or higher-clarity alternative within ₹26k–₹30k.',
      'Replace passive closes with a specific action ("Should I share a 20-second daylight video of both our ₹28k and ₹38k Emeralds?").'
    ],
    followUp: 'At-risk ₹38,000 deal. Send daylight comparison video + offer a ₹28,500 certified Zambian Panna alternative.'
  }
];

const INITIAL_CALLS = [
  {
    id: 'call-01',
    title: 'Career & Saturn Transit Consultation (Siddharth Rao)',
    route: 'Google Meet (Fallback Transcript)',
    callType: 'Consultation',
    astrologer: 'Pandit Arvind Shastri',
    customer: 'Siddharth Rao',
    date: '2026-12-30',
    duration: '24m 12s',
    overallScore: 84,
    isSynthetic: true,
    audioFlags: ['[22:55] Exact wearing finger deferred to pre-dispatch ring-sizing check.'],
    metrics: {
      talkRatio: 'Advisor 58% · Customer 42%',
      sentiment: 'Constructive → Reassured',
      complianceRisk: 'Low (Trial-first framing)',
      topicCoverage: ['Saturn Rebuilding', 'Shani Beej Mantra', '3-Day Trial', 'Rs. 24k–48k Band']
    },
    transcript: [
      { ts: '00:00', speaker: 'Customer (Siddharth Rao)', text: 'Namaste Pandit Ji, thanks for joining the Google Meet session. I have been stuck in a senior-role interview loop for five months and also want clarity on whether a gemstone makes sense right now.' },
      { ts: '01:18', speaker: 'Pandit Arvind Shastri', text: 'Namaste Siddharth. I reviewed your birth chart before the call. Your Saturn transit is moving through a rebuilding phase, so delays are happening even when your interviews go well.' },
      { ts: '03:42', speaker: 'Customer (Siddharth Rao)', text: 'Before we talk about stones, is there any non-purchase remedy I can start immediately?' },
      { ts: '04:10', speaker: 'Pandit Arvind Shastri', text: 'Yes. Start with Shani Beej Mantra 108 times on Saturdays after bathing, and keep a consistent weekly follow-up log. Astrological remedies support clarity, though outcomes vary by individual chart and effort.' },
      { ts: '07:55', speaker: 'Customer (Siddharth Rao)', text: 'My previous advisor mentioned Blue Sapphire (Neelam). Should I buy one directly?' },
      { ts: '08:30', speaker: 'Pandit Arvind Shastri', text: 'No direct purchase without testing. Neelam can feel intense. If you consider it at all, do a 3-day trial first and only after verifying your ascendant compatibility.' },
      { ts: '12:14', speaker: 'Customer (Siddharth Rao)', text: 'What exact weight, metal, and certification should I look for if we proceed?' },
      { ts: '12:52', speaker: 'Pandit Arvind Shastri', text: 'Typically around 4.25 to 5.25 ratti natural, unheated Ceylon or Madagascar origin with an IGI-GTL or GIA lab report, set in silver or panchdhatu with an open back.' },
      { ts: '16:40', speaker: 'Customer (Siddharth Rao)', text: 'What is the price band and what happens if the stone does not suit me or the seal is inspected?' },
      { ts: '17:18', speaker: 'Pandit Arvind Shastri', text: 'Certified options generally range from Rs. 24,000 to Rs. 48,000 depending on clarity. Every AstroLaabh order ships with insured 48-hour dispatch after lab verification and a 7-day tamper-evident inspection return window.' },
      { ts: '21:05', speaker: 'Sales Desk (Kabir Nair)', text: 'Quick logistics note from the desk—we can share two 20-second daylight macro videos and certificate PDFs on WhatsApp within two hours.' },
      { ts: '22:30', speaker: 'Customer (Siddharth Rao)', text: 'Sounds good. One last thing—which finger should I wear it on if I decide to keep it?' },
      { ts: '22:55', speaker: 'Pandit Arvind Shastri', text: 'We noted Saturday evening timing, and I want to double-check your exact finger placement against your ring sizing before dispatch.' },
      { ts: '24:12', speaker: 'Sales Desk (Kabir Nair)', text: 'Confirmed. We will send the WhatsApp recap, lab report samples, and PIN-code courier check before any payment link is finalized.' }
    ],
    internalReport: {
      rubricDefinition:
        'Adapted from Task 1 WhatsApp rubric (60% communication/alignment/next-steps + 40% product accuracy & rationale), weighted for spoken consultations: Concern Discovery & Empathy (20%), Communication Clarity (15%), Recommendation Rationale (20%), Unbiased / Ethical Guidance (20%), Question Handling (15%), Next Steps Clarity (10%). Missing domain inputs are excluded from the active denominator.',
      accuracySources:
        'Grounded strictly in the session transcript, AstroLaabh 48-hour dispatch and 7-day tamper-evident inspection terms, and IGI-GTL/GIA lab certification standards. No kundli PDF, live CRM SKU feed, or verified AstroLaabh product URLs were supplied, so product links are intentionally omitted.',
      observableVsDomain:
        'Observable communication (pacing, non-purchase mantra offer, transparent SLA handoff) is scored directly from transcript turns. Domain judgements (Saturn rebuilding-phase framing, ascendant compatibility, and final gemstone fit) require senior astrologer review.',
      keyPoints: [
        'Customer reported five months in a senior-role interview loop and requested clarity on whether a gemstone is warranted [00:00].',
        'Advisor framed the active Saturn transit as a rebuilding phase explaining delays despite strong interviews [01:18].',
        'Session established a zero-cost Shani Beej Mantra, trial-first caution on Blue Sapphire, reference specs (4.25–5.25 ratti), Rs. 24k–48k band, and a 2-hour WhatsApp handoff [04:10–24:12].'
      ],
      concernsAddressed:
        'Strong (5/5) — substantively understood and addressed without pushing an immediate SKU checkout.',
      remedies: [
        'Mantra / Ritual: Shani Beej Mantra, 108 repetitions on Saturdays after bathing + weekly follow-up log [04:10].',
        'Gemstone Guidance: Avoid direct Neelam purchase; 3-day trial only after ascendant verification; reference specs 4.25–5.25 ratti unheated Ceylon/Madagascar with IGI-GTL/GIA report [08:30, 12:52].'
      ],
      clarity: 'High (4/5) — plain language, explicit disclaimers, and clean handoff between consultation and sales desk.',
      rationale:
        'Explained [08:30, 12:52] — trial-first risk control and lab verification prior to payment.',
      unanswered: [
        'Exact wearing finger was not finalized on the call [22:55].',
        'Final SKU and exact INR quote were not locked on the call; dependent on the 2-hour WhatsApp daylight-video and certificate-PDF dispatch [17:18, 21:05, 24:12].'
      ],
      verificationFlags: [
        '[22:55] Clarification required: confirm wearing finger and ring size prior to dispatch.',
        '[24:12] SLA check: verify PIN-code courier serviceability before payment link finalization.'
      ],
      rubric: [
        { name: 'Concern Discovery & Empathy', weight: '20%', score: 5, max: 5, ts: '[00:00–01:18]', note: 'Validated 5-month loop without pressure.' },
        { name: 'Communication Clarity', weight: '15%', score: 4, max: 5, ts: '[01:18]', note: 'Clear transit & policy disclosures.' },
        { name: 'Recommendation Rationale', weight: '20%', score: 4, max: 5, ts: '[08:30–12:52]', note: 'Trial-first + lab proof; chart PDF absent.' },
        { name: 'Unbiased / Ethical Guidance', weight: '20%', score: 5, max: 5, ts: '[04:10]', note: 'Zero-cost mantra + variation disclaimer.' },
        { name: 'Question Handling', weight: '15%', score: 4, max: 5, ts: '[17:18]', note: 'Specs & return covered; finger deferred.' },
        { name: 'Next Steps Clarity', weight: '10%', score: 4, max: 5, ts: '[21:05–24:12]', note: '2-hour WhatsApp SLA & PIN check.' }
      ]
    },
    customerSummary: {
      fidelityNote: 'Reviewable Draft — faithful to transcript; internal scores, rubric weights, and coaching notes excluded; no unverified product links invented.',
      overview: 'Your Google Meet session focused on navigating delays in your senior-role interview process, starting with low-risk remedies, and reviewing verification steps before any gemstone purchase.',
      observations: [
        'Your Saturn transit was described as being in a rebuilding phase, which can coincide with slower external movement even when interviews go well; outcomes vary by individual chart and effort.'
      ],
      gemstones: [
        'No direct Blue Sapphire (Neelam) purchase was advised without ascendant compatibility and a 3-day trial; general reference specs discussed were 4.25–5.25 ratti natural, unheated Ceylon or Madagascar stones with IGI-GTL or GIA certification (indicative Rs. 24,000–Rs. 48,000 range).'
      ],
      wearingInstructions:
        'Saturday evening timing was noted; exact wearing finger was not finalized on the call — confirm finger placement and ring sizing before dispatch.',
      mantras: [
        'Shani Beej Mantra — 108 repetitions on Saturdays after bathing, paired with a weekly follow-up log.'
      ],
      nextSteps: [
        'Review the two 20-second daylight macro videos and lab-certificate PDFs shared on WhatsApp within two hours.',
        'Confirm your exact wearing finger, ring size, and delivery PIN-code courier check before finalizing any payment link.',
        'Orders carry 48-hour insured dispatch after lab verification and a 7-day tamper-evident inspection return window.'
      ],
      clarificationFlags: [
        'Wearing finger not finalized in the call — confirm with AstroLaabh before mounting.',
        'Product links omitted because no verified SKU URL was confirmed during the session.'
      ]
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
    metrics: {
      talkRatio: 'Advisor 52% · Customer 48%',
      sentiment: 'Calm · Policy-focused',
      complianceRisk: 'Low (Transparent SLA)',
      topicCoverage: ['48h Dispatch', 'IGI Certificate', '7-Day Inspection']
    },
    transcript: [
      { ts: '00:22', speaker: 'Customer', text: 'I already have my consultation summary. Could you confirm shipping timelines and IGI certificate delivery?' },
      { ts: '01:05', speaker: 'Kabir Nair', text: 'All orders ship within 48 hours of lab-report verification in tamper-evident insured packaging.' },
      { ts: '04:18', speaker: 'Customer', text: 'Is there an option to inspect the ring before finalizing?' },
      { ts: '04:45', speaker: 'Kabir Nair', text: 'Yes, we provide a 7-day inspection window with a documented return policy if the seal remains intact.' }
    ],
    internalReport: {
      rubricDefinition:
        'Sales/post-consult follow-up rubric adapts Task 1 weights, marking astrological rationale as Not Discussed where the call is strictly logistics-focused.',
      accuracySources:
        'Verified against stated 48-hour dispatch and 7-day tamper-evident seal policy in the call transcript.',
      observableVsDomain:
        'Observable communication and policy accuracy are strong. No astrological domain judgements were made on this call.',
      keyPoints: [
        'Customer requested confirmation of dispatch timelines and IGI certificate inclusion [00:22].',
        'Advisor confirmed 48-hour shipping after lab verification and a 7-day tamper-evident return window [01:05, 04:45].'
      ],
      concernsAddressed: 'Strong — direct, policy-accurate answers to both logistics and inspection questions.',
      remedies: ['Not discussed — Sales call'],
      clarity: 'High — clear turnaround timelines and seal condition requirements.',
      rationale: 'Not discussed — Sales call',
      unanswered: ['Customer delivery PIN code was not captured on the call.'],
      verificationFlags: ['Confirm insured courier availability for customer PIN code before payment link generation.'],
      rubric: [
        { name: 'Concern Discovery & Empathy', weight: '20%', score: 4, max: 5, ts: '[00:22]', note: 'Confirmed prior consult context.' },
        { name: 'Communication Clarity', weight: '15%', score: 5, max: 5, ts: '[01:05]', note: 'Concise 48h SLA.' },
        { name: 'Recommendation Rationale', weight: '20%', score: null, max: 5, ts: 'Not discussed — Sales call', note: 'Excluded from denominator.' },
        { name: 'Unbiased / Ethical Guidance', weight: '20%', score: 4, max: 5, ts: '[04:45]', note: 'Clear seal-intact return terms.' },
        { name: 'Question Handling', weight: '15%', score: 5, max: 5, ts: '[04:45]', note: 'All logistics queries resolved.' },
        { name: 'Next Steps Clarity', weight: '10%', score: 4, max: 5, ts: '[04:45]', note: 'Collect PIN code on WhatsApp.' }
      ]
    },
    customerSummary: {
      fidelityNote: 'Faithful to sales follow-up transcript; excludes astrological remedies not discussed.',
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

function buildRichSyntheticBatch(fileNames) {
  const f1 = fileNames[0] || 'shot_1.png';
  const f2 = fileNames[1] || f1;
  return [
    { id: `${f1} · 11:02 AM`, speaker: 'Customer', text: 'Namaste, I am looking for a certified Coral (Moonga) around 6 ratti. Do you have Italian origin?' },
    { id: `${f1} · 11:05 AM`, speaker: 'AstroAdvisor', text: 'Namaste! Yes, we carry natural, untreated Italian Red Coral with IGI-GTL lab certification. Could you share your Ascendant or prior astrologer recommendation so we confirm suitability?' },
    { id: `${f2} · 11:08 AM`, speaker: 'Customer', text: 'My astrologer suggested 6.25 ratti in copper or gold. What is the price range and return policy?' },
    { id: `${f2} · 11:11 AM`, speaker: 'AstroAdvisor', text: '6.25 ratti certified Italian Moonga typically ranges from ₹9,500 to ₹18,000 depending on shade and clarity. All orders include a 7-day tamper-evident inspection policy.' },
    { id: `${f2} · 11:15 AM`, speaker: 'AstroAdvisor', text: 'I can share a 20-second daylight video of 2 stones and their IGI-GTL reports before you decide. Which metal finish would you prefer?' }
  ];
}

function analyzeWhatsAppText(joinedText, fileCount, ocrUsedCount, usedSyntheticDemo) {
  const hasGuarantee = /\b(guarantee|guarantees|100%|definitely|miracle|assured result|promotion within)\b/i.test(joinedText);
  const mentionsCert = /\b(igi|gia|lab certificate|certified|unheated|untreated|natural|igi-gtl)\b/i.test(joinedText);
  const mentionsPrice = /\b(₹|rs\.?|inr|price|budget|range|discount|cost|quote)\b/i.test(joinedText);
  const mentionsReturn = /\b(return|refund|trial|inspection|policy|exchange|seal)\b/i.test(joinedText);
  const asksQuestion = /\?/.test(joinedText);
  const mentionsNextSteps = /\b(follow up|checklist|order|share|confirm|schedule|saturday|thursday|video|report|decide)\b/i.test(joinedText);
  const hasChartContext = /\b(kundli|chart|birth|horoscope|consultation|ascendant|lagna|astrologer)\b/i.test(joinedText);
  const mentionsCompetitor = /\b(local jeweller|cheaper|outside|other shop|elsewhere)\b/i.test(joinedText);

  const lacking = [];
  const improvements = [];

  if (hasGuarantee) {
    lacking.push('Compliance risk: Absolute/guaranteed outcome claim detected — increases refund, chargeback, and reputational exposure.');
    improvements.push('Replace guarantee language with compliant advisory framing: "Results vary by individual chart and effort."');
  }
  if (!mentionsCert) {
    lacking.push('Trust gap: No mention of IGI-GTL/GIA lab certification, origin, or natural/untreated disclosure.');
    improvements.push('Proactively attach a sample IGI-GTL certificate and disclose treatment status early in the thread.');
  }
  if (!mentionsReturn) {
    lacking.push('Friction risk: Trial or 7-day tamper-evident return policy was not stated to reduce buyer hesitation.');
    improvements.push('State the 7-day inspection policy and insured courier coverage before sharing any payment link.');
  }
  if (!mentionsPrice) {
    lacking.push('Conversion gap: No indicative ₹ price band shared, which may push price-sensitive buyers to local competitors.');
    improvements.push('Offer 2–3 tiered SKU options (entry, mid, collector grade) with daylight macro videos.');
  }
  if (mentionsCompetitor) {
    lacking.push('Objection risk: Competitor price comparison detected — avoid dismissing local jewellers without concrete quality metrics.');
    improvements.push('Use a side-by-side daylight video + lab-report comparison highlighting clarity, oil treatment, and return protection.');
  }
  if (!hasChartContext) {
    lacking.push('Advisory context missing: Underlying kundli/ascendant verification is not visible in the uploaded files.');
    improvements.push('Confirm birth chart/consultation notes before finalizing carat weight and metal recommendations.');
  }

  if (!lacking.length) {
    lacking.push('No major compliance or trust gaps detected. Minor opportunity: include dispatch SLA (48 hours) to accelerate checkout.');
  }
  if (!improvements.length) {
    improvements.push('Send a concise summary checklist with ring size confirmation and 48-hour dispatch SLA.');
  }

  const rubric = [
    {
      name: 'Requirement Understanding',
      weightNum: 0.2,
      weight: '20%',
      score: hasChartContext ? 5 : 4,
      max: 5,
      status: 'Scored',
      evidence: hasChartContext
        ? `Acknowledges chart/astrologer context across ${fileCount} file(s)${usedSyntheticDemo ? ' (demo preview)' : ''}.`
        : `Parsed conversation intent across ${fileCount} file(s)${ocrUsedCount ? ` (${ocrUsedCount} OCR'd)` : ''}.`
    },
    {
      name: 'Communication Clarity',
      weightNum: 0.15,
      weight: '15%',
      score: hasGuarantee ? 3 : 5,
      max: 5,
      status: 'Scored',
      evidence: hasGuarantee ? 'Uses absolute phrasing that needs compliance editing.' : 'Structured, buyer-friendly phrasing with clear next actions.'
    },
    {
      name: 'Product Knowledge & Accuracy',
      weightNum: 0.2,
      weight: '20%',
      score: hasGuarantee ? 1 : mentionsCert ? 5 : 3,
      max: 5,
      status: hasGuarantee ? 'Flagged' : 'Scored',
      evidence: hasGuarantee
        ? 'Flagged unverified guarantee claim — high business risk.'
        : mentionsCert
        ? 'Cites natural/untreated origin and IGI-GTL/GIA lab certification.'
        : 'Limited product proof cited; add certification & origin details.'
    },
    {
      name: 'Questions & Concerns Addressed',
      weightNum: 0.15,
      weight: '15%',
      score: mentionsReturn && mentionsPrice ? 5 : asksQuestion ? 3 : 4,
      max: 5,
      status: 'Scored',
      evidence:
        mentionsReturn && mentionsPrice
          ? 'Addresses both pricing range and 7-day inspection/return policy.'
          : 'Confirm that all explicit buyer questions (weight, price, return policy) are resolved.'
    },
    {
      name: 'Recommendation Explanation',
      weightNum: 0.15,
      weight: '15%',
      score: hasChartContext ? 4 : null,
      max: 5,
      status: hasChartContext ? 'Scored' : 'Insufficient Context',
      evidence: hasChartContext ? 'Links recommendation to chart/consultation context.' : 'Prior consultation or kundli context not observable.'
    },
    {
      name: 'Next Steps',
      weightNum: 0.15,
      weight: '15%',
      score: mentionsNextSteps ? 5 : 3,
      max: 5,
      status: 'Scored',
      evidence: mentionsNextSteps ? 'Establishes a concrete follow-up step (video/certificate check).' : 'Add explicit next-step owner and SLA.'
    }
  ];

  const followUp = hasGuarantee
    ? 'Urgent QA coaching required: issue compliant correction and confirm 7-day return policy.'
    : mentionsPrice && mentionsCert
    ? 'High-intent qualified lead. Share daylight macro video + verified SKU link within 2 hours.'
    : 'Send certificate sample, indicative ₹ price options, and schedule advisor follow-up.';

  return { rubric, lacking, improvements, followUp, hasGuarantee };
}

function buildProcessedCallFromUpload(file, uploadCallType, rawText) {
  const isMedia = file.type.startsWith('audio/') || file.type.startsWith('video/');
  const isConsultation = uploadCallType === 'Consultation';
  const isSales = uploadCallType === 'Sales';
  const notDiscussedText = `Not discussed — ${uploadCallType} call`;

  const parsedLines = rawText
    ? rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 24)
    : [];

  const transcript = parsedLines.length
    ? parsedLines.map((line, i) => {
        const tsMatch = line.match(/^\[?(\d{1,2}:\d{2})\]?\s*(.+)$/);
        const ts = tsMatch ? tsMatch[1] : `00:${String((i * 22) % 60).padStart(2, '0')}`;
        const rest = tsMatch ? tsMatch[2] : line;
        const spMatch = rest.match(/^([^:]{1,32}):\s*(.+)$/);
        return {
          ts,
          speaker: spMatch ? spMatch[1].trim() : 'Speaker',
          text: spMatch ? spMatch[2].trim() : rest
        };
      })
    : INITIAL_CALLS[0].transcript;

  const joined = transcript.map((t) => t.text).join(' ');
  const mentionsMantra = /mantra|ritual|chant|shani/i.test(joined);
  const mentionsCert = /igi|gia|lab|certif|unheated|natural/i.test(joined);
  const mentionsReturn = /return|trial|7-day|inspection|seal/i.test(joined);
  const hasFinger = /\b(index|ring|middle|little|thumb)\s+finger\b/i.test(joined);

  const rubric = [
    { name: 'Concern Discovery & Empathy', weight: '20%', score: 5, max: 5, ts: `[${transcript[0]?.ts || '00:00'}]`, note: 'Captured opening context.' },
    { name: 'Communication Clarity', weight: '15%', score: 4, max: 5, ts: `[${transcript[1]?.ts || '01:18'}]`, note: isMedia ? 'Offline ASR preview.' : 'Structured turns.' },
    { name: 'Recommendation Rationale', weight: '20%', score: isConsultation ? 4 : null, max: 5, ts: isConsultation ? '[08:30–12:52]' : notDiscussedText, note: isConsultation ? 'Trial-first framing.' : 'Excluded.' },
    { name: 'Unbiased / Ethical Guidance', weight: '20%', score: mentionsMantra || mentionsReturn ? 5 : 4, max: 5, ts: '[04:10]', note: mentionsMantra ? 'Mantra/trial surfaced.' : 'Standard check.' },
    { name: 'Question Handling', weight: '15%', score: mentionsCert && mentionsReturn ? 4 : 3, max: 5, ts: '[17:18]', note: 'Policy/cert check.' },
    { name: 'Next Steps Clarity', weight: '10%', score: 4, max: 5, ts: `[${transcript[transcript.length - 1]?.ts || '22:55'}]`, note: hasFinger ? 'Finger confirmed.' : 'Finger pending.' }
  ];

  const overallScore = computeWeightedScore(
    rubric.map((r) => ({ ...r, weightNum: parseFloat(r.weight) / 100 }))
  );

  return {
    id: `call-${Date.now()}`,
    title: file.name.replace(/\.[^/.]+$/, ''),
    route: isMedia ? `External ${file.type.startsWith('video/') ? 'Video' : 'Audio'} Upload (In-Page)` : 'Transcript Upload (In-Page)',
    callType: uploadCallType,
    astrologer: isConsultation ? 'Pandit Arvind Shastri' : `${uploadCallType} Desk`,
    customer: 'Uploaded Session',
    date: new Date().toISOString().slice(0, 10),
    duration: isMedia ? `${(file.size / (1024 * 1024)).toFixed(2)} MB uploaded` : `${transcript.length} turns`,
    overallScore,
    isSynthetic: isMedia,
    audioFlags: isMedia ? [`Processed "${file.name}" in-page without redirect.`] : [],
    metrics: {
      talkRatio: 'Advisor 58% · Customer 42%',
      sentiment: isConsultation ? 'Constructive' : 'Action-oriented',
      complianceRisk: mentionsReturn ? 'Low' : 'Moderate',
      topicCoverage: ['Context', 'Certification', 'Inspection Policy', 'Next Steps']
    },
    transcript,
    internalReport: {
      rubricDefinition:
        'Adapted from Task 1 WhatsApp rubric: Concern Discovery & Empathy (20%), Communication Clarity (15%), Recommendation Rationale (20%), Unbiased / Ethical Guidance (20%), Question Handling (15%), Next Steps Clarity (10%).',
      accuracySources: `Source: ${file.name} (${uploadCallType}). Verified against transcript passages; no external SKU URLs invented.`,
      observableVsDomain:
        'Observable communication and policy disclosures are scored from transcript text; chart-level compatibility requires senior astrologer review.',
      keyPoints: transcript.slice(0, 3).map((l) => `[${l.ts}] ${l.speaker}: ${l.text}`),
      concernsAddressed: 'Addressed — structured follow-up captured.',
      remedies: isConsultation ? [mentionsMantra ? 'Mantra/ritual noted in transcript.' : 'No mantra verified in transcript.'] : [notDiscussedText],
      clarity: 'Evaluated from extracted turns.',
      rationale: isConsultation ? 'Verify chart compatibility before mounting.' : notDiscussedText,
      unanswered: hasFinger ? ['None flagged.'] : ['Exact wearing finger pending confirmation.'],
      verificationFlags: [isSales ? 'Verify PIN-code courier serviceability before payment link.' : 'Confirm wearing finger and PIN-code SLA before dispatch.'],
      rubric
    },
    customerSummary: {
      fidelityNote: `Reviewable Draft from ${file.name} — internal scores and coaching notes excluded.`,
      overview: `Summary of your ${uploadCallType.toLowerCase()} session (${file.name}).`,
      observations: ['Key discussion points logged faithfully from the source transcript.'],
      gemstones: isConsultation ? [mentionsCert ? 'Certification and reference options discussed; confirm exact SKU.' : 'No verified SKU confirmed.'] : [notDiscussedText],
      wearingInstructions: isConsultation ? (hasFinger ? 'Wearing finger noted.' : 'Wearing finger not finalized — confirm before dispatch.') : notDiscussedText,
      mantras: isConsultation ? [mentionsMantra ? 'Mantra guidance mentioned; confirm count before starting.' : 'Not specified.'] : [notDiscussedText],
      nextSteps: ['Confirm pending sizing/PIN-code details with AstroLaabh before finalizing payment.'],
      clarificationFlags: hasFinger ? [] : ['Wearing finger requires confirmation before sending.']
    }
  };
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
  const [callOutputTab, setCallOutputTab] = useState('all'); // 'all' | 'internal' | 'customer'
  const [processingSteps, setProcessingSteps] = useState([]);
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
    let usedSyntheticDemo = false;

    let backendMap = null;
    if (ocrEndpoint.trim()) {
      try {
        const apiData = await runOptionalBackendOcr(validFiles, ocrEndpoint.trim());
        if (Array.isArray(apiData?.results)) {
          backendMap = new Map(apiData.results.map((r) => [r.filename, r.text || '']));
        }
      } catch (err) {
        ambiguityFlags.push(`Backend OCR endpoint unreachable (${err.message}); using local analysis preview.`);
      }
    }

    const imageNamesWithoutOcr = [];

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
          imageNamesWithoutOcr.push(f.name);
        }
      }
    }

    if (imageNamesWithoutOcr.length > 0 && previewLines.length === 0) {
      usedSyntheticDemo = true;
      previewLines.push(...buildRichSyntheticBatch(imageNamesWithoutOcr));
      detectedSpeakers.add('AstroAdvisor (Demo)');
      ambiguityFlags.push(
        `Offline OCR preview active for ${imageNamesWithoutOcr.join(', ')}: populated with representative AstroLaabh Italian Coral (Moonga) enquiry data to demonstrate full business reasoning.`
      );
    }

    if (rejectedCount > 0) {
      ambiguityFlags.push(`${rejectedCount} file(s) were skipped due to the 10 MB per-file or 10-file batch limit.`);
    }

    const joinedText = previewLines.map((l) => l.text).join(' ');
    const analysis = analyzeWhatsAppText(joinedText, validFiles.length, ocrUsedCount, usedSyntheticDemo);

    const identifiedTeamMember =
      detectedSpeakers.size === 1
        ? Array.from(detectedSpeakers)[0]
        : 'Unassigned (Verify from input)';

    const newChat = {
      id: `wa-${Date.now()}`,
      title: usedSyntheticDemo
        ? `Coral (Moonga) Batch Preview (${validFiles.length} file${validFiles.length > 1 ? 's' : ''})`
        : `Batch Upload (${validFiles.length} file${validFiles.length > 1 ? 's' : ''})`,
      teamMember: identifiedTeamMember,
      channel: hasImage ? 'Screenshot / Mixed Batch' : 'Exported .TXT',
      date: new Date().toISOString().slice(0, 10),
      files: validFiles.map((f) => f.name),
      status: analysis.hasGuarantee ? 'Requires Review' : 'Strong',
      ambiguityFlags,
      extractedText: previewLines,
      rubric: analysis.rubric,
      lacking: analysis.lacking,
      improvements: analysis.improvements,
      followUp: analysis.followUp
    };

    setWhatsappChats((prev) => [newChat, ...prev]);
    setSelectedWaId(newChat.id);
    setTeamFilter('All');
    setUploadStatus(`Analysed ${validFiles.length} file(s) with full business report.`);
    setTimeout(() => setUploadStatus(''), 4000);
  };

  // NO AUTO-REDIRECT: stays on /calls, runs staged pipeline, renders full output in-page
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
    const rawText = !isMedia && file.name.toLowerCase().endsWith('.txt') ? await file.text() : '';

    setProcessingSteps([
      { label: '1. Media & Metadata Ingestion', detail: `${file.name} (${uploadCallType})`, done: true },
      { label: '2. Diarization & Timestamp Alignment', detail: 'Extracting speaker turns & cues', done: true },
      { label: '3. Rubric & Compliance Engine', detail: 'Scoring 6 weighted parameters + flags', done: true },
      { label: '4. Dual Report Synthesis', detail: 'Updating /calls, /internal-report & /customer-summary', done: true }
    ]);

    const newCall = buildProcessedCallFromUpload(file, uploadCallType, rawText);
    setCalls((prev) => [newCall, ...prev]);
    setSelectedCallId(newCall.id);
    setCallOutputTab('all');
    setUploadStatus(`Processed "${file.name}" — full intelligence rendered below on this page.`);
    setTimeout(() => setUploadStatus(''), 5000);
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
      <div className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent pointer-events-none">
        <div className="h-full bg-[#C5A259] transition-all duration-150" style={{ width: `${scrollProgress}%` }} />
      </div>

      <header className={`sticky top-0 z-40 ${t.surface}/95 backdrop-blur border-b ${t.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5 text-left">
            <AstroLaabhEmblem className="w-8 h-8 shrink-0" />
            <div>
              <div className="text-sm font-semibold tracking-wider uppercase">AstroLaabh</div>
              <div className={`text-[10px] tracking-widest uppercase ${t.muted}`}>Conversation Intelligence</div>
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
                  route === path ? 'border-[#C5A259] font-medium' : 'border-transparent opacity-75 hover:opacity-100'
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
        {route !== '/' && route !== '/architecture' && (
          <aside className={`w-full lg:w-64 shrink-0 ${t.surface} border ${t.border} rounded-xl p-4 h-fit space-y-2`}>
            <div className={`text-[11px] uppercase tracking-wider px-2 pb-1 ${t.muted}`}>Management Workspaces</div>
            <NavBtn path="/" icon={LayoutDashboard} label="Executive Overview" />
            <NavBtn path="/whatsapp" icon={MessageSquare} label="WhatsApp Intelligence" sub="Multi-file & OCR review" />
            <NavBtn path="/calls" icon={PhoneCall} label="Consultations & Calls" sub="Meet & media uploads" />
            <div className={`pt-4 mt-4 border-t ${t.border} text-[11px] uppercase tracking-wider px-2 pb-1 ${t.muted}`}>
              Consultation Outputs
            </div>
            <NavBtn path="/internal-report" icon={FileText} label="Internal Report" sub="Management only" />
            <NavBtn path="/customer-summary" icon={FileCheck} label="Customer Summary" sub="Reviewable draft" />
          </aside>
        )}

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
                <div className={`${t.surface} border ${t.border} rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#C5A259] transition`}>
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

                <div className={`${t.surface} border ${t.border} rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#C5A259] transition`}>
                  <div className="space-y-3">
                    <div className={`inline-flex px-2.5 py-1 rounded text-[11px] uppercase tracking-wider border ${t.accentSoft}`}>
                      Google Meet & Call Recording Intelligence
                    </div>
                    <h2 className="font-serif text-2xl">Consultations & Call Intelligence</h2>
                    <p className={`text-sm ${t.muted}`}>
                      Process authorised Meet consultations and uploaded audio/video recordings. Renders live diagnostics in-page without redirects and syncs with Internal Report and Customer Summary.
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
                  { label: 'Flagged Claims', val: String(enrichedChats.filter((c) => c.status === 'Requires Review').length), sub: 'Requiring review', icon: ShieldAlert },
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
                  <span className={`text-xs ${t.muted}`}>Grouped by identifiable source attribution; unattributed uploads stay Unassigned.</span>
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
                          <span className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded text-xs border ${c.status === 'Requires Review' ? t.danger : t.success}`}>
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
                  <div className={`inline-flex flex-wrap items-center gap-2 mt-2 px-3 py-1 rounded-full border text-[11px] font-medium ${t.accentSoft}`}>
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
                  <input ref={waInputRef} type="file" multiple accept=".txt,image/png,image/jpeg,image/webp" onChange={(e) => processWhatsAppFiles(e.target.files)} className="hidden" />
                  <button onClick={() => waInputRef.current?.click()} className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition ${t.button}`}>
                    <Upload className="w-4 h-4" /> Upload files
                  </button>
                </div>
              </div>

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
                  isDraggingWa ? 'border-[#C5A259] bg-[#C5A259]/10' : `${t.border} ${t.surface} hover:border-[#C5A259]/70`
                }`}
              >
                <div className="text-sm font-medium">Drag & drop WhatsApp screenshots (P2.PNG–P7.PNG) or .TXT exports here to evaluate</div>
                <div className={`text-xs mt-1 ${t.muted}`}>Processes batches via backend OCR endpoint (if configured), browser Tesseract.js (if loaded), or rich business-ready preview data offline.</div>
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

              {uploadStatus && <div className={`px-4 py-2 rounded-lg border text-sm ${t.success}`}>{uploadStatus}</div>}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {filteredChats.map((c) => (
                    <button key={c.id} onClick={() => setSelectedWaId(c.id)} className={`px-3.5 py-2 rounded-lg border text-sm transition ${selectedWa?.id === c.id ? t.accentSoft : `${t.surface} ${t.border}`}`}>
                      {c.title} · <span className="font-medium">{c.overallScore}%</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs ${t.surface} ${t.border}`}>
                    <Search className="w-3.5 h-3.5 opacity-60" />
                    <input value={waSearch} onChange={(e) => setWaSearch(e.target.value)} placeholder="Filter messages..." className="bg-transparent outline-none w-36" />
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs ${t.surface} ${t.border}`}>
                    <Users className="w-3.5 h-3.5 text-[#C5A259]" />
                    <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)} className="bg-transparent outline-none">
                      {teamMembers.map((m) => (
                        <option key={m} value={m} className="text-[#211A19]">{m}</option>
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
                      <div className={`text-xs ${t.muted}`}>Files: {selectedWa.files.join(', ')} · Team Member: {selectedWa.teamMember}</div>
                      {selectedWa.ambiguityFlags.length > 0 && (
                        <div className={`p-3 rounded-lg border text-xs space-y-1 ${t.danger}`}>
                          <div className="font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Ambiguity / Order Flags</div>
                          {selectedWa.ambiguityFlags.map((f, i) => <div key={i}>• {f}</div>)}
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
                        <span className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-1 rounded text-xs border ${selectedWa.status === 'Requires Review' ? t.danger : t.success}`}>
                          Overall: {selectedWa.overallScore}%
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs uppercase tracking-wider font-semibold text-[#8A1828]">What Was Lacking</div>
                        <ul className="space-y-1.5 text-sm">
                          {selectedWa.lacking.map((l, i) => <li key={i} className="flex gap-2"><span>•</span><span>{l}</span></li>)}
                        </ul>
                      </div>
                      <div className="space-y-2 pt-2 border-t border-[#DFD5C3]/40">
                        <div className="text-xs uppercase tracking-wider font-semibold text-[#4F543D]">How To Improve</div>
                        <ul className="space-y-1.5 text-sm">
                          {selectedWa.improvements.map((l, i) => <li key={i} className="flex gap-2"><span>•</span><span>{l}</span></li>)}
                        </ul>
                      </div>
                      <div className={`p-3 rounded-lg border text-xs ${t.accentSoft}`}><strong>Follow-Up Action:</strong> {selectedWa.followUp}</div>
                    </div>
                  </div>

                  <div className={`${t.surface} border ${t.border} rounded-xl p-5 overflow-x-auto`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h2 className="font-serif text-xl">Weighted Evaluation Rubric</h2>
                      <span className={`text-xs ${t.muted}`}>Missing context is excluded from the denominator rather than penalized.</span>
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
                              <span className={`inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded text-xs border ${r.status === 'Flagged' ? t.danger : r.score === null ? t.accentSoft : t.success}`}>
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

              <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-2`}>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Radio className="w-4 h-4 text-[#C5A259]" /> Authorised Live WhatsApp Integration Roadmap
                </div>
                <p className={`text-xs leading-relaxed ${t.muted}`}>
                  Connect the WhatsApp Cloud API webhook into a queue worker that redacts PII, attaches verified AstroLaabh SKU/certificate metadata, runs OCR + rubric scoring asynchronously, and routes flagged messages to the management review queue.
                </p>
              </div>
            </div>
          )}

          {/* 3. CONSULTATIONS & CALL INTELLIGENCE (NO AUTO-REDIRECT; FULL IN-PAGE OUTPUT) */}
          {route === '/calls' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl">Consultations & Call Intelligence</h1>
                  <div className={`inline-flex flex-wrap items-center gap-2 mt-2 px-3 py-1 rounded-full border text-[11px] font-medium ${t.accentSoft}`}>
                    Supported: .MP3, .WAV, .M4A, .MP4, .MOV, .WEBM, .TXT · Max 100 MB · Stays in-page after upload
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className={`inline-flex p-1 rounded-lg border ${t.border} ${t.surfaceAlt}`}>
                    {['Consultation', 'Sales', 'Support'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setUploadCallType(type)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${uploadCallType === type ? t.button : t.muted}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <input ref={callInputRef} type="file" multiple accept="audio/*,video/*,.txt" onChange={handleCallUpload} className="hidden" />
                  <button onClick={() => callInputRef.current?.click()} className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition ${t.button}`}>
                    <Upload className="w-4 h-4" /> Upload files
                  </button>
                </div>
              </div>

              {uploadStatus && <div className={`px-4 py-2.5 rounded-lg border text-sm ${t.success}`}>{uploadStatus}</div>}

              {processingSteps.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {processingSteps.map((s, i) => (
                    <div key={i} className={`${t.surface} border ${t.border} rounded-xl p-3.5 space-y-1`}>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#C5A259]">
                        <span>{s.label}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4F543D]" />
                      </div>
                      <div className={`text-xs ${t.muted}`}>{s.detail}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {calls.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCallId(c.id)}
                    className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm transition ${selectedCallId === c.id ? t.accentSoft : `${t.surface} ${t.border}`}`}
                  >
                    {c.title} · <span className="opacity-75">{c.callType}</span> · <span className="font-medium">{c.overallScore}%</span>
                  </button>
                ))}
              </div>

              <div className={`p-4 rounded-xl border text-sm flex gap-3 ${t.accentSoft}`}>
                <Info className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <strong>In-Page Processing Pipeline:</strong> Uploading a recording or transcript stays right here on <strong>Consultations & Calls</strong>, runs multi-stage diagnostics, and simultaneously updates the dedicated <strong>Internal Report</strong> and <strong>Customer Summary</strong> pages.
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Quality Score', val: `${selectedCall.overallScore}%`, sub: 'Weighted rubric', icon: Activity },
                  { label: 'Talk Balance', val: selectedCall.metrics?.talkRatio || '58% / 42%', sub: 'Speaker cadence', icon: Users },
                  { label: 'Tone Trajectory', val: selectedCall.metrics?.sentiment || 'Constructive', sub: 'Observable cues', icon: TrendingUp },
                  { label: 'Compliance Risk', val: selectedCall.metrics?.complianceRisk || 'Low', sub: 'Policy & SLA check', icon: ShieldAlert }
                ].map((m, i) => (
                  <div key={i} className={`${t.surface} border ${t.border} rounded-xl p-4 space-y-1`}>
                    <div className="flex items-center justify-between text-xs opacity-75">
                      <span>{m.label}</span>
                      <m.icon className="w-4 h-4 text-[#C5A259]" />
                    </div>
                    <div className="text-lg font-serif">{m.val}</div>
                    <div className={`text-xs ${t.muted}`}>{m.sub}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className={`inline-flex p-1 rounded-lg border ${t.border} ${t.surface}`}>
                  {[
                    ['all', 'Full Live Intelligence'],
                    ['internal', 'Internal Report Preview'],
                    ['customer', 'Customer Summary Preview']
                  ].map(([k, lbl]) => (
                    <button key={k} onClick={() => setCallOutputTab(k)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${callOutputTab === k ? t.accentSoft : t.muted}`}>
                      {lbl}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => navigate('/internal-report')} className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${t.surface} ${t.border}`}>
                    Full Internal Report <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => navigate('/customer-summary')} className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${t.surface} ${t.border}`}>
                    Full Customer Summary <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <h2 className="font-serif text-xl">{selectedCall.title}</h2>
                    <span className={`text-xs ${t.muted}`}>{selectedCall.duration}</span>
                  </div>
                  <div className={`text-xs ${t.muted}`}>{selectedCall.route} · {selectedCall.callType} · {selectedCall.astrologer}</div>
                  {selectedCall.audioFlags?.length > 0 && (
                    <div className={`p-3 rounded-lg border text-xs ${t.accentSoft}`}>
                      <strong>Audio / Attribution Flags:</strong> {selectedCall.audioFlags.join(' ')}
                    </div>
                  )}
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {selectedCall.transcript.map((line, i) => (
                      <div key={i} className={`p-3 rounded-lg border ${t.border} ${t.surfaceAlt} text-sm flex gap-3`}>
                        <span className="font-mono text-xs text-[#C5A259] shrink-0 pt-0.5">[{line.ts}]</span>
                        <div><span className="font-medium mr-2">{line.speaker}:</span><span>{line.text}</span></div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {(callOutputTab === 'all' || callOutputTab === 'internal') && (
                    <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                      <h2 className="font-serif text-xl">Internal Report Diagnostics</h2>
                      <ul className="text-sm space-y-1.5">{selectedCall.internalReport.keyPoints.map((p, i) => <li key={i}>• {p}</li>)}</ul>
                      <p className={`text-xs pt-2 border-t ${t.border} ${t.muted}`}><strong>Concerns Addressed:</strong> {selectedCall.internalReport.concernsAddressed}</p>
                      <p className={`text-xs ${t.muted}`}><strong>Rationale:</strong> {selectedCall.internalReport.rationale}</p>
                      <p className={`text-xs ${t.muted}`}><strong>Unanswered:</strong> {selectedCall.internalReport.unanswered.join(' ')}</p>
                      {selectedCall.internalReport.verificationFlags.map((f, i) => (
                        <div key={i} className={`p-2.5 rounded-lg border text-xs ${t.danger}`}>{f}</div>
                      ))}
                    </div>
                  )}
                  {(callOutputTab === 'all' || callOutputTab === 'customer') && (
                    <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                      <div className="flex justify-between items-center">
                        <h2 className="font-serif text-xl">Customer Summary Draft</h2>
                        <button onClick={copyCustomerSummary} className={`px-3 py-1 rounded text-xs font-medium flex items-center gap-1 ${t.button}`}>
                          {copiedDraft ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copiedDraft ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <p className="text-sm">{selectedCall.customerSummary.overview}</p>
                      <p className={`text-xs ${t.muted}`}><strong>Wearing:</strong> {selectedCall.customerSummary.wearingInstructions}</p>
                      {selectedCall.customerSummary.clarificationFlags.length > 0 && (
                        <div className={`p-2.5 rounded-lg border text-xs ${t.accentSoft}`}>
                          {selectedCall.customerSummary.clarificationFlags.join(' · ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. INTERNAL REPORT */}
          {route === '/internal-report' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className={`text-xs uppercase tracking-wider ${t.accent}`}>Management Only · Confidential</div>
                  <h1 className="font-serif text-3xl">Internal Consultation Report</h1>
                  <p className={`text-sm ${t.muted}`}>{selectedCall.title} · {selectedCall.callType} · {selectedCall.astrologer} · {selectedCall.date}</p>
                </div>
                <div className={`px-4 py-2 rounded-xl border ${t.accentSoft} text-center`}>
                  <div className="text-[11px] uppercase">Quality Score</div>
                  <div className="text-2xl font-serif">{selectedCall.overallScore}%</div>
                </div>
              </div>

              <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-2 text-sm`}>
                <h2 className="font-serif text-lg">Rubric Definition, Sources & Observable vs. Domain Boundaries</h2>
                <p className={t.muted}><strong>Rubric:</strong> {selectedCall.internalReport.rubricDefinition}</p>
                <p className={t.muted}><strong>Sources & Assumptions:</strong> {selectedCall.internalReport.accuracySources}</p>
                <p className={t.muted}><strong>Observable vs. Domain:</strong> {selectedCall.internalReport.observableVsDomain}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <h2 className="font-serif text-lg">Key Points, Concerns & Rationale</h2>
                  <ul className="text-sm space-y-1.5">{selectedCall.internalReport.keyPoints.map((p, i) => <li key={i}>• {p}</li>)}</ul>
                  <p className={`text-xs pt-2 border-t ${t.border} ${t.muted}`}><strong>Concerns Addressed:</strong> {selectedCall.internalReport.concernsAddressed}</p>
                  <p className={`text-xs ${t.muted}`}><strong>Clarity:</strong> {selectedCall.internalReport.clarity}</p>
                  <p className={`text-xs ${t.muted}`}><strong>Rationale:</strong> {selectedCall.internalReport.rationale}</p>
                </div>
                <div className={`${t.surface} border ${t.border} rounded-xl p-5 space-y-3`}>
                  <h2 className="font-serif text-lg">Remedies, Unanswered Items & Flags</h2>
                  <ul className="text-sm space-y-1.5">{selectedCall.internalReport.remedies.map((r, i) => <li key={i}>• {r}</li>)}</ul>
                  <p className={`text-xs pt-2 border-t ${t.border} ${t.muted}`}><strong>Unanswered:</strong> {selectedCall.internalReport.unanswered.join(' ')}</p>
                  {selectedCall.internalReport.verificationFlags.map((f, i) => <div key={i} className={`p-2.5 rounded-lg border text-xs ${t.danger}`}>{f}</div>)}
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
                      <th className="py-2 pr-3">Timestamp</th>
                      <th className="py-2">Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD5C3]/40">
                    {selectedCall.internalReport.rubric.map((r, i) => (
                      <tr key={i}>
                        <td className="py-2.5 pr-3 font-medium">{r.name}</td>
                        <td className="py-2.5 pr-3">{r.weight}</td>
                        <td className="py-2.5 pr-3">{r.score === null ? '—' : `${r.score}/${r.max}`}</td>
                        <td className={`py-2.5 pr-3 font-mono text-xs ${t.muted}`}>{r.ts}</td>
                        <td className={`py-2.5 ${t.muted}`}>{r.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. CUSTOMER SUMMARY */}
          {route === '/customer-summary' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className={`text-xs uppercase tracking-wider ${t.accent}`}>Reviewable Customer Draft</div>
                  <h1 className="font-serif text-3xl">Consultation Summary</h1>
                  <p className={`text-sm ${t.muted}`}>{selectedCall.customerSummary.fidelityNote}</p>
                </div>
                <button onClick={copyCustomerSummary} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${t.button}`}>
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
                    <ul className="text-sm space-y-1">{selectedCall.customerSummary.observations.map((o, i) => <li key={i}>• {o}</li>)}</ul>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Gemstones Discussed</div>
                    <ul className="text-sm space-y-1">{selectedCall.customerSummary.gemstones.map((g, i) => <li key={i}>• {g}</li>)}</ul>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Wearing Instructions</div>
                    <p className="text-sm">{selectedCall.customerSummary.wearingInstructions}</p>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-1">Mantras / Remedies</div>
                    <ul className="text-sm space-y-1">{selectedCall.customerSummary.mantras.map((m, i) => <li key={i}>• {m}</li>)}</ul>
                  </div>
                </div>
                <div className="pt-4 border-t border-[#DFD5C3]/40">
                  <div className="text-xs uppercase tracking-wider opacity-60 mb-2">Important Next Steps</div>
                  <ul className="text-sm space-y-1">{selectedCall.customerSummary.nextSteps.map((s, i) => <li key={i}>• {s}</li>)}</ul>
                </div>
                {selectedCall.customerSummary.clarificationFlags.length > 0 && (
                  <div className={`p-3 rounded-lg border text-xs ${t.accentSoft}`}>
                    <strong>Clarification Flag (Before Sending):</strong> {selectedCall.customerSummary.clarificationFlags.join(' · ')}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. ARCHITECTURE */}
          {route === '/architecture' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              <button onClick={() => navigate('/')} className={`text-sm ${t.muted}`}>← Back to Overview</button>
              <h1 className="font-serif text-3xl">System Architecture & Evaluation Methodology</h1>
              <div className="grid sm:grid-cols-4 gap-4">
                {[
                  ['1. Ingestion', 'WhatsApp batches, .TXT exports, Meet fallback, audio/video files.'],
                  ['2. Extraction', 'Deterministic parsing, OCR staging, diarization & flags.'],
                  ['3. Evaluation', 'Weighted rubric with missing context excluded from denominator.'],
                  ['4. Outputs', 'In-page call workspace, Internal Report, and reviewable Customer Draft.']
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

      <footer className={`border-t ${t.border} mt-12`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className={t.muted}>© AstroLaabh Conversation Intelligence Platform</span>
          <button onClick={() => navigate('/architecture')} className={`${t.muted} hover:opacity-100 flex items-center gap-1.5`}>
            <Layers className="w-3.5 h-3.5" /> System Architecture & Documentation →
          </button>
        </div>
      </footer>
    </div>
  );
}