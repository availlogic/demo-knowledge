# Knowledge Base Q&A Platform (`knowledge.availlogic.com`)

An interactive Multi-Document Hybrid Retrieval-Augmented Generation (Hybrid RAG) web application demonstrating 100% grounded Q&A over enterprise policy document repositories with synchronous document citations, dual-level position highlighting (amber chunk block + yellow exact token match), and auto-scrolling.

---

## 1. Project Background

Enterprise HR, IT, and compliance teams spend significant time answering repetitive policy inquiries. Standard ungrounded AI models risk hallucinations, introducing compliance liability.

The **Knowledge Base Q&A** platform serves as a live, interactive proof-of-capability for AvailLogic's custom enterprise RAG solutions. Operating over a multi-document enterprise repository (*TechCorp Employee Handbook 2026*, *IT Security & Data Handling Policy*, *Travel & Expense Guidelines*, and *Remote Work Policy*), the platform eliminates artificial single-document context restrictions, queries across all documents simultaneously using Hybrid Search (Lexical Token Matching + Semantic Vector Matching fused via Reciprocal Rank Fusion), provides synchronous citations, and exposes transparent RAG retrieval telemetry.

---

## 2. Architecture Overview

The system follows a two-tier decoupled architecture:

- **Frontend Tier (React 18 + TypeScript + Vite + Tailwind CSS)**: Single-page application indexing all enterprise documents, supporting optional scope filtering, rendering dual-level position highlights (amber chunk blocks and yellow token matches), managing dual-pane desktop / tabbed mobile layouts, and executing smooth auto-scroll citation navigation (`scrollIntoView`).
- **Serverless Edge Backend Tier (Cloudflare Pages Functions)**: Edge API endpoints (`/functions/api/ask.ts` & `/functions/api/vectorSearch.ts`) protected by IP-based rate limiting middleware (`_middleware.ts`) using Cloudflare Key-Value (`RATE_LIMIT_KV`). Fuses lexical token candidates (with character start/end offsets) with semantic vector embeddings via Reciprocal Rank Fusion (RRF in `src/utils/hybridFusion.ts`), communicating securely with Anthropic Claude 3.5 Sonnet Messages API.

```
demo-knowledge/
├── docs/                     # Read-only Single Source of Truth
├── functions/
│   └── api/
│       ├── _middleware.ts    # Cloudflare KV IP rate-limiting middleware (Sliding window log)
│       ├── ask.ts            # Serverless RAG API endpoint (Hybrid RRF fusion)
│       └── vectorSearch.ts   # Edge vector search endpoint
├── src/
│   ├── components/           # React UI components (ChatPanel, DocumentViewer, RAGPanel, IntroBanner, etc.)
│   ├── data/                 # Datasets (handbook.ts, itSecurityPolicy.ts, travelPolicy.ts, remoteWorkPolicy.ts, chunks.ts)
│   ├── types/                # TypeScript interface definitions
│   └── utils/                # Lexical token indexer, vector search client, RRF fusion, and API wrapper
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

- **Global Multi-Document Scope**: Query across all indexed enterprise documents by default without forcing a "current document" selection.
- **Hybrid RAG Search Precision**: Combine BM25 tokenized keyword search (with exact character offsets) and semantic vector search (cosine embeddings), fused via Reciprocal Rank Fusion (RRF).
- **Dual-Level Attribution & Highlighting**: Synchronous section scrolling with amber block highlight (`#FEF3C7`) for chunk boundaries and yellow highlight (`#FEF08A`) with bold text for exact matched terms.
- **Secret Isolation**: `LLM_API_KEY` credential strictly isolated server-side.
- **Responsive Adaptability**: Dual-pane split layout on desktop (>=1024px) to segmented tabbed interface ("Ask" vs "Document Source") on mobile (<768px).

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

Runs all 33 unit, functional component, and integration tests with detailed assertions.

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

> [!NOTE]
> **Static Resource Route Exclusion (`public/_routes.json`)**:
> The project includes `public/_routes.json` which is automatically copied to `dist/_routes.json` during `npm run build`. This configuration ensures that only `/api/*` requests trigger Cloudflare Pages Functions (`functions/` directory), while all JavaScript, CSS, and static assets (`/assets/*`, `/*.*`) are served directly by Cloudflare CDN. This prevents Pages Functions from intercepting static modules and returning `text/html` MIME type errors.

### Complete Cloudflare Vectorize Setup & Multi-Document Indexing Deployment

Follow these 5 steps to create, populate, and bind Cloudflare Vectorize vector database for Edge vector search across multi-document datasets:

#### Step 1: Create the Vectorize Index
Create a Vectorize index configured for `@cf/baai/bge-small-en-v1.5` (384 dimensions, Cosine distance metric):
```bash
npx wrangler vectorize create demo-knowledge-vectors --dimensions=384 --metric=cosine
```

#### Step 2: Configure Environment Bindings in `wrangler.toml`
Ensure `wrangler.toml` includes Workers AI and Vectorize bindings:
```toml
[vars]
LLM_BASE_URL = "https://api.minimaxi.com/anthropic/v1/messages"
LLM_MODEL_NAME = "MiniMax-M3"
EMBEDDING_MODEL_NAME = "@cf/baai/bge-small-en-v1.5"
RATE_LIMIT_MAX = "10"

[ai]
binding = "AI"

[[vectorize]]
binding = "VECTORIZE_INDEX"
index_name = "demo-knowledge-vectors"
```

#### Step 3: Generate Multi-Document Vector Embeddings & Upsert
Format document chunks into NDJSON format (`vectors.ndjson`) including chunk metadata (`documentId`, `documentTitle`, `sectionId`, `sectionTitle`, `text`):
```json
{"id": "chunk-handbook-3.1-1", "values": [0.012, -0.045, 0.089, "...384 dims"], "metadata": {"documentId": "handbook", "documentTitle": "TechCorp Employee Handbook 2026", "sectionId": "3.1", "sectionTitle": "Annual Leave", "text": "All full-time employees receive 25 days of paid annual leave..."}}
{"id": "chunk-remote-6.2-1", "values": [-0.034, 0.019, 0.077, "...384 dims"], "metadata": {"documentId": "remote-work", "documentTitle": "Remote & Hybrid Work Guidelines 2026", "sectionId": "6.2", "sectionTitle": "Home Office Equipment Allowance", "text": "TechCorp provides a one-time home office setup allowance of £500..."}}
```
Upsert vector embeddings into Cloudflare Vectorize using Wrangler CLI:
```bash
npx wrangler vectorize insert demo-knowledge-vectors --file=./vectors.ndjson
```

#### Step 4: Bind Vectorize & Workers AI in Cloudflare Dashboard
1. Go to **Cloudflare Dashboard > Workers & Pages > Pages > demo-knowledge > Settings > Functions**.
2. Under **Vectorize Index Bindings**, click **Add binding**:
   - Variable name: `VECTORIZE_INDEX`
   - Vectorize index: `demo-knowledge-vectors`
3. Under **Workers AI Bindings**, click **Add binding**:
   - Variable name: `AI`

#### Step 5: Verify Deployment
Run Vectorize query verification via Wrangler CLI:
```bash
npx wrangler vectorize get demo-knowledge-vectors
```

### How to Purge, Regenerate & Re-Import Vector Embeddings

When document chunks or policies are updated, follow this 3-step workflow to clear the remote Cloudflare Vectorize index, regenerate the local `vectors.ndjson` dataset, and re-import vectors:

#### 1. Purge & Re-Create Remote Vectorize Index (Wrangler CLI)
ToDelete and recreate the remote Cloudflare Vectorize index:
```bash
# Delete existing Vectorize index
npx wrangler vectorize delete demo-knowledge-vectors

# Re-create fresh Vectorize index (384 dimensions for bge-small-en-v1.5)
npx wrangler vectorize create demo-knowledge-vectors --dimensions=384 --metric=cosine
```

#### 2. Regenerate Local `vectors.ndjson` Embeddings
Generate updated 384-dimensional vector embeddings for all chunks across multi-document datasets:
```bash
# Option A: With Cloudflare Workers AI credentials
export CLOUDFLARE_ACCOUNT_ID="your-account-id"
export CLOUDFLARE_API_TOKEN="your-api-token"
npm run generate:vectors

# Option B: With OpenAI API key
export OPENAI_API_KEY="sk-..."
npm run generate:vectors

# Option C: Offline mock vector generation
npm run generate:vectors
```
The output file will be written to `./dist/vectors.ndjson`.

#### 3. Re-Import NDJSON Vectors into Cloudflare Vectorize
Insert vectors into Cloudflare Vectorize index via Wrangler CLI:
```bash
npx wrangler vectorize insert demo-knowledge-vectors --file=./dist/vectors.ndjson
```

### Environment Variables (`wrangler.toml` / Cloudflare Dashboard)
- `LLM_API_KEY`: API Key for LLM Gateway / Anthropic / MiniMax service.
- `LLM_BASE_URL`: Endpoint URL (default: `https://api.minimaxi.com/anthropic/v1/messages`).
- `LLM_MODEL_NAME`: LLM model identifier (default: `MiniMax-M3`).
- `EMBEDDING_MODEL_NAME`: Cloudflare Workers AI embedding model identifier (default: `@cf/baai/bge-small-en-v1.5`).
- `RATE_LIMIT_MAX`: Hourly request rate limit per IP (default: `10`).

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
