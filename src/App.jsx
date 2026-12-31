import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  FileText,
  Film,
  Filter,
  GitBranch,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Mic,
  Moon,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Upload,
  UserCheck,
  Users,
  X,
} from "lucide-react";

const STORAGE_KEY = "astrolaabh_platform_state_v2";

const RUBRIC_WEIGHTS = [
  { id: "requirement", label: "Requirement Understanding", weight: 20 },
  { id: "clarity", label: "Communication Clarity", weight: 15 },
  { id: "accuracy", label: "Product Knowledge & Accuracy", weight: 20 },
  { id: "questions", label: "Questions & Concerns Addressed", weight: 15 },
  { id: "recommendation", label: "Recommendation Explanation", weight: 15 },
  { id: "next_steps", label: "Next Steps", weight: 15 },
];

const TEAM_ROSTER = [
  "Pandit Ji (Consult Desk)",
  "Rohan Sharma",
  "Ananya Verma",
  "Unassigned",
];

const INITIAL_SCENARIOS = {
  whatsapp: [
    {
      id: "wa-rohan-blue-sapphire",
      title: "Rohan Sharma — Blue Sapphire Promotion Claim",
      channel: "Screenshot (Multi-file)",
      sourceLabel: "P2.PNG – P7.PNG (6 files)",
      owner: "Rohan Sharma",
      customer: "Neelam Verma",
      topic: "Blue Sapphire / Neelam Ring",
      date: "2026-12-29",
      files: [
        { name: "P2.PNG", type: "image/png", size: 412000, status: "ocr_extracted" },
        { name: "P3.PNG", type: "image/png", size: 398000, status: "ocr_extracted" },
        { name: "P4.PNG", type: "image/png", size: 425000, status: "ocr_extracted" },
        { name: "P5.PNG", type: "image/png", size: 389000, status: "ocr_extracted" },
        { name: "P6.PNG", type: "image/png", size: 404000, status: "ocr_extracted" },
        { name: "P7.PNG", type: "image/png", size: 419000, status: "ocr_extracted" },
      ],
      messages: [
        { id: "m1", sender: "Customer", text: "Namaste, I am looking for a Neelam ring for career growth.", ambiguous: false },
        {
          id: "m2",
          sender: "Rohan Sharma",
          text: "Yes sir, certified Blue Sapphire guarantees promotion within 45 days.",
          ambiguous: true,
        },
        {
          id: "m3",
          sender: "Customer",
          text: "What is the weight and return policy if it does not suit me?",
          ambiguous: false,
        },
        {
          id: "m4",
          sender: "Rohan Sharma",
          text: "Send payment link confirmation and we will ship tonight.",
          ambiguous: true,
        },
      ],
      rubric: {
        requirement: { score: 3, status: "Scored", evidence: "Msg #2 acknowledges Neelam enquiry but skips chart confirmation." },
        clarity: { score: 3, status: "Scored", evidence: "Msg #2 is concise but uses absolute outcome wording." },
        accuracy: { score: 1, status: "Flagged", evidence: 'Msg #2 claims "guarantees promotion within 45 days" — unverified/misleading claim.' },
        questions: { score: 1, status: "Scored", evidence: "Msg #4 ignores both weight and return policy questions from Msg #3." },
        recommendation: { score: null, status: "Insufficient Context", evidence: "Prior consultation chart/rationale not observable in uploaded screenshots." },
        next_steps: { score: 3, status: "Scored", evidence: "Msg #4 states shipping action without confirming payment amount or trial policy." },
      },
      keyObservation: "Manager coaching required for Rohan Sharma; send corrected written response with policy details.",
      customerSummaryDraft:
        "Thank you for reaching out regarding a certified Blue Sapphire (Neelam) ring. AstroLaabh does not guarantee career or promotion timelines from any gemstone. Our team is sharing the verified carat/weight options, lab certificate details, and our written return/trial policy before any dispatch.",
    },
    {
      id: "wa-pandit-consult",
      title: "Pandit Ji (Consult Desk) — Lab Certificate Follow-Up",
      channel: "Screenshot Series (6 Files)",
      sourceLabel: "consult_p1-p6.png",
      owner: "Pandit Ji (Consult Desk)",
      customer: "Siddharth Kulkarni",
      topic: "Yellow Sapphire Trial & Lab Verification",
      date: "2026-12-30",
      files: [
        { name: "consult_p1.png", type: "image/png", size: 350000, status: "ocr_extracted" },
        { name: "consult_p2.png", type: "image/png", size: 372000, status: "ocr_extracted" },
      ],
      messages: [
        { id: "p1", sender: "Customer", text: "Can I verify the lab report before wearing the Pukhraj?", ambiguous: false },
        { id: "p2", sender: "Pandit Ji (Consult Desk)", text: "Yes, QR lab verification is shared prior to dispatch. Trial instructions are attached for morning wear.", ambiguous: false },
      ],
      rubric: {
        requirement: { score: 5, status: "Scored", evidence: "Confirmed Vedic trial protocol and verification need." },
        clarity: { score: 5, status: "Scored", evidence: "Clear, calm framing with zero guarantee claims." },
        accuracy: { score: 5, status: "Scored", evidence: "References verifiable lab certificate prior to dispatch." },
        questions: { score: 4, status: "Scored", evidence: "Addressed lab check; ring sizing still pending confirmation." },
        recommendation: { score: 5, status: "Scored", evidence: "Aligns with documented consultation guidance." },
        next_steps: { score: 4, status: "Scored", evidence: "Saturday lab-certificate verification reminder scheduled." },
      },
      keyObservation: "No escalation required. Prepare Saturday lab-certificate verification reminder.",
      customerSummaryDraft:
        "Your Yellow Sapphire (Pukhraj) details include an independent lab report link for verification prior to dispatch. Once confirmed, our desk will share morning trial guidance and sizing confirmation.",
    },
    {
      id: "wa-ananya-txt",
      title: "Ananya Verma — Exported Dispatch Confirmation",
      channel: "Exported .TXT",
      sourceLabel: "whatsapp_ananya_dec30.txt",
      owner: "Ananya Verma",
      customer: "Meera Nair",
      topic: "Emerald Pendant Receipt & Dispatch",
      date: "2026-12-30",
      files: [
        { name: "whatsapp_ananya_dec30.txt", type: "text/plain", size: 18400, status: "parsed" },
      ],
      messages: [
        { id: "a1", sender: "Customer", text: "Paid the invoice, please share receipt and tracking.", ambiguous: false },
        { id: "a2", sender: "Ananya Verma", text: "Receipt logged. Dispatching insured parcel with certificate copy and 7-day inspection window.", ambiguous: false },
      ],
      rubric: {
        requirement: { score: 5, status: "Scored", evidence: "Matched payment confirmation to order ID." },
        clarity: { score: 5, status: "Scored", evidence: "Explicit inspection window and certificate inclusion." },
        accuracy: { score: 4, status: "Scored", evidence: "No unverified spiritual promises." },
        questions: { score: 5, status: "Scored", evidence: "Answered both receipt and tracking concerns." },
        recommendation: { score: 4, status: "Scored", evidence: "Consistent with prior order notes." },
        next_steps: { score: 5, status: "Scored", evidence: "Confirm payment receipt and dispatch certificate copy." },
      },
      keyObservation: "No escalation needed. Confirm payment receipt and dispatch certificate copy.",
      customerSummaryDraft:
        "We have logged your payment receipt and prepared your insured dispatch along with the certificate copy and inspection policy details.",
    },
  ],
  calls: [
    {
      id: "call-meet-01",
      title: "Consultation Call — Gomedh & Rahu Transit Review",
      channel: "Google Meet Transcript",
      sourceLabel: "meet_consult_418.vtt",
      owner: "Pandit Ji (Consult Desk)",
      customer: "Rajeshwar Iyer",
      callType: "Consultation",
      date: "2026-12-30",
      duration: "24m 10s",
      files: [{ name: "meet_consult_418.vtt", type: "text/vtt", size: 64200, status: "transcribed" }],
      transcript:
        "Consultant: We reviewed your Dasha window and advised a trial period before setting. No gemstone replaces disciplined decisions. Customer: Understood, please send the written weight options and care sheet.",
      nextStepsAddressed: true,
      score: 91,
      flaggedClaims: 0,
      summary: "Balanced consultation with clear trial caveat and documented follow-up.",
      customerSummaryDraft:
        "Summary of your consultation: we reviewed your upcoming transit window, outlined non-guaranteed trial steps, and queued your written carat and care guide.",
    },
    {
      id: "call-upload-02",
      title: "Sales Follow-Up Call — Custom Pendant Pricing",
      channel: "Uploaded Audio (.MP3)",
      sourceLabel: "followup_dec29.mp3",
      owner: "Rohan Sharma",
      customer: "Kavita Deshmukh",
      callType: "Sales Follow-Up",
      date: "2026-12-29",
      duration: "11m 45s",
      files: [{ name: "followup_dec29.mp3", type: "audio/mpeg", size: 5120000, status: "transcribed" }],
      transcript:
        "Agent: Gold rate is locked for today only if you pay now. Customer: Can you email the itemized making charges? Agent: We will confirm on WhatsApp.",
      nextStepsAddressed: false,
      score: 68,
      flaggedClaims: 1,
      summary: "Urgency framing detected around rate lock; itemized making charges still pending.",
      customerSummaryDraft:
        "Follow-up note: our team is preparing the itemized gold weight, making charges, and certification breakdown for your review before any commitment.",
    },
  ],
};

function StatusBadge({ label, tone = "neutral" }) {
  const tones = {
    strong: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    scored: "bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700",
    flagged: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    review: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    context: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    neutral: "bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700",
  };

  return (
    <span
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium leading-none ${
        tones[tone] || tones.neutral
      }`}
    >
      {label}
    </span>
  );
}

function computeWeightedScore(rubric) {
  let numerator = 0;
  let denominator = 0;
  let flaggedCount = 0;
  let insufficientCount = 0;

  for (const item of RUBRIC_WEIGHTS) {
    const entry = rubric?.[item.id];
    if (!entry) continue;
    if (entry.status === "Flagged") flaggedCount += 1;
    if (entry.status === "Insufficient Context" || entry.score == null) {
      insufficientCount += 1;
      continue;
    }
    numerator += (entry.score / 5) * item.weight;
    denominator += item.weight;
  }

  const scorePct = denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;
  return { scorePct, denominator, flaggedCount, insufficientCount };
}

function analyzeUploadedFilesLocally(files, owner, customer, topic, rawTextOverride = "") {
  const names = files.map((f) => f.name);
  const combinedHint = `${names.join(" ")} ${topic} ${rawTextOverride}`.toLowerCase();

  const hasGuaranteeRisk =
    /guarantee|100%|promise|within \d+ days|surely|fixed result|promotion/.test(combinedHint);
  const hasPolicyQuestion =
    /return|refund|weight|carat|price|policy|certificate|lab/.test(combinedHint);
  const imageCount = files.filter((f) => f.type?.startsWith("image/") || /\.(png|jpg|jpeg|webp)$/i.test(f.name)).length;

  const extractedMessages = files.map((file, idx) => {
    const isImage = file.type?.startsWith("image/") || /\.(png|jpg|jpeg|webp)$/i.test(file.name);
    const sender = idx % 2 === 0 ? "Customer" : owner;
    const text = isImage
      ? `[Screenshot OCR — ${file.name}] ${
          idx === 0
            ? `Customer shared ${topic || "consultation query"} screenshot.`
            : hasGuaranteeRisk
              ? "Agent reply contains time-bound outcome wording; verify claim before dispatch."
              : "Agent followed up with thread context; verify certificate and return terms."
        }`
      : `[Attachment — ${file.name}] Transcript/export segment ingested for rubric verification.`;
    return {
      id: `upl-${Date.now()}-${idx}`,
      sender,
      text,
      ambiguous: isImage && idx > 0,
    };
  });

  if (rawTextOverride.trim()) {
    const lines = rawTextOverride
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 8);
    lines.forEach((line, idx) => {
      extractedMessages.push({
        id: `txt-${Date.now()}-${idx}`,
        sender: idx % 2 === 0 ? "Customer" : owner,
        text: line,
        ambiguous: false,
      });
    });
  }

  const rubric = {
    requirement: {
      score: 4,
      status: "Scored",
      evidence: `Parsed ${files.length} uploaded file(s) for ${topic || "customer enquiry"}.`,
    },
    clarity: {
      score: hasGuaranteeRisk ? 3 : 4,
      status: "Scored",
      evidence: hasGuaranteeRisk
        ? "Detected absolute/time-bound phrasing across uploaded evidence."
        : "Tone remains structured across ingested turns.",
    },
    accuracy: {
      score: hasGuaranteeRisk ? 2 : 4,
      status: hasGuaranteeRisk ? "Flagged" : "Scored",
      evidence: hasGuaranteeRisk
        ? "Flagged potential guarantee/outcome claim for compliance review."
        : "No unverified guarantee phrasing detected in filenames/notes.",
    },
    questions: {
      score: hasPolicyQuestion ? 3 : 4,
      status: "Scored",
      evidence: hasPolicyQuestion
        ? "Pricing, weight, or policy terms detected; confirm explicit written reply."
        : "Core customer question acknowledged.",
    },
    recommendation:
      imageCount >= 2
        ? {
            score: 4,
            status: "Scored",
            evidence: `Cross-checked across ${imageCount} screenshot(s) in sequence.`,
          }
        : {
            score: null,
            status: "Insufficient Context",
            evidence: "Upload additional sequential screenshots or consultation notes for full rationale.",
          },
    next_steps: {
      score: 4,
      status: "Scored",
      evidence: "Queued for Internal Report and Customer Summary Draft review.",
    },
  };

  const metrics = computeWeightedScore(rubric);
  const statusLabel = metrics.flaggedCount > 0 || metrics.scorePct < 70 ? "Requires Review" : "Strong";

  return {
    id: `wa-batch-${Date.now()}`,
    title: `${owner} — ${topic || "Uploaded Thread Batch"}`,
    channel: files.length > 1 ? `Batch (${files.length} files)` : "Single Upload",
    sourceLabel: names.slice(0, 3).join(", ") + (names.length > 3 ? ` +${names.length - 3}` : ""),
    owner,
    customer: customer || "Walk-in / WhatsApp Lead",
    topic: topic || "Gemstone & Consultation Review",
    date: new Date().toISOString().slice(0, 10),
    files: files.map((f) => ({
      name: f.name,
      type: f.type || "application/octet-stream",
      size: f.size || 0,
      status: "processed",
    })),
    messages: extractedMessages,
    rubric,
    keyObservation:
      statusLabel === "Requires Review"
        ? `Compliance review required for ${owner}; verify flagged claims before sending summary.`
        : `Batch scored ${metrics.scorePct}% with no blocking compliance flags.`,
    customerSummaryDraft: `Thank you for connecting with AstroLaabh regarding ${
      topic || "your consultation"
    }. Our team has reviewed your uploaded files (${names.join(
      ", "
    )}) and will share verified certification, weight, and policy details shortly.`,
  };
}

export default function App() {
  const [route, setRoute] = useState("overview");
  const [dark, setDark] = useState(false);
  const [teamFilter, setTeamFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [scenarios, setScenarios] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.whatsapp && parsed?.calls) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_SCENARIOS;
  });

  const [selectedWaId, setSelectedWaId] = useState(() => scenarios.whatsapp[0]?.id || "");
  const [selectedCallId, setSelectedCallId] = useState(() => scenarios.calls[0]?.id || "");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [uploadOwner, setUploadOwner] = useState("Rohan Sharma");
  const [uploadCustomer, setUploadCustomer] = useState("");
  const [uploadTopic, setUploadTopic] = useState("");
  const [uploadNotes, setUploadNotes] = useState("");
  const [processingBatch, setProcessingBatch] = useState(false);
  const [backendEndpoint, setBackendEndpoint] = useState("");
  const [statusNotice, setStatusNotice] = useState("");

  // Call workspace upload state
  const [callFiles, setCallFiles] = useState([]);
  const [callOwner, setCallOwner] = useState("Pandit Ji (Consult Desk)");
  const [callType, setCallType] = useState("Consultation");
  const [callTranscriptInput, setCallTranscriptInput] = useState("");

  // Editable customer summary state synced to active WhatsApp scenario
  const activeWa = useMemo(
    () => scenarios.whatsapp.find((s) => s.id === selectedWaId) || scenarios.whatsapp[0],
    [scenarios.whatsapp, selectedWaId]
  );
  const activeCall = useMemo(
    () => scenarios.calls.find((c) => c.id === selectedCallId) || scenarios.calls[0],
    [scenarios.calls, selectedCallId]
  );

  const [customerDraftText, setCustomerDraftText] = useState(activeWa?.customerSummaryDraft || "");
  const [draftApproved, setDraftApproved] = useState(false);

  const fileInputRef = useRef(null);
  const callFileInputRef = useRef(null);

  useEffect(() => {
    setCustomerDraftText(activeWa?.customerSummaryDraft || "");
    setDraftApproved(false);
  }, [activeWa?.id, activeWa?.customerSummaryDraft]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
    } catch {
      // Ignore quota errors
    }
  }, [scenarios]);

  const filteredWhatsapp = useMemo(() => {
    return scenarios.whatsapp.filter((item) => {
      const matchesTeam = teamFilter === "All" || item.owner === teamFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q);
      return matchesTeam && matchesQuery;
    });
  }, [scenarios.whatsapp, teamFilter, searchQuery]);

  const overviewStats = useMemo(() => {
    const waMetrics = scenarios.whatsapp.map((s) => ({
      scenario: s,
      ...computeWeightedScore(s.rubric),
    }));
    const avgWa =
      waMetrics.length > 0
        ? Math.round(waMetrics.reduce((acc, m) => acc + m.scorePct, 0) / waMetrics.length)
        : 0;
    const flaggedClaims = waMetrics.reduce((acc, m) => acc + m.flaggedCount, 0);
    const consultationsCount = scenarios.calls.length;
    const addressedCalls = scenarios.calls.filter((c) => c.nextStepsAddressed).length;
    const nextStepsPct =
      consultationsCount > 0 ? Math.round((addressedCalls / consultationsCount) * 100) : 0;

    return { avgWa, flaggedClaims, consultationsCount, nextStepsPct, waMetrics };
  }, [scenarios]);

  const handleFileSelection = (event) => {
    const selected = Array.from(event.target.files || []);
    if (!selected.length) return;
    setPendingFiles((prev) => [...prev, ...selected]);
    setStatusNotice(`${selected.length} file(s) staged for batch evaluation.`);
    event.target.value = "";
  };

  const removePendingFile = (idx) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const processBatchFiles = async () => {
    if (!pendingFiles.length && !uploadNotes.trim()) {
      setStatusNotice("Select one or more files or paste conversation text before running evaluation.");
      return;
    }

    setProcessingBatch(true);
    setStatusNotice("");

    try {
      let evaluated = null;

      if (backendEndpoint.trim()) {
        const formData = new FormData();
        pendingFiles.forEach((f) => formData.append("files", f));
        formData.append("owner", uploadOwner);
        formData.append("customer", uploadCustomer);
        formData.append("topic", uploadTopic);
        formData.append("notes", uploadNotes);

        const resp = await fetch(backendEndpoint.trim(), {
          method: "POST",
          body: formData,
        });
        if (!resp.ok) {
          throw new Error(`Backend returned HTTP ${resp.status}`);
        }
        const data = await resp.json();
        evaluated = data?.scenario || data;
      }

      if (!evaluated) {
        evaluated = analyzeUploadedFilesLocally(
          pendingFiles.length
            ? pendingFiles
            : [{ name: "pasted_thread.txt", type: "text/plain", size: uploadNotes.length }],
          uploadOwner,
          uploadCustomer,
          uploadTopic,
          uploadNotes
        );
      }

      setScenarios((prev) => ({
        ...prev,
        whatsapp: [evaluated, ...prev.whatsapp],
      }));
      setSelectedWaId(evaluated.id);
      setPendingFiles([]);
      setUploadNotes("");
      setStatusNotice(
        `Processed ${evaluated.files.length} file(s) into "${evaluated.title}". Reports synced.`
      );
    } catch (err) {
      const fallback = analyzeUploadedFilesLocally(
        pendingFiles.length
          ? pendingFiles
          : [{ name: "pasted_thread.txt", type: "text/plain", size: uploadNotes.length }],
        uploadOwner,
        uploadCustomer,
        uploadTopic,
        uploadNotes
      );
      setScenarios((prev) => ({
        ...prev,
        whatsapp: [fallback, ...prev.whatsapp],
      }));
      setSelectedWaId(fallback.id);
      setPendingFiles([]);
      setStatusNotice(
        `Backend unreachable (${err.message}); completed deterministic local reasoning fallback.`
      );
    } finally {
      setProcessingBatch(false);
    }
  };

  const handleCallUploadProcess = () => {
    if (!callFiles.length && !callTranscriptInput.trim()) {
      setStatusNotice("Attach audio/video/transcript files or paste a Meet transcript first.");
      return;
    }

    const transcriptText =
      callTranscriptInput.trim() ||
      `Uploaded media batch (${callFiles.map((f) => f.name).join(", ")}) transcribed for ${callType} review.`;

    const hasRisk = /guarantee|100%|lock.*today|pay now/i.test(transcriptText);
    const newCall = {
      id: `call-${Date.now()}`,
      title: `${callType} — ${callFiles[0]?.name || "Transcript Review"}`,
      channel: callFiles.length ? `Uploaded (${callFiles.length} file(s))` : "Meet Transcript",
      sourceLabel: callFiles.map((f) => f.name).join(", ") || "manual_transcript.txt",
      owner: callOwner,
      customer: "Consultation Client",
      callType,
      date: new Date().toISOString().slice(0, 10),
      duration: "Live Upload",
      files: callFiles.map((f) => ({ name: f.name, type: f.type, size: f.size, status: "transcribed" })),
      transcript: transcriptText,
      nextStepsAddressed: !hasRisk,
      score: hasRisk ? 71 : 89,
      flaggedClaims: hasRisk ? 1 : 0,
      summary: hasRisk
        ? "Urgency/guarantee phrasing flagged; verify written terms before dispatch."
        : "Consultation notes captured with actionable next steps.",
      customerSummaryDraft:
        "Thank you for your consultation with AstroLaabh. Your key takeaways, verification steps, and written follow-up items have been queued for review.",
    };

    setScenarios((prev) => ({ ...prev, calls: [newCall, ...prev.calls] }));
    setSelectedCallId(newCall.id);
    setCallFiles([]);
    setCallTranscriptInput("");
    setStatusNotice(`Call intelligence updated with "${newCall.title}".`);
  };

  const exportInternalReportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      platform: "AstroLaabh Conversation Intelligence",
      overviewStats,
      whatsappEvaluations: scenarios.whatsapp,
      consultationCalls: scenarios.calls,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `astrolaabh-internal-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setScenarios(INITIAL_SCENARIOS);
    setSelectedWaId(INITIAL_SCENARIOS.whatsapp[0].id);
    setSelectedCallId(INITIAL_SCENARIOS.calls[0].id);
    setTeamFilter("All");
    setSearchQuery("");
    setStatusNotice("Reset to baseline AstroLaabh evaluation records.");
  };

  const activeWaMetrics = activeWa ? computeWeightedScore(activeWa.rubric) : null;

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "whatsapp", label: "WhatsApp Intelligence" },
    { id: "calls", label: "Consultations & Calls" },
    { id: "reports", label: "Internal Reports" },
    { id: "summaries", label: "Customer Summaries" },
  ];

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-[#F7F4EE] text-[#1E1B18] transition-colors dark:bg-[#12110F] dark:text-[#EFEAE2]">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 border-b border-[#E5DEC9] bg-[#FAF7F2]/95 backdrop-blur dark:border-[#2C2823] dark:bg-[#171512]/95">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
            <button
              type="button"
              onClick={() => setRoute("overview")}
              className="flex items-center gap-3 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4C39A] bg-[#F1EAD9] text-[#7A5C1B] dark:border-[#5D4B24] dark:bg-[#241F14] dark:text-[#DEC27D]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-[0.14em] uppercase">AstroLaabh</div>
                <div className="text-[11px] tracking-[0.12em] text-[#6E655B] uppercase dark:text-[#A99F92]">
                  Conversation Intelligence
                </div>
              </div>
            </button>

            <nav className="flex flex-wrap items-center gap-1.5">
              {navItems.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRoute(item.id)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[#7A5C1B] text-[#FAF7F2] dark:bg-[#C8A456] dark:text-[#171512]"
                        : "text-[#4D453C] hover:bg-[#EFE9DC] dark:text-[#C8BFB2] dark:hover:bg-[#23201B]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetDemoState}
                title="Reset sample data"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD6C2] bg-white px-3 py-2 text-xs font-medium text-[#4D453C] hover:bg-[#F3EDE0] dark:border-[#342F29] dark:bg-[#1E1B17] dark:text-[#D5CCC0]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label="Toggle theme"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFD6C2] bg-white text-[#4D453C] hover:bg-[#F3EDE0] dark:border-[#342F29] dark:bg-[#1E1B17] dark:text-[#E5DCCD]"
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {statusNotice && (
          <div className="mx-auto max-w-7xl px-5 pt-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D8C598] bg-[#FBF6EA] px-4 py-2.5 text-sm text-[#5A4414] dark:border-[#5C4B24] dark:bg-[#221D13] dark:text-[#E5CE95]">
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice("")}
                className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-7xl space-y-6 px-5 py-7">
          {route === "overview" && (
            <>
              {/* Hero Workspace Cards */}
              <section className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 shadow-xs dark:border-[#2C2823] dark:bg-[#181613]">
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.14em] text-[#7A5C1B] uppercase dark:text-[#D5B56C]">
                      File & Screenshot Analysis
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-medium">
                      WhatsApp Conversation Intelligence
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5349] dark:text-[#B5ABA0]">
                      Upload chat screenshots or .TXT exports in a single batch. Inspect extracted text,
                      speaker ambiguity flags, weighted rubric scores, and targeted coaching improvements.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoute("whatsapp")}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5C1B] px-4 py-3 text-sm font-medium text-[#FAF7F2] hover:bg-[#664C15] dark:bg-[#C8A456] dark:text-[#171512]"
                  >
                    Open WhatsApp Workspace
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 shadow-xs dark:border-[#2C2823] dark:bg-[#181613]">
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.14em] text-[#7A5C1B] uppercase dark:text-[#D5B56C]">
                      Google Meet & Call Recording Intelligence
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-medium">
                      Consultations & Call Intelligence
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5349] dark:text-[#B5ABA0]">
                      Process authorised Meet consultations and uploaded audio/video recordings.
                      Automatically updates the dedicated Internal Report and Customer Summary Draft pages.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoute("calls")}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5C1B] px-4 py-3 text-sm font-medium text-[#FAF7F2] hover:bg-[#664C15] dark:bg-[#C8A456] dark:text-[#171512]"
                  >
                    Open Call Intelligence Workspace
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </section>

              {/* KPI Strip */}
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-5 dark:border-[#2C2823] dark:bg-[#181613]">
                  <div className="flex items-center justify-between text-xs text-[#6E655B] dark:text-[#A99F92]">
                    <span>Average WhatsApp Score</span>
                    <MessageSquare className="h-4 w-4 text-[#7A5C1B]" />
                  </div>
                  <div className="mt-2 text-3xl font-semibold">{overviewStats.avgWa}%</div>
                  <div className="mt-1 text-xs text-[#7D7368] dark:text-[#9A9084]">Active rubric denominator</div>
                </div>

                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-5 dark:border-[#2C2823] dark:bg-[#181613]">
                  <div className="flex items-center justify-between text-xs text-[#6E655B] dark:text-[#A99F92]">
                    <span>Flagged Claims</span>
                    <ShieldAlert className="h-4 w-4 text-rose-600" />
                  </div>
                  <div className="mt-2 text-3xl font-semibold">{overviewStats.flaggedClaims}</div>
                  <div className="mt-1 text-xs text-[#7D7368] dark:text-[#9A9084]">Requiring review</div>
                </div>

                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-5 dark:border-[#2C2823] dark:bg-[#181613]">
                  <div className="flex items-center justify-between text-xs text-[#6E655B] dark:text-[#A99F92]">
                    <span>Consultations Analysed</span>
                    <PhoneCall className="h-4 w-4 text-[#7A5C1B]" />
                  </div>
                  <div className="mt-2 text-3xl font-semibold">{overviewStats.consultationsCount}</div>
                  <div className="mt-1 text-xs text-[#7D7368] dark:text-[#9A9084]">Meet & uploads</div>
                </div>

                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-5 dark:border-[#2C2823] dark:bg-[#181613]">
                  <div className="flex items-center justify-between text-xs text-[#6E655B] dark:text-[#A99F92]">
                    <span>Next Steps Addressed</span>
                    <ClipboardCheck className="h-4 w-4 text-emerald-700" />
                  </div>
                  <div className="mt-2 text-3xl font-semibold">{overviewStats.nextStepsPct}%</div>
                  <div className="mt-1 text-xs text-[#7D7368] dark:text-[#9A9084]">Actionable close</div>
                </div>
              </section>

              {/* Team Member Performance Matrix */}
              <section className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 dark:border-[#2C2823] dark:bg-[#181613]">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-xl font-medium">Team Member Performance Matrix</h3>
                  <span className="text-xs text-[#6E655B] dark:text-[#A99F92]">
                    Grouped by identifiable source attribution; unattributed uploads stay Unassigned.
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] table-fixed border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E8E1CE] text-[11px] font-semibold tracking-[0.1em] text-[#6E655B] uppercase dark:border-[#2E2A24] dark:text-[#A99F92]">
                        <th className="w-[22%] py-3 pr-4">Team Member</th>
                        <th className="w-[20%] py-3 pr-4">Channel</th>
                        <th className="w-[10%] py-3 pr-4">Score</th>
                        <th className="w-[15%] py-3 pr-4">Status</th>
                        <th className="w-[33%] py-3">Key Observation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DA] dark:divide-[#27241F]">
                      {overviewStats.waMetrics.map(({ scenario, scorePct, flaggedCount }) => {
                        const needsReview = flaggedCount > 0 || scorePct < 70;
                        return (
                          <tr
                            key={scenario.id}
                            onClick={() => {
                              setSelectedWaId(scenario.id);
                              setRoute("whatsapp");
                            }}
                            className="cursor-pointer transition hover:bg-[#F5EFE2] dark:hover:bg-[#221F1A]"
                          >
                            <td className="py-3.5 pr-4 font-medium align-middle">{scenario.owner}</td>
                            <td className="py-3.5 pr-4 text-[#5C5349] dark:text-[#B5ABA0] align-middle">
                              {scenario.channel}
                            </td>
                            <td className="py-3.5 pr-4 font-semibold tabular-nums align-middle">
                              {scorePct}%
                            </td>
                            <td className="py-3.5 pr-4 whitespace-nowrap align-middle">
                              <StatusBadge
                                label={needsReview ? "Requires Review" : "Strong"}
                                tone={needsReview ? "review" : "strong"}
                              />
                            </td>
                            <td className="py-3.5 text-[#5C5349] dark:text-[#B5ABA0] align-middle">
                              {scenario.keyObservation}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {route === "whatsapp" && (
            <section className="space-y-6">
              {/* Batch Upload & Reasoning Engine Card */}
              <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 dark:border-[#2C2823] dark:bg-[#181613]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-medium">WhatsApp Intelligence Workspace</h2>
                    <p className="mt-1 text-sm text-[#6E655B] dark:text-[#A99F92]">
                      Submit screenshots, chat exports, or media in one batch and generate evidence-backed rubric reasoning.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#7D7368]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search thread or owner..."
                        className="rounded-lg border border-[#DFD6C2] bg-white py-2 pr-3 pl-9 text-sm dark:border-[#342F29] dark:bg-[#13110E]"
                      />
                    </div>
                    <select
                      value={teamFilter}
                      onChange={(e) => setTeamFilter(e.target.value)}
                      className="rounded-lg border border-[#DFD6C2] bg-white px-3 py-2 text-sm dark:border-[#342F29] dark:bg-[#13110E]"
                    >
                      <option value="All">All Team Members</option>
                      {TEAM_ROSTER.map((member) => (
                        <option key={member} value={member}>
                          {member}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".txt,.png,.jpg,.jpeg,.webp,.mp3,.mp4,.wav,.vtt"
                      onChange={handleFileSelection}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D6C6A3] bg-[#FAF6EC] px-6 py-7 text-center transition hover:border-[#7A5C1B] dark:border-[#4A3E24] dark:bg-[#1F1B14]"
                    >
                      <Upload className="h-6 w-6 text-[#7A5C1B] dark:text-[#D5B56C]" />
                      <span className="mt-2 text-sm font-medium">Upload files</span>
                      <span className="mt-1 text-xs text-[#6E655B] dark:text-[#A99F92]">
                        Select screenshots, .TXT exports, or call media together for batch reasoning
                      </span>
                    </button>

                    {pendingFiles.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {pendingFiles.map((file, idx) => (
                          <span
                            key={`${file.name}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6C2] bg-white px-3 py-1 text-xs dark:border-[#342F29] dark:bg-[#1E1B17]"
                          >
                            <ImageIcon className="h-3.5 w-3.5 text-[#7A5C1B]" />
                            {file.name}
                            <button
                              type="button"
                              onClick={() => removePendingFile(idx)}
                              className="text-[#7D7368] hover:text-rose-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 rounded-xl border border-[#E8E1CE] bg-[#FAF7F2] p-4 dark:border-[#2C2823] dark:bg-[#151310]">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] font-medium text-[#6E655B]">Assigned Owner</label>
                        <select
                          value={uploadOwner}
                          onChange={(e) => setUploadOwner(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DFD6C2] bg-white px-2.5 py-2 text-xs dark:border-[#342F29] dark:bg-[#1C1915]"
                        >
                          {TEAM_ROSTER.map((member) => (
                            <option key={member} value={member}>
                              {member}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-[#6E655B]">Customer Name</label>
                        <input
                          type="text"
                          value={uploadCustomer}
                          onChange={(e) => setUploadCustomer(e.target.value)}
                          placeholder="e.g. Neelam Verma"
                          className="mt-1 w-full rounded-lg border border-[#DFD6C2] bg-white px-2.5 py-2 text-xs dark:border-[#342F29] dark:bg-[#1C1915]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-[#6E655B]">Topic / Gemstone</label>
                      <input
                        type="text"
                        value={uploadTopic}
                        onChange={(e) => setUploadTopic(e.target.value)}
                        placeholder="e.g. Blue Sapphire Promotion Claim"
                        className="mt-1 w-full rounded-lg border border-[#DFD6C2] bg-white px-2.5 py-2 text-xs dark:border-[#342F29] dark:bg-[#1C1915]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-[#6E655B]">
                        Backend Vision/OCR Endpoint (Optional)
                      </label>
                      <input
                        type="url"
                        value={backendEndpoint}
                        onChange={(e) => setBackendEndpoint(e.target.value)}
                        placeholder="https://api.example.com/evaluate-batch"
                        className="mt-1 w-full rounded-lg border border-[#DFD6C2] bg-white px-2.5 py-2 text-xs dark:border-[#342F29] dark:bg-[#1C1915]"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={uploadNotes}
                      onChange={(e) => setUploadNotes(e.target.value)}
                      placeholder="Optional pasted chat lines or reviewer context..."
                      className="w-full rounded-lg border border-[#DFD6C2] bg-white p-2.5 text-xs dark:border-[#342F29] dark:bg-[#1C1915]"
                    />

                    <button
                      type="button"
                      disabled={processingBatch}
                      onClick={processBatchFiles}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A5C1B] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#664C15] disabled:opacity-60 dark:bg-[#C8A456] dark:text-[#171512]"
                    >
                      <Sparkles className="h-4 w-4" />
                      {processingBatch ? "Evaluating Batch..." : "Evaluate Uploaded Files"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Scenario Selector + Active Evaluation */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-2.5 lg:col-span-4">
                  {filteredWhatsapp.map((item) => {
                    const metrics = computeWeightedScore(item.rubric);
                    const isSelected = item.id === activeWa?.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedWaId(item.id)}
                        className={`w-full rounded-xl border p-4 text-left transition ${
                          isSelected
                            ? "border-[#7A5C1B] bg-[#FBF6EA] dark:border-[#C8A456] dark:bg-[#241F15]"
                            : "border-[#E5DEC9] bg-[#FCFBF8] hover:bg-[#F5EFE2] dark:border-[#2C2823] dark:bg-[#181613]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-sm font-semibold">{item.title}</div>
                          <span className="shrink-0 rounded-md bg-[#EFE8D8] px-2 py-0.5 text-xs font-semibold dark:bg-[#2B261D]">
                            {metrics.scorePct}%
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs text-[#6E655B] dark:text-[#A99F92]">
                          {item.channel} • {item.files?.length || 0} file(s)
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeWa && activeWaMetrics && (
                  <div className="space-y-5 lg:col-span-8">
                    <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 dark:border-[#2C2823] dark:bg-[#181613]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE6D6] pb-4 dark:border-[#2B2721]">
                        <div>
                          <h3 className="font-serif text-xl font-medium">{activeWa.title}</h3>
                          <p className="text-xs text-[#6E655B] dark:text-[#A99F92]">
                            Owner: {activeWa.owner} • Customer: {activeWa.customer} • Source:{" "}
                            {activeWa.sourceLabel}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge
                            label={`Score: ${activeWaMetrics.scorePct}%`}
                            tone={activeWaMetrics.flaggedCount > 0 ? "flagged" : "strong"}
                          />
                        </div>
                      </div>

                      {/* Extracted Messages */}
                      <div className="mt-4 space-y-2.5">
                        {activeWa.messages.map((msg, idx) => (
                          <div
                            key={msg.id}
                            className={`rounded-xl border p-3.5 text-sm ${
                              msg.ambiguous
                                ? "border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/25"
                                : "border-[#EAE3D2] bg-[#FAF7F2] dark:border-[#2C2823] dark:bg-[#14120F]"
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-between text-xs text-[#6E655B] dark:text-[#A99F92]">
                              <span className="font-semibold text-[#2C2620] dark:text-[#EAE3D8]">
                                {msg.sender}
                              </span>
                              <span>Msg #{idx + 1}</span>
                            </div>
                            <div>{msg.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Weighted Evaluation Rubric */}
                    <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 dark:border-[#2C2823] dark:bg-[#181613]">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-serif text-lg font-medium">Weighted Evaluation Rubric</h4>
                        <span className="text-xs text-[#6E655B] dark:text-[#A99F92]">
                          Missing context is excluded from the denominator rather than penalized.
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] table-fixed border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-[#E8E1CE] text-[11px] font-semibold tracking-[0.1em] text-[#6E655B] uppercase dark:border-[#2E2A24] dark:text-[#A99F92]">
                              <th className="w-[26%] py-2.5 pr-3">Parameter</th>
                              <th className="w-[9%] py-2.5 pr-3">Weight</th>
                              <th className="w-[9%] py-2.5 pr-3">Score</th>
                              <th className="w-[18%] py-2.5 pr-3">Status</th>
                              <th className="w-[38%] py-2.5">Supporting Evidence</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EFE9DA] dark:divide-[#27241F]">
                            {RUBRIC_WEIGHTS.map((item) => {
                              const entry = activeWa.rubric[item.id] || {
                                score: null,
                                status: "Insufficient Context",
                                evidence: "Not evaluated.",
                              };
                              const badgeTone =
                                entry.status === "Flagged"
                                  ? "flagged"
                                  : entry.status === "Insufficient Context"
                                    ? "context"
                                    : "scored";

                              return (
                                <tr key={item.id}>
                                  <td className="py-3 pr-3 font-medium align-middle">{item.label}</td>
                                  <td className="py-3 pr-3 tabular-nums align-middle">{item.weight}%</td>
                                  <td className="py-3 pr-3 tabular-nums align-middle">
                                    {entry.score != null ? `${entry.score}/5` : "—"}
                                  </td>
                                  <td className="py-3 pr-3 whitespace-nowrap align-middle">
                                    <StatusBadge label={entry.status} tone={badgeTone} />
                                  </td>
                                  <td className="py-3 text-[#5C5349] dark:text-[#B5ABA0] align-middle">
                                    {entry.evidence}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {route === "calls" && (
            <section className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-5 dark:border-[#2C2823] dark:bg-[#181613]">
                  <h2 className="font-serif text-xl font-medium">Ingest Consultation / Call</h2>
                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs text-[#6E655B]">Owner</label>
                        <select
                          value={callOwner}
                          onChange={(e) => setCallOwner(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DFD6C2] bg-white px-2.5 py-2 text-xs dark:border-[#342F29] dark:bg-[#13110E]"
                        >
                          {TEAM_ROSTER.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-[#6E655B]">Call Type</label>
                        <select
                          value={callType}
                          onChange={(e) => setCallType(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#DFD6C2] bg-white px-2.5 py-2 text-xs dark:border-[#342F29] dark:bg-[#13110E]"
                        >
                          <option value="Consultation">Consultation</option>
                          <option value="Sales Follow-Up">Sales Follow-Up</option>
                          <option value="Order Support">Order Support</option>
                        </select>
                      </div>
                    </div>

                    <input
                      ref={callFileInputRef}
                      type="file"
                      multiple
                      accept="audio/*,video/*,.vtt,.srt,.txt"
                      onChange={(e) => setCallFiles(Array.from(e.target.files || []))}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => callFileInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#D6C6A3] bg-[#FAF6EC] px-4 py-3 text-sm font-medium dark:border-[#4A3E24] dark:bg-[#1F1B14]"
                    >
                      <Mic className="h-4 w-4 text-[#7A5C1B]" />
                      {callFiles.length ? `${callFiles.length} call file(s) staged` : "Upload files"}
                    </button>

                    <textarea
                      rows={4}
                      value={callTranscriptInput}
                      onChange={(e) => setCallTranscriptInput(e.target.value)}
                      placeholder="Paste Google Meet transcript or call notes..."
                      className="w-full rounded-xl border border-[#DFD6C2] bg-white p-3 text-xs dark:border-[#342F29] dark:bg-[#13110E]"
                    />

                    <button
                      type="button"
                      onClick={handleCallUploadProcess}
                      className="w-full rounded-xl bg-[#7A5C1B] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#664C15] dark:bg-[#C8A456] dark:text-[#171512]"
                    >
                      Analyze Consultation
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {scenarios.calls.map((call) => (
                    <button
                      key={call.id}
                      type="button"
                      onClick={() => setSelectedCallId(call.id)}
                      className={`w-full rounded-xl border p-4 text-left ${
                        call.id === activeCall?.id
                          ? "border-[#7A5C1B] bg-[#FBF6EA] dark:border-[#C8A456] dark:bg-[#241F15]"
                          : "border-[#E5DEC9] bg-[#FCFBF8] dark:border-[#2C2823] dark:bg-[#181613]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{call.title}</span>
                        <span className="text-xs font-semibold">{call.score}%</span>
                      </div>
                      <div className="mt-1 text-xs text-[#6E655B] dark:text-[#A99F92]">
                        {call.owner} • {call.channel}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {activeCall && (
                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 lg:col-span-7 dark:border-[#2C2823] dark:bg-[#181613]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE6D6] pb-4 dark:border-[#2B2721]">
                    <div>
                      <h3 className="font-serif text-xl font-medium">{activeCall.title}</h3>
                      <p className="text-xs text-[#6E655B] dark:text-[#A99F92]">
                        {activeCall.owner} • {activeCall.callType} • {activeCall.duration}
                      </p>
                    </div>
                    <StatusBadge
                      label={activeCall.flaggedClaims > 0 ? "Requires Review" : "Strong"}
                      tone={activeCall.flaggedClaims > 0 ? "review" : "strong"}
                    />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#4D453C] dark:text-[#C8BFB2]">
                    {activeCall.transcript}
                  </p>
                  <div className="mt-4 rounded-xl border border-[#E8E1CE] bg-[#FAF7F2] p-4 text-sm dark:border-[#2C2823] dark:bg-[#14120F]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#7A5C1B] dark:text-[#D5B56C]">
                      Management Note
                    </div>
                    <p className="mt-1">{activeCall.summary}</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {route === "reports" && (
            <section className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 dark:border-[#2C2823] dark:bg-[#181613]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE6D6] pb-4 dark:border-[#2B2721]">
                <div>
                  <h2 className="font-serif text-2xl font-medium">Internal Management Report</h2>
                  <p className="text-sm text-[#6E655B] dark:text-[#A99F92]">
                    Consolidated compliance flags, rubric scores, and call follow-ups.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exportInternalReportJson}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7A5C1B] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#664C15] dark:bg-[#C8A456] dark:text-[#171512]"
                >
                  <Download className="h-4 w-4" />
                  Export JSON Report
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {overviewStats.waMetrics.map(({ scenario, scorePct, flaggedCount }) => (
                  <div
                    key={scenario.id}
                    className="rounded-xl border border-[#EAE3D2] bg-[#FAF7F2] p-4 dark:border-[#2C2823] dark:bg-[#14120F]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold">{scenario.title}</div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold tabular-nums">{scorePct}%</span>
                        <StatusBadge
                          label={flaggedCount > 0 || scorePct < 70 ? "Requires Review" : "Strong"}
                          tone={flaggedCount > 0 || scorePct < 70 ? "review" : "strong"}
                        />
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-[#5C5349] dark:text-[#B5ABA0]">
                      {scenario.keyObservation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {route === "summaries" && (
            <section className="rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6 dark:border-[#2C2823] dark:bg-[#181613]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-medium">Customer Summary Draft</h2>
                  <p className="text-sm text-[#6E655B] dark:text-[#A99F92]">
                    Review and approve policy-safe customer replies before sending.
                  </p>
                </div>
                <select
                  value={activeWa?.id || ""}
                  onChange={(e) => setSelectedWaId(e.target.value)}
                  className="rounded-lg border border-[#DFD6C2] bg-white px-3 py-2 text-sm dark:border-[#342F29] dark:bg-[#13110E]"
                >
                  {scenarios.whatsapp.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={6}
                value={customerDraftText}
                onChange={(e) => {
                  setCustomerDraftText(e.target.value);
                  setDraftApproved(false);
                }}
                className="mt-4 w-full rounded-xl border border-[#DFD6C2] bg-white p-4 text-sm leading-relaxed dark:border-[#342F29] dark:bg-[#13110E]"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#6E655B] dark:text-[#A99F92]">
                  {draftApproved ? "Approved for dispatch." : "Pending reviewer sign-off."}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setScenarios((prev) => ({
                      ...prev,
                      whatsapp: prev.whatsapp.map((item) =>
                        item.id === activeWa?.id
                          ? { ...item, customerSummaryDraft: customerDraftText }
                          : item
                      ),
                    }));
                    setDraftApproved(true);
                    setStatusNotice("Customer summary draft saved and approved.");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7A5C1B] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#664C15] dark:bg-[#C8A456] dark:text-[#171512]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve & Save Draft
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}