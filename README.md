# Knowledge Base Q&A Platform (`knowledge.availlogic.com`)

An interactive Retrieval-Augmented Generation (RAG) web application demonstrating 100% grounded Q&A over enterprise policy documentation with synchronous section citations, auto-scrolling, and amber visual highlighting.

---

## 1. Project Background

Enterprise HR, IT, and compliance teams spend significant time answering repetitive policy inquiries. Standard ungrounded AI models risk hallucinations, introducing compliance liability.

The **Knowledge Base Q&A** platform serves as a live, interactive proof-of-capability for AvailLogic's custom enterprise RAG solutions. Operating over curated datasets (*TechCorp Employee Handbook 2026*, *IT Security & Data Handling Policy*, and *Travel & Expense Guidelines*), the platform guarantees strict grounding, eliminates hallucinations, provides synchronous section citations, and exposes transparent RAG retrieval telemetry.

---

## 2. Architecture Overview

The system follows a two-tier decoupled architecture:

- **Frontend Tier (React 18 + TypeScript + Vite + Tailwind CSS)**: Single-page application maintaining active document state, executing client-side tokenized n-gram keyword retrieval (`src/utils/chunkRetrieval.ts`), managing dual-pane desktop / tabbed mobile layouts, and executing smooth auto-scroll citation navigation (`scrollIntoView`).
- **Serverless Edge Backend Tier (Cloudflare Pages Functions)**: Edge API endpoints (`/functions/api/ask.ts` & `/functions/api/vectorSearch.ts`) protected by IP-based rate limiting middleware (`_middleware.ts`) using Cloudflare Key-Value (`RATE_LIMIT_KV`). Fuses keyword candidates with Cloudflare Vectorize / Qdrant Cloud semantic vector candidates via Reciprocal Rank Fusion (RRF in `src/utils/hybridFusion.ts`), communicating securely with Anthropic Claude 3.5 Sonnet Messages API.

```
demo-knowledge/
├── docs/                     # Read-only Single Source of Truth
├── functions/
│   └── api/
│       ├── _middleware.ts    # Cloudflare KV IP rate-limiting middleware (20 req/hr)
│       ├── ask.ts            # Serverless RAG API endpoint (Hybrid RRF fusion)
│       └── vectorSearch.ts   # Edge vector search endpoint
├── src/
│   ├── components/           # React UI components (Topbar, ChatPanel, DocumentViewer, RAGPanel, etc.)
│   ├── data/                 # Datasets (handbook.ts, itSecurityPolicy.ts, travelPolicy.ts, chunks.ts)
│   ├── types/                # TypeScript interface definitions
│   └── utils/                # In-memory retrieval engine, RRF fusion, and API wrapper
├── tests/
│   ├── unit/                 # Vitest unit test suites
│   ├── functional/           # React component test suites
│   ├── integration/          # API & middleware contract tests
│   └── e2e/                  # Playwright browser E2E test scenarios
├── wrangler.toml             # Cloudflare Pages configuration
└── README.md
```

---

## 3. Design Principles

- **Strict Grounding**: Restrict AI responses strictly to provided document chunks.
- **Interactive Attribution**: Synchronous section scrolling and 4-second amber highlight (`#FEF3C7`) upon citation click.
- **Hybrid RAG Precision & Speed**: Dual-branch retrieval pairing client tokenized keyword match with serverless VectorDB semantic search, fused via Reciprocal Rank Fusion (RRF).
- **Secret Isolation**: `LLM_API_KEY` credential strictly isolated server-side.
- **Responsive Adaptability**: Dual-pane split layout on desktop (>=1024px) to segmented tabbed interface ("Ask" vs "Document") on mobile (<768px).

---

## 4. Dependency Setup & Installation

Ensure Node.js (v20.x or higher) and npm are installed on your environment.

```bash
npm install
```

---

## 5. Build Instructions

To compile TypeScript and build the production static distribution bundle:

```bash
npm run build
```

The compiled production bundle will be output to the `dist/` directory.

---

## 6. Testing Instructions

### Run Unit, Functional & Integration Tests (Vitest)

```bash
npm run test
```

Runs all 20 unit, functional component, and integration tests with detailed assertions.

### Run End-to-End (E2E) Browser Tests (Playwright)

```bash
npm run test:e2e
```

Executes Playwright browser automation tests covering all 7 E2E user journeys across Desktop Chrome and Mobile Webview viewports.

---

## 7. Deployment Instructions

### Local Development Server

```bash
npm run dev
```

Starts local Vite dev server at `http://localhost:5173`. Local Q&A requests to `/api/ask` are handled via local Vite dev middleware.

### Cloudflare Pages Production Deployment

```bash
npx wrangler pages deploy dist --project-name=demo-knowledge
npx wrangler pages secret put LLM_API_KEY --project-name=demo-knowledge
```

---

## 8. Usage Examples

### Example 1: Quick Question Interaction
1. Open the application.
2. Click the quick question button *"How many days of annual leave do I get?"*.
3. Assistant responds citing `[Section 3.1]`.
4. Document Viewer auto-scrolls to Section 3.1 and applies an amber highlight.

### Example 2: Multi-Document Scope Switching
1. Select *"IT Security & Data Handling Policy"* from the top Document Selector dropdown.
2. Document Viewer updates to display the IT Security Policy text.
3. Click quick question *"What is the password length requirement?"*.
4. Assistant returns grounded answer citing `[Section 2.1]` (**14 characters**, **90-day rotation**).

### Example 3: RAG Telemetry Inspection
1. Click `Inspect RAG Retrieval (^)` at the bottom of the screen.
2. Drawer expands to display retrieved chunk match scores, section IDs, and raw chunk text.
3. Click `[Copy]` to copy raw snippet to clipboard.
