# AstroLaabh Intelligence

> **Live application:** [Explore AstroLaabh Conversation Intelligence Suite](https://astrolaabh-eight.vercel.app) — the quickest way to review the working project is to visit the deployed application.

An internal intelligence workspace for reviewing WhatsApp conversations and recorded consultations. The application combines a Next.js dashboard with a FastAPI backend, local SQLite persistence, OCR-assisted WhatsApp extraction, local speech transcription, and AI-assisted consultation analysis.

> **Project status:** The repository contains implementations of the principal workflows, but should currently be treated as a development/prototype application rather than a production-ready system. Important gaps and audit findings are documented below.

## Contents

- [Overview](#overview)
- [Implemented capabilities](#implemented-capabilities)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Run the application](#run-the-application)
- [Workflow walkthroughs](#workflow-walkthroughs)
- [API reference](#api-reference)
- [Data and file storage](#data-and-file-storage)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Security and privacy](#security-and-privacy)
- [Known limitations and audit notes](#known-limitations-and-audit-notes)
- [Future improvements](#future-improvements)
- [License](#license)

## Overview

AstroLaabh Intelligence is designed as a management-facing workspace for examining the quality and consistency of customer consultations. It currently has two principal analysis areas:

1. **WhatsApp Intelligence** — ingest WhatsApp text exports or screenshots, extract messages, assign advisor/customer roles, review extracted content, and generate a conversation quality assessment.
2. **Consultation Intelligence** — upload audio or video recordings, inspect and extract their audio, transcribe locally, review transcript segments, generate a consultation quality assessment, and prepare a customer consultation summary.

The system retains review context and evidence-related fields. Extracted or transcribed content is marked for human verification rather than silently treated as ground truth. Assessment services use structured Pydantic models.

## Implemented capabilities

### WhatsApp Intelligence

- Upload a WhatsApp `.txt` export or a batch of screenshots (`.png`, `.jpg`, `.jpeg`, `.webp`).
- Parse text exports into structured conversation messages.
- Send screenshots to the OCR.space API and use OCR overlay coordinates to infer left/right message bubble placement.
- Group OCR text lines into message bubbles and remove some overlapping duplicate messages between screenshots.
- Mark screenshot-extracted messages as requiring human review.
- Assign the advisor side (left or right), mapping messages to advisor/customer roles.
- Edit/review individual message records through the API.
- Generate a Python rule-based conversation assessment.
- Expose a separate manual assessment endpoint and an AI assessment service module. The current UI's primary assessment action calls the rule-based `/ai-assessment` endpoint; despite that route name, its response identifies the method as `python_rule_based`.

### Consultation Intelligence

- Upload audio/video files: MP3, WAV, M4A, AAC, FLAC, OGG, MP4, MOV, WEBM and MKV.
- Enforce a 250 MB upload limit and a two-hour recording duration limit.
- Inspect media streams and duration with `ffprobe`.
- Extract the first audio stream as mono, 16 kHz PCM WAV using `ffmpeg`.
- Transcribe locally with MLX Whisper using `mlx-community/whisper-small-mlx` and word timestamps.
- Store recording metadata and transcript data in SQLite.
- Review/correct individual transcript segments and mark them verified.
- Explicitly verify the complete transcript.
- Generate a consultation quality assessment through a locally hosted Ollama model.
- Generate a customer consultation summary through Ollama.

### Dashboard

The frontend provides an overview dashboard and dedicated WhatsApp and consultation workspaces. The API connection indicator checks the backend health endpoint. The UI uses Next.js, React, Tailwind CSS and Lucide icons; Recharts and Framer Motion are also included as dependencies.

## Architecture

```text
Browser
  |
  v
Next.js frontend (frontend/, default http://localhost:3000)
  | fetch() / apiRequest()
  v
FastAPI backend (backend/, default http://localhost:8000)
  |
  +-- /health
  +-- /whatsapp
  |     +-- TXT parser
  |     +-- OCR.space screenshot extraction
  |     +-- role assignment and human review
  |     +-- rule-based assessment
  |     +-- SQLite conversation persistence
  |
  +-- /recordings
        +-- upload and ffprobe inspection
        +-- ffmpeg audio extraction
        +-- MLX Whisper local transcription
        +-- transcript review and verification
        +-- Ollama consultation assessment
        +-- Ollama customer summary
        +-- SQLite recording/result persistence
```

### Important implementation details

- The frontend API helper defaults to `http://localhost:8000`. Override it with `NEXT_PUBLIC_API_URL`.
- The backend loads `backend/.env` at startup using `python-dotenv`.
- The SQLite database is `backend/data/conversations.db`. Conversation and recording stores use this same database file.
- WhatsApp uploads are saved under `backend/uploads/`.
- Recording uploads and extracted audio are saved under `backend/uploads/recordings/` and `backend/uploads/recordings/processed/`.
- The backend uses synchronous SQLite operations; several blocking operations are run through Starlette's thread pool.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 App Router, React 19, TypeScript |
| Styling/UI | Tailwind CSS 4, Lucide React |
| Backend API | FastAPI, Uvicorn |
| Validation | Pydantic 2 |
| Persistence | SQLite (Python standard library) |
| WhatsApp text parsing | Custom Python parser |
| Screenshot OCR | OCR.space HTTP API; Pillow for image dimensions |
| Media inspection/conversion | FFprobe and FFmpeg |
| Speech-to-text | MLX Whisper (`mlx-community/whisper-small-mlx`) |
| Text generation | Ollama; default model `qwen2.5:3b` |
| Additional frontend libraries | Framer Motion, Recharts |
| Backend tests | Pytest |

## Repository structure

```text
astrolaabh-intelligence/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health.py                # Health endpoint
│   │   │   ├── recordings.py            # Recording workflow endpoints
│   │   │   ├── router.py                # API router registration
│   │   │   └── whatsapp.py              # WhatsApp workflow endpoints
│   │   ├── core/                        # Reserved shared core package
│   │   ├── schemas/                     # Pydantic request/response models
│   │   ├── services/
│   │   │   ├── audio_extraction.py      # FFprobe/FFmpeg processing
│   │   │   ├── transcription_service.py # Local MLX Whisper transcription
│   │   │   ├── ollama_client.py         # Ollama client
│   │   │   ├── whatsapp_parser.py       # WhatsApp TXT parser
│   │   │   ├── whatsapp_ocr.py          # OCR helper
│   │   │   ├── conversation_store.py    # SQLite conversation persistence
│   │   │   ├── recording_store.py       # SQLite recording/result persistence
│   │   │   ├── ai_assessment_service.py
│   │   │   ├── rule_based_assessment_service.py
│   │   │   ├── ai_consultation_service.py
│   │   │   ├── customer_summary_service.py
│   │   │   └── ...                     # Upload and assessment services
│   │   ├── main.py                      # FastAPI app and CORS setup
│   │   └── __init__.py
│   ├── tests/                           # Backend unit/API tests
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── (workspace)/dashboard/       # Dashboard workspace routes
│   │   │   ├── consultations/           # Consultation Intelligence UI
│   │   │   ├── whatsapp/                # WhatsApp Intelligence UI
│   │   │   ├── layout.tsx               # Workspace navigation/layout
│   │   │   └── page.tsx                 # Dashboard overview
│   │   ├── dashboard/whatsapp/report/   # WhatsApp report route
│   │   ├── page.tsx                     # Landing page
│   │   ├── layout.tsx                   # Root layout and metadata
│   │   └── globals.css
│   ├── components/                      # Shared UI components
│   ├── lib/api.ts                       # Shared backend API helper
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

## Prerequisites

For local reproduction of the deployed React + Vite demonstration, you only need:

- Git
- Node.js 22 LTS (Node.js 22.12 or later recommended)
- npm (included with Node.js)

No Python environment, separate backend, database server, FFmpeg installation, Ollama service, or OCR API key is required to run the client-side demonstration described in this setup section.

## Quick start

**Recommended:** Visit the live application first: [https://astrolaabh-eight.vercel.app](https://astrolaabh-eight.vercel.app). This is the easiest way to explore the project without installing dependencies or configuring a local environment.

If you want to run the project locally, follow these steps from a terminal.

### 1. Clone the repository

```bash
git clone https://github.com/AK9595/astrolaabh.git
cd astrolaabh
```

### 2. Install dependencies

```bash
npm ci
```

`npm ci` installs the exact dependency versions recorded in `package-lock.json` and is recommended for a reproducible setup. If you intentionally change dependencies, use `npm install` and commit the updated lockfile.

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in the terminal (normally `http://localhost:5173`). Keep the terminal running while using the application.

### 4. Create and preview a production build

Build the application:

```bash
npm run build
```

Preview the generated production build locally:

```bash
npm run preview
```

Open the preview URL printed by Vite (normally `http://localhost:4173`).

### 5. Run the code-quality check (optional)

```bash
npm run lint
```

This runs the repository's configured Oxlint check.

## Configuration

The React + Vite demonstration does not require environment variables for the standard local run described above. Do not create or commit credentials or private API keys for the client-side demo. If you add external service integrations in a future extension, document their required environment variables separately and keep secrets out of source control.

## Run the application

The application is a React + Vite client-side demonstration. From the repository root:

```bash
npm run dev
```

Use the local URL printed by Vite to open the application. For a production-mode local check, run:

```bash
npm run build
npm run preview
```

The live hosted version is available at [https://astrolaabh-eight.vercel.app](https://astrolaabh-eight.vercel.app). Visiting the deployment is preferred for a quick review; local setup is optional and intended for developers who want to inspect or run the source code.

## Workflow walkthroughs

### WhatsApp conversation workflow

1. Open **WhatsApp Intelligence** in the dashboard.
2. Upload one WhatsApp `.txt` export, or one or more supported screenshots.
3. TXT exports are parsed locally. Screenshots are sent to OCR.space; the API code rejects screenshot payloads larger than 1 MB per image even though the local upload helper permits up to 15 MB. Compress/resize images when necessary.
4. Review the extracted messages. Screenshot OCR messages are flagged for human verification and do not have reliable timestamps or speaker identity inferred from OCR alone.
5. Select whether the advisor's messages are on the left or right to map bubble sides to advisor/customer roles.
6. Correct and verify extracted message content where required.
7. Run the conversation assessment and inspect the score, coverage, strengths, improvement areas and evidence returned by the service.

The screenshot endpoint accepts up to 30 files per batch. All files in one batch must share the same extension. A TXT export must be a single file and cannot be mixed with screenshots.

### Recorded consultation workflow

1. Open **Consultation Intelligence**.
2. Upload an audio/video recording in a supported format.
3. The backend stores the upload, inspects it using `ffprobe`, and persists metadata.
4. Start transcription. The backend extracts the first audio stream to mono 16 kHz WAV and runs MLX Whisper locally.
5. Review transcript segments, correct text and speaker roles as appropriate, and verify the transcript. Transcription output is marked as requiring human review.
6. Generate the management consultation assessment using the configured local Ollama model.
7. Generate a customer consultation summary using Ollama.
8. Reopen the recording to retrieve persisted metadata and generated results.

## API reference

Routes are registered at the root; there is no `/api` prefix.

### Health and root

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API welcome/status response |
| `GET` | `/health` | Health check |

### WhatsApp

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/whatsapp/upload-batch` | Upload one TXT export or screenshot batch (`files` multipart field) |
| `POST` | `/whatsapp/upload` | Upload one supported WhatsApp file (`file` multipart field) |
| `GET` | `/whatsapp/conversations/{conversation_id}` | Retrieve a saved conversation |
| `POST` | `/whatsapp/conversations/{conversation_id}/roles` | Assign roles; JSON body includes `advisor_side` (`left` or `right`) |
| `PATCH` | `/whatsapp/conversations/{conversation_id}/messages/{message_id}` | Review/update one message using `WhatsAppMessageReviewUpdate` |
| `POST` | `/whatsapp/conversations/{conversation_id}/assessment` | Generate a manual assessment using `ConversationAssessmentRequest` |
| `POST` | `/whatsapp/conversations/{conversation_id}/ai-assessment` | Run the currently wired Python rule-based assessment |

Example role assignment:

```bash
curl -X POST \
  http://localhost:8000/whatsapp/conversations/CONVERSATION_ID/roles \
  -H 'Content-Type: application/json' \
  -d '{"advisor_side":"right"}'
```

Example TXT upload:

```bash
curl -X POST \
  http://localhost:8000/whatsapp/upload \
  -F 'file=@/absolute/path/to/whatsapp-chat.txt'
```

### Recordings

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/recordings/upload` | Upload and inspect audio/video recording |
| `POST` | `/recordings/{recording_id}/transcribe` | Extract audio and create transcript |
| `POST` | `/recordings/{recording_id}/assessment` | Generate consultation quality assessment |
| `POST` | `/recordings/{recording_id}/customer-summary` | Generate customer consultation summary |
| `GET` | `/recordings/{recording_id}` | Retrieve recording metadata and stored results |
| `PATCH` | `/recordings/{recording_id}/segments/{segment_id}/review` | Correct/review a transcript segment |
| `POST` | `/recordings/{recording_id}/verify-transcript` | Mark the full transcript verified |

Recording upload example:

```bash
curl -X POST \
  http://localhost:8000/recordings/upload \
  -F 'file=@/absolute/path/to/consultation.mp4'
```

Use the returned `recording_id` in subsequent calls. The generated Swagger UI at `/docs` exposes the authoritative request and response schemas for every endpoint.

## Data and file storage

| Data | Location |
|---|---|
| SQLite conversations and recordings | `backend/data/conversations.db` |
| WhatsApp uploaded files | `backend/uploads/` |
| Original recording files | `backend/uploads/recordings/` |
| Extracted WAV audio | `backend/uploads/recordings/processed/` |

The database is initialized by storage services. There is no separate migration framework. The current implementation uses local filesystem and SQLite persistence; it does not include a managed database, object storage, user account system or multi-tenant isolation layer.

## Testing

Backend tests are in `backend/tests/`. Run from the backend directory with the virtual environment activated:

```bash
cd backend
source .venv/bin/activate
python -m pytest -q
```

Run one module:

```bash
python -m pytest -q tests/test_whatsapp_parser.py
```

**Audit execution result:** In the supplied archive, pytest collection failed because `backend/app/services/transcription_service.py` imports `mlx_whisper`, which is not listed in `backend/requirements.txt` and was not installed in the inspection environment. The test suite therefore has not been verified as passing. Install the package on a supported Apple Silicon Mac before expecting the full suite/API import to work.

Frontend checks are defined in `frontend/package.json`:

```bash
cd frontend
npm run lint
npm run build
```

A successful frontend lint/build was not verified as part of this inspection.

## Troubleshooting

### `ModuleNotFoundError: No module named 'mlx_whisper'`

On a compatible Apple Silicon Mac, activate the backend virtual environment and install:

```bash
pip install mlx-whisper
```

### `ffprobe` or `ffmpeg` not found

Install FFmpeg and confirm both executables are on `PATH`:

```bash
which ffmpeg
which ffprobe
```

### Screenshot OCR reports a missing API key

Add `OCR_SPACE_API_KEY` to `backend/.env`, then restart Uvicorn. TXT export parsing does not require OCR.space.

### OCR.space rejects an image

The screenshot OCR request enforces a 1 MB per-image limit, while the local upload helper permits up to 15 MB. Resize or compress the screenshot and retry.

### AI assessment or summary cannot connect

Start Ollama, verify its base URL and pull the selected model:

```bash
ollama pull qwen2.5:3b
```

Check `OLLAMA_BASE_URL` and `OLLAMA_MODEL` in `backend/.env`, then restart the backend if configuration changed.

### Frontend cannot reach the backend

- Confirm the backend is running on port `8000`.
- Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local`.
- Restart Next.js after changing frontend environment variables.
- The backend currently allows CORS origins `http://localhost:3000` and `http://localhost:3001`; other origins require a configuration/code change.

## Security and privacy

This application processes potentially sensitive customer conversations and consultation recordings. Before using real customer data or exposing the application beyond a trusted development environment:

- Add authentication and role-based access control.
- Define retention, deletion and consent policies for uploaded media, transcripts and summaries.
- Protect the SQLite database and upload directories with appropriate filesystem permissions and backups.
- Restrict CORS to trusted deployment origins.
- Add server-side upload validation, quotas and rate limiting appropriate to the deployment.
- Avoid logging raw customer content or credentials.
- Store API keys only in environment variables or a secrets manager.
- Review the privacy implications of sending WhatsApp screenshots to OCR.space. The OCR path sends image bytes to a third-party provider.
- Review Ollama hosting/network exposure; the default configuration expects a local service.
- Treat generated assessments and summaries as decision support, not definitive facts. Retain human review and evidence validation.

## Known limitations and audit notes

The following were observed and the process is going on to sort these out as my project is still in development :

1. **Missing MLX dependency declaration:** `transcription_service.py` imports `mlx_whisper` at module import time, but `backend/requirements.txt` does not include `mlx-whisper`. This prevents API/test module collection where the package has not been installed separately.
2. **Platform-specific transcription:** MLX Whisper is Apple-Silicon-specific. There is no CPU/CUDA/Linux fallback in the inspected implementation.
3. **External OCR dependency:** Screenshot extraction requires OCR.space and an API key. Screenshots are transmitted to that third-party service; TXT parsing is local.
4. **OCR size mismatch:** The local WhatsApp upload helper allows up to 15 MB, while the OCR request rejects image payloads larger than 1 MB.
5. **Assessment naming mismatch:** `/whatsapp/conversations/{id}/ai-assessment` currently invokes the Python rule-based assessment service, not the AI assessment service. A separate AI assessment implementation exists, but this route does not call it.
6. **No authentication/authorization:** API endpoints are not protected by a user login or role-based access system in the inspected implementation.
7. **Local-only persistence:** SQLite and local upload folders are suitable for development but need durable/shared storage and backup/retention policies for production or multi-instance deployment.
8. **No CI/deployment definition:** No CI workflow, container setup, deployment manifest or end-to-end test configuration was present in the supplied archive.
9. **No environment templates:** There is no checked-in `.env.example` for the backend or frontend.
10. **Test suite not green in this audit:** Pytest collection stopped on the missing `mlx_whisper` module. The full suite remains unverified.
11. **No verified production configuration:** CORS is hard-coded to two localhost origins, and the frontend API default is localhost.
12. **Large route modules:** WhatsApp and recording route modules contain substantial workflow logic. Moving orchestration/validation concerns into smaller services would improve maintainability and testability.

These are audit findings, not a claim that the application is unusable. The principal workflow and service boundaries are present, but the gaps should be resolved and retested.

## Future improvements

- Add `mlx-whisper` as a platform-aware optional dependency and implement a documented non-Apple-Silicon transcription backend.
- Add `.env.example` files for backend and frontend.
- Separate OCR provider integration from the WhatsApp route module and make provider limits configurable.
- Rename the WhatsApp AI assessment route or wire it to the intended AI assessment service so naming and behavior agree.
- Add authentication, authorization, audit logging and tenant isolation.
- Add configurable CORS, upload limits, rate limiting and content validation.
- Add a formal database migration strategy and storage abstraction.
- Add CI for Python tests, frontend lint/type checking/build, and integration tests.
- Add synthetic sample fixtures, screenshots and a short product demonstration.
- Add deployment instructions and operational monitoring once a hosting environment is selected.

## License

No license file was present in the supplied repository archive. Until a license is added, reuse, redistribution and modification rights should not be assumed. Add a `LICENSE` file if the project is intended to be open source.
