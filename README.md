# AstroLaabh Conversation Intelligence Suite

> **Live application: [Explore AstroLaabh Conversation Intelligence Suite](https://astrolaabh-eight.vercel.app)**  
> **Recommended:** Open the live deployment to explore the project immediately. You do not need to clone the repository or install anything to review the interactive demonstration.

Founder's Office AI & Automation assignment submission for **AstroLaabh** (built with **The Foundery**), covering WhatsApp conversation quality analysis (**Task 1**) and Google Meet / recorded call intelligence (**Task 2**), with isolated **Internal Report** (`/internal-report`) and **Customer Summary** (`/customer-summary`) views.

> **Disclosure & Status:** This repository provides an interactive React/Vite demonstration (`src/App.jsx`). Deterministic rubric scoring, multi-file WhatsApp parsing, in-page call processing, and dual-report views are implemented client-side; live WhatsApp Cloud API webhooks, authorised Google Meet capture bots, and production diarized ASR/OCR queues are documented as extension layers. Offline screenshot uploads without OCR fall back to a clearly labelled synthetic Italian Coral (`Moonga`) preview.

---

## Key Capabilities

- **Executive Overview (`/`):** Top-level KPIs, active-denominator scoring summary, and a clickable **Team Member Performance Matrix** (`Unassigned (Verify from input)` for unattributed uploads).
- **WhatsApp Conversation Intelligence (`/whatsapp`):**
  - Batch uploads for `.TXT`, `.PNG`, `.JPG`, and `.WEBP` (up to **10 files**, **10 MB per file**), plus a downloadable sample `.TXT` export.
  - Optional backend OCR endpoint (`ocrEndpoint`) and browser `Tesseract.js` (`window.Tesseract`) hook with explicit ambiguity and ordering flags.
  - Weighted 6-parameter rubric (Requirement Understanding 20%, Communication Clarity 15%, Product Knowledge & Accuracy 20%, Questions & Concerns Addressed 15%, Recommendation Explanation 15%, Next Steps 15%) where `Insufficient Context` (`null`) is excluded from the denominator.
- **Consultations & Call Intelligence (`/calls`):**
  - In-page processing (no redirect on upload) for `Consultation`, `Sales`, and `Support` recordings/transcripts (`.MP3`, `.WAV`, `.M4A`, `.MP4`, `.MOV`, `.WEBM`, `.TXT`, up to **100 MB**).
  - 4-step pipeline status strip, telemetry cards, timestamped transcript inspector, and live preview tabs (`Full Live Intelligence`, `Internal Report Preview`, `Customer Summary Preview`).
  - Call-type adaptation marking unraised consultation details as `Not discussed — <Type> call`.
- **Internal Report (`/internal-report`):** Management-only rubric definitions, accuracy sources/assumptions, observable-vs.-domain boundaries, unanswered questions, and verification flags.
- **Customer Summary (`/customer-summary`):** Reviewable draft stripped of internal scores and coaching notes, with one-click copy and zero invented SKU URLs.
- **System Architecture (`/architecture`):** 4-stage workflow overview and full rubric anchor table, with light/dark sand-and-champagne theming across all views.

---

## Reproducible Setup & Verification

### Recommended: use the live application

The quickest way to evaluate the project is to visit **[https://astrolaabh-eight.vercel.app](https://astrolaabh-eight.vercel.app)**. The hosted demonstration is already deployed, so there is no need to install Node.js, download dependencies, or configure a local environment just to explore the interface and its workflows.

Use the local setup below if you want to inspect the source code, run the application on your machine, or make changes.

### Prerequisites

- Git
- **Node.js 20.19+ or 22.12+** (Node.js 22 LTS recommended; Vite 8 requires a supported Node.js version)
- npm (included with Node.js)

No Python environment, separate backend server, database, or external service is required for the default client-side demonstration.

### Clone and install

Run these commands from a terminal:

```bash
# 1. Clone the repository
git clone https://github.com/AK9595/astrolaabh.git
cd astrolaabh

# 2. Install the exact dependencies recorded in package-lock.json
npm ci
```

`npm ci` performs a clean, lockfile-based install. If you intentionally do not have a `package-lock.json` in your checkout, use `npm install` instead; this repository includes the lockfile, so `npm ci` is preferred.

### Run the development server

```bash
npm run dev
```

Vite prints the local address in the terminal. By default, open **http://localhost:5173/** in your browser.

### Build and preview the production version

```bash
# Create an optimised production build
npm run build

# Serve the production build locally for a final check
npm run preview
```

Vite's preview server uses **http://localhost:4173/** by default. The terminal displays the exact address and port if they differ.

### Optional code-quality check

```bash
npm run lint
```

This runs the repository's configured Oxlint check.

### Reproducibility notes

- The project is a **React + Vite client-side demonstration**. Its primary application code is in `src/App.jsx`, with the React entry point in `src/main.jsx`.
- The default demo uses in-app sample data and client-side workflow logic. It does not require a backend to start.
- WhatsApp screenshot processing can optionally call an OCR endpoint configured from the WhatsApp view. A browser OCR hook is also used when `window.Tesseract` is available. If neither OCR path is configured/available, the app shows the explicitly labelled synthetic Italian Coral (`Moonga`) preview for demonstration purposes.
- The live WhatsApp Cloud API integration, authorised Google Meet capture bots, and production diarized ASR/OCR processing queues are extension layers, not included as live integrations in this demonstration.
- No `.env` file is required for the default local run. Do not add API keys or credentials to the repository.

---

## Technology Stack

| Area | Technology |
|---|---|
| UI framework | React 19 |
| Build tool and development server | Vite 8 |
| Icons | Lucide React |
| Styling | CSS and Tailwind CSS 4 via the Vite plugin |
| Linting | Oxlint |
| Deployment | Vercel |

## Repository Structure

```text
astrolaabh/
├── public/
│   ├── favicon.svg       # Application favicon
│   └── icons.svg         # Shared SVG icon assets
├── src/
│   ├── assets/           # Images and static assets
│   ├── App.jsx           # Main application and intelligence workflows
│   ├── App.css           # Application styling
│   ├── index.css         # Global styles
│   └── main.jsx          # React application entry point
├── index.html            # Vite HTML entry point
├── package.json          # Scripts and dependency manifest
├── package-lock.json     # Locked dependency versions
├── vite.config.js        # Vite, React and Tailwind plugin configuration
└── README.md
```

## Workflow Overview

### Task 1 — WhatsApp conversation quality analysis

1. Open the WhatsApp Intelligence workspace.
2. Upload a WhatsApp text export or supported screenshots. The interface accepts batches of up to 10 files, with a 10 MB per-file limit.
3. The app parses text exports and can use an optional OCR endpoint or browser Tesseract hook for screenshots.
4. Review extracted messages and inspect ambiguity or ordering flags. Screenshot-derived content should be treated as requiring verification.
5. Review the weighted six-parameter rubric. Parameters marked `Insufficient Context` are excluded from the active scoring denominator.
6. Review the resulting management-facing performance information and evidence.

### Task 2 — Google Meet / recorded call intelligence

1. Open Consultations & Calls.
2. Select the call type: Consultation, Sales, or Support.
3. Upload a supported recording or transcript. The client-side demonstration accepts the listed formats up to 100 MB.
4. Follow the in-page processing stages and inspect the timestamped transcript and intelligence previews.
5. Review the Internal Report and Customer Summary outputs. Call-type adaptation distinguishes details that were not discussed from details that were actually assessed.

### Report separation

- **Internal Report:** Intended for management review; includes rubric definitions, scoring context, evidence boundaries, unanswered questions and verification flags.
- **Customer Summary:** A customer-facing draft that excludes internal scores and coaching notes. It is reviewable before use and does not invent product URLs.

## Important Implementation Boundaries

The repository is an interactive demonstration, not a fully integrated production communications platform. In particular:

- Live WhatsApp Cloud API webhook ingestion is not implemented in this repository.
- Authorised Google Meet capture bots are not implemented in this repository.
- Production diarized speech recognition and scalable OCR job queues are extension layers rather than deployed services here.
- Offline screenshot uploads without an available OCR path use a clearly labelled synthetic Italian Coral (`Moonga`) preview. This preview is illustrative and must not be treated as extracted customer data.
- The default project can be run locally using the React/Vite instructions above; the optional integrations require separate implementation and service configuration.

## License

No license file is currently included. Unless a license is added, reuse, redistribution and modification rights should not be assumed.
