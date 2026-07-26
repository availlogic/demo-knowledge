# Technical Architecture: Knowledge Base Q&A

## 1. System Overview

The **Knowledge Base Q&A** platform (`knowledge.availlogic.com`) is a Multi-Document Hybrid Retrieval-Augmented Generation (Hybrid RAG) web application demonstrating 100% grounded Q&A over enterprise policy document repositories. The platform operates on a split-pane interactive workspace pairing a conversational AI interface with a multi-document viewer supporting dual-level position highlighting.

The architecture is divided into two primary tiers:
1. **Frontend Tier (Vite + React 18 + TypeScript)**: A single-page application (SPA) hosted on Cloudflare Pages. It indexes all enterprise documents simultaneously, provides optional document scope filtering, renders dual-level highlights (yellow token-level for lexical matches and amber chunk-level for vector matches), and manages real-time workspace interaction.
2. **Serverless Edge Backend Tier (Cloudflare Pages Functions)**: A stateless edge API function (`/api/ask.ts`) protected by an IP-based rate-limiting middleware (`_middleware.ts`) using Cloudflare KV (`RATE_LIMIT_KV`). It coordinates **Hybrid Search Fusion** combining lexical token matching (BM25 with character offsets) and semantic vector matching (cosine embeddings), merges ranks via Reciprocal Rank Fusion (RRF), communicates securely with Anthropic Claude 3.5 Sonnet, and returns grounded answers with precise document & section citations.

---

## 2. Core Design Principles & Technical Trade-offs

### 2.1 Design Principles
- **Global Multi-Document Scope**: All documents are indexed and queried by default without restricting users to an artificial single-document context.
- **Hybrid Search Fusion (Lexical + Vector)**: Combine BM25 tokenized keyword search (for exact terms, numbers, and offset tracking) with dense vector embeddings (for semantic intent), merged using Reciprocal Rank Fusion (RRF).
- **Dual-Level Position Highlighting**: Guarantee exact visual positioning on citation click (yellow underline for exact token offsets, amber block background for chunk boundaries).
- **Security & Secret Isolation**: Ensure the LLM API key (`LLM_API_KEY`) is stored exclusively in serverless edge environment variables and never exposed to client bundles.

### 2.2 Key Architectural Trade-offs
- **Hybrid RAG: Lexical Token Match + Edge Vector Embedding Search (RRF Fusion)**:
  - *Decision*: Combine tokenized inverted index search (`lexicalSearch.ts`) with vector embedding semantic search (`/api/vectorSearch.ts`), fused via Reciprocal Rank Fusion (`rrfFusion.ts`).
  - *Rationale*: Eliminates zero-retrieval edge cases while maintaining exact keyword precision for numbers/codes. Returns exact token character offsets (`start_offset`, `end_offset`) for lexical matches alongside chunk IDs for vector matches.

---

## 3. Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Browser (React 18 SPA)"]
        UI["User Interface (Split-Pane / Tabbed Mobile)"]
        DocLibrary["Global Document Library Indexer"]
        UIState["UI State & Telemetry Drawer"]
    end

    subgraph Edge ["Cloudflare Pages Edge Runtime"]
        Middleware["Rate Limit Middleware (_middleware.ts)"]
        AskEndpoint["API Endpoint (/api/ask.ts)"]
        LexicalEngine["Lexical BM25 Engine (Token Offsets)"]
        VectorSearch["Edge Vector Search (Embeddings)"]
        RRFFusion["Reciprocal Rank Fusion Engine (RRF)"]
        KV["Cloudflare KV (RATE_LIMIT_KV)"]
    end

    subgraph External ["External LLM Provider"]
        ClaudeAPI["Anthropic Messages API (Claude 3.5 Sonnet)"]
    end

    UI -->|1. User Query & Scope Filter| DocLibrary
    DocLibrary -->|2. POST /api/ask with Query & Repository Metadata| Middleware
    Middleware -->|3. Rate Limit Check| KV
    Middleware -->|4. Forward to /api/ask| AskEndpoint
    AskEndpoint -->|5a. Lexical Token Index Search| LexicalEngine
    AskEndpoint -->|5b. Semantic Vector Search| VectorSearch
    LexicalEngine -->|6a. Token Offsets & Lexical Scores| RRFFusion
    VectorSearch -->|6b. Chunk IDs & Vector Scores| RRFFusion
    RRFFusion -->|7. Top-K Hybrid Context Chunks| ClaudeAPI
    ClaudeAPI -->|8. Grounded Answer & Citations| AskEndpoint
    AskEndpoint -->|9. Return Answer, Citations & Dual Highlights| UIState
```

---

## 4. Module Decomposition & Directory Structure

The project follows a modular, decoupled architecture where each component and utility has a single, well-defined responsibility:

```
demo-knowledge/
├── docs/
│   ├── PRD.md
│   ├── Architecture.md
│   ├── API_Spec.md
│   └── Database.md
├── src/
│   ├── components/
│   │   ├── Topbar.tsx               # Header bar with brand logo and external link
│   │   ├── IntroBanner.tsx          # Introductory explanatory banner
│   │   ├── DocumentSelector.tsx     # Dropdown selector for switching policy documents
│   │   ├── ChatPanel.tsx            # Left panel containing message history and input
│   │   ├── ChatMessage.tsx          # Individual message bubble rendering inline citations
│   │   ├── QuickQuestions.tsx       # Pre-configured rapid question buttons
│   │   ├── DocumentViewer.tsx       # Right panel rendering full document text & TOC
│   │   ├── DocumentSection.tsx      # Individual document section with anchor & highlight
│   │   ├── CitationBadge.tsx        # Clickable [Section X.Y] badge component
│   │   ├── RAGPanel.tsx             # Collapsible inspection drawer for chunk scores
│   │   └── RateLimitBanner.tsx      # Banner display for HTTP 429 rate limit events
│   ├── data/
│   │   ├── handbook.ts              # TechCorp Employee Handbook 2026 dataset
│   │   ├── itSecurityPolicy.ts      # IT Security & Data Handling Policy dataset
│   │   ├── travelPolicy.ts          # Travel & Expense Guidelines dataset
│   │   ├── documents.ts             # Central registry mapping document IDs to datasets
│   │   ├── chunks.ts                # Unified pre-chunked dataset with keywords
│   │   └── quickQuestions.ts        # Pre-set questions mapped per document ID
│   ├── types/
│   │   └── index.ts                 # Shared TypeScript interfaces and type definitions
│   ├── utils/
│   │   ├── api.ts                   # Client HTTP API wrapper for /api/ask
│   │   └── chunkRetrieval.ts        # In-memory keyword match & relevance scoring logic
│   ├── App.tsx                      # Root application layout & state orchestrator
│   ├── main.tsx                     # Vite React entry point
│   └── index.css                    # Design system tokens and global styles
├── functions/
│   └── api/
│       ├── ask.ts                   # Cloudflare Pages Function Q&A API endpoint
│       └── _middleware.ts           # IP-based rate limiting Cloudflare middleware
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── wrangler.toml                    # Cloudflare Pages & KV configuration
```

---

## 5. Component Responsibilities & State Management

### 5.1 Root State Management (`App.tsx`)
The root application component maintains the centralized application state:
- `activeDocumentId`: Currently selected document ID ("handbook" | "it-security" | "travel-expense").
- `activeTab`: Active view mode on mobile devices ("ask" | "document").
- `messages`: Array of chat history objects (`ChatMessage[]`).
- `isLoading`: Boolean flag indicating active retrieval or LLM API processing.
- `highlightedSectionId`: Currently active document section ID targeted for scrolling and amber highlighting.
- `retrievedChunks`: Array of chunk objects (`RetrievedChunk[]`) returned from the latest retrieval query.
- `isRAGPanelOpen`: Boolean toggle state for the RAG transparency drawer.
- `isRateLimited`: Boolean toggle indicating whether the client IP has exceeded rate limits.

### 5.2 Key Inter-Component Communication
1. **Document Switch**:
   - `DocumentSelector` triggers `onSelectDocument(docId)`.
   - `App.tsx` updates `activeDocumentId`, clears chat messages (or resets to welcome state), loads document-specific quick questions, and updates `DocumentViewer`.
2. **Question Submission**:
   - User inputs free-form text or clicks a `QuickQuestion` button.
   - `App.tsx` invokes `retrieveRelevantChunks(query, activeDocumentId)` from `chunkRetrieval.ts`.
   - Top 3-5 relevant chunks are passed to `sendAskQuery()` in `api.ts`.
   - Upon API response, `App.tsx` appends the AI message, updates `retrievedChunks`, and sets `highlightedSectionId` to the primary cited section.
3. **Citation Click**:
   - User clicks `CitationBadge` `[Section X.Y]`.
   - `CitationBadge` calls `onCitationClick("X.Y")`.
   - `App.tsx` sets `highlightedSectionId = "X.Y"`.
   - On mobile screen (<768px), `App.tsx` automatically switches `activeTab` to `"document"`.
   - `DocumentViewer` executes `document.getElementById('section-X.Y')?.scrollIntoView({ behavior: 'smooth', block: 'center' })` and triggers amber highlight animation.

---

## 6. Data Flow & Sequence Diagrams

### 6.1 End-to-End Grounded Q&A Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant App as App.tsx
    participant Retrieval as chunkRetrieval.ts
    participant API as api.ts
    participant Middleware as _middleware.ts (CF Pages)
    participant Function as ask.ts (CF Function)
    participant KV as RATE_LIMIT_KV
    participant LLM as Anthropic Claude API
    participant Viewer as DocumentViewer.tsx

    User->>App: Submits question ("How many days of annual leave?")
    App->>App: Append user message to state & set isLoading=true
    App->>Retrieval: retrieveRelevantChunks(question, activeDocId)
    Retrieval-->>App: Return top 3-5 matched chunks
    App->>API: sendAskQuery({ question, documentId, chunks, history })
    API->>Middleware: POST /api/ask
    Middleware->>KV: GET rate:{ip}
    KV-->>Middleware: Return JSON timestamp array (e.g. [ts1, ts2])
    Middleware->>Middleware: Filter array: now - ts < 3600000
    
    alt Active timestamps count >= RATE_LIMIT_MAX (10)
        Middleware-->>API: 429 Too Many Requests (with Retry-After header)
        API-->>App: Throw RateLimitError
        App->>App: Set isRateLimited=true & display RateLimitBanner
    else Active timestamps count < RATE_LIMIT_MAX (10)
        Middleware->>KV: PUT rate:{ip} ([...filtered, now], TTL=3600)
        Middleware->>Function: Forward request to ask.ts
        Function->>LLM: Send grounded prompt + chunks + question
        LLM-->>Function: Return JSON response (answer, citedSections, retrievedChunks)
        Function-->>API: 200 OK (JSON Payload)
        API-->>App: Return AskResponsePayload
        App->>App: Append AI message & update retrievedChunks state
        App->>Viewer: Highlight & scroll to primary cited section [Section 3.2]
        Viewer-->>User: Auto-scrolls & applies amber highlight to Section 3.2
    end
```

---

## 7. Security & Isolation Architecture

1. **API Key Isolation**: The `LLM_API_KEY` credential is bound as an encrypted environment variable in Cloudflare Pages. It is accessed exclusively at runtime within `functions/api/ask.ts` via `context.env.LLM_API_KEY` and is never included in client JavaScript bundles.
2. **Prompt Injection & Scope Enforcement**:
   - System prompt instructs the model to act strictly as an enterprise knowledge assistant.
   - External knowledge usage is explicitly forbidden.
   - Output format is constrained to a strict JSON structure containing `answer`, `citedSections`, and `retrievedChunks`.
3. **Client IP Rate Limiting**:
   - Cloudflare Pages middleware (`_middleware.ts`) extracts client IP from the `CF-Connecting-IP` header.
   - Enforces a maximum threshold of `RATE_LIMIT_MAX = 20` requests per hour per IP.
   - Rejections return an HTTP `429 Too Many Requests` status code accompanied by a standard JSON error message.

---

## 8. Deployment & Infrastructure Architecture

- **Hosting Platform**: Cloudflare Pages global edge network.
- **Custom Subdomain**: `knowledge.availlogic.com` (configured via DNS CNAME record).
- **Build Pipeline**:
  - Node.js 20.x runtime environment.
  - Build command: `npm run build` (Vite output target: `dist`).
  - Functions directory: `functions/`.
- **Cloudflare Vectorize & Edge Vector DB Setup**:
  1. **Index Provisioning**:
     ```bash
     npx wrangler vectorize create demo-knowledge-vectors --dimensions=384 --metric=cosine
     ```
  2. **Multi-Document Embedding Upsert**:
     Generate 384-dimensional vector embeddings via Workers AI (`@cf/baai/bge-small-en-v1.5` or configurable `EMBEDDING_MODEL_NAME`) for chunks across all 4 enterprise documents (*handbook*, *it-security*, *travel-expense*, *remote-work*) and format as `vectors.ndjson`:
     ```json
     {"id": "chunk-handbook-3.1-1", "values": [...], "metadata": {"documentId": "handbook", "documentTitle": "TechCorp Employee Handbook 2026", "sectionId": "3.1", "sectionTitle": "Annual Leave", "text": "..."}}
     ```
     Insert vectors using Wrangler CLI:
     ```bash
     npx wrangler vectorize insert demo-knowledge-vectors --file=./vectors.ndjson
     ```
  3. **Pages Function Environment Binding (`wrangler.toml`)**:
     ```toml
     name = "demo-knowledge"
     pages_build_output_dir = "dist"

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

     [[kv_namespaces]]
     binding = "RATE_LIMIT_KV"
     id = "8d5398f33a804ef49ca493b7035b2de4"
     ```

---

## 9. Observability & Reliability

- **Graceful Error Handling**:
  - API Network Failures: Returns fallback message instructing the user to retry.
  - Rate Limits (429): Displays styled `RateLimitBanner` pointing to consultation options.
  - Invalid LLM JSON: Function catches parsing errors and falls back to structured error responses.
- **Edge Logging**: Cloudflare Pages Function execution logs provide real-time status for diagnostic monitoring.
