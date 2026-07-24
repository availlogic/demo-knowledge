# Demo 2: Knowledge Base Q&A

> **Project**: Enterprise Multi-Document Hybrid RAG Q&A with Precise Source Positioning
> **Subdomain**: `knowledge.availlogic.com`
> **Service**: Knowledge AI
> **Target Industry**: HR / Enterprise Knowledge Management / Compliance

---

## 1. Overview

This demo showcases a multi-document Hybrid RAG (Retrieval-Augmented Generation) knowledge assistant. Visitors interact with an AI that answers questions across an entire enterprise document library (Employee Handbook, IT Security Policy, Expense & Travel Policy, Remote Work Guidelines), with every answer citing specific documents and sections. The split-pane interface lets users view the conversation alongside the relevant source documents with dual-level interactive cross-referencing (token-level lexical highlights and chunk-level vector highlights).

The core value proposition: AI answers are **grounded across your entire document repository** using hybrid retrieval (lexical token matching + semantic vector matching), with precise attribution back to the exact source document and section.

---

## 2. Target Audience & Pain Point

**Audience**: HR managers, compliance officers, operations directors, and knowledge management leads.

**Pain Point**: Employees repeatedly ask HR the same policy questions (holiday allowance, expense limits, remote work rules, parental leave, etc.). HR spends hours answering these manually. When policies update, old answers persist. New hires are overwhelmed by 50+ page handbooks. Searching PDFs is slow and imprecise.

---

## 3. UI/UX Design

### 3.1 Overall Layout

Light mode only. Color palette inspired by knowledge/documentation platforms - warm neutrals with a deep purple or indigo as the primary accent (scholarly, trustworthy, knowledge-oriented).

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  [AvailLogic Logo -> availlogic.com]   Multi-Document Knowledge Base Q&A        [?]   │  <- Topbar
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─ Intro Banner ────────────────────────────────────────────────────────────────────┐ │
│  │  Ask questions across the entire document repository.                              │ │
│  │  Hybrid search (Lexical Token + Semantic Vector) grounds every answer with citations.│ │
│  └───────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                        │
│  ┌─ Document Selector & Scope Bar ───────────────────────────────────────────────────┐ │
│  │  [✓ All Documents (4)] [ Employee Handbook ] [ IT Security ] [ Expense Policy ]    │ │
│  └───────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                        │
│  ┌─ Chat Panel (Left) ──────────┐  ┌─ Multi-Document Viewer (Right) ─────────────────┐ │
│  │                              │  │                                                 │ │
│  │  ┌─ Quick Questions ──────┐  │  │  ┌─ Active Document Header ───────────────────┐ │ │
│  │  │ "How many days..."     │  │  │  │ TechCorp Employee Handbook 2026            │ │ │
│  │  │ "What is expense..."   │  │  │  └─────────────────────────────────────────┘ │ │
│  │  │ "Password rules..."    │  │  │                                                 │ │
│  │  └────────────────────────┘  │  │  ┌─ Table of Contents / Document Switcher ─────┐ │ │
│  │                              │  │  │ [Doc 1] Handbook  [Doc 2] IT Security... │ │ │
│  │  ┌─ Conversation ─────────┐  │  │  └─────────────────────────────────────────┘ │ │
│  │  │                        │  │  │                                                 │ │
│  │  │  User: What is annual  │  │  │  ┌─ Document Content ────────────────────────┐ │ │
│  │  │  leave & expense limit?│  │  │  │                                              │ │ │
│  │  │                        │  │  │  │  3.2 Annual Leave                            │ │ │
│  │  │  AI: Leave is 25 days  │  │  │  │  ██████████████████████ (Vector Chunk Highlight)│ │
│  │  │  [Handbook - Sec 3.2]. │  │  │  │  ...                                         │ │ │
│  │  │  Lunch limit is £25    │  │  │  │  Expense limit is <u>£25</u> (Lexical Token Highlight)│
│  │  │  [Expense - Sec 5.3].  │  │  │  │                                              │ │ │
│  │  └────────────────────────┘  │  │  └──────────────────────────────────────────┘ │ │
│  │                              │  └─────────────────────────────────────────────────┘ │
│  │  ┌─ Input ────────────────┐  │                                                      │
│  │  │ Ask across all docs... │  │                                                      │
│  │  └────────────────────────┘  │                                                      │
│  └──────────────────────────────┘                                                      │
│                                                                                        │
│  ┌─ RAG Transparency Panel (Collapsible) ────────────────────────────────────────────┐ │
│  │  Hybrid Search Fusion (RRF Top Chunks):                                             │ │
│  │  • [Chunk 1] Doc: Handbook | Lexical Rank: #1 (Offsets: 124-145) | Vector Rank: #2 │ │
│  │  • [Chunk 2] Doc: Expense  | Lexical Rank: #3 | Vector Rank: #1 (Score: 0.92)       │ │
│  └───────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                        │
│  ┌─ Bottom CTA ──────────────────────────────────────────────────────────────────────┐ │
│  │  Build an AI assistant for your own enterprise documents.                         │ │
│  └───────────────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Responsive Behavior

- **Desktop (>= 1024px)**: Side-by-side layout, roughly 45% chat / 55% multi-document viewer.
- **Tablet (768px - 1023px)**: Same ratio with tighter padding and collapsible document selector.
- **Mobile (< 768px)**: Tabbed interface: "Ask" (chat) and "Document Source" (viewer). When user clicks a multi-doc citation badge in chat, it automatically switches to the Document tab, loads the referenced document, and scrolls to the exact highlighted section.

### 3.3 Design Details

- **Color Palette**: White (#FFFFFF) background, Stone-50 (#FAFAF9) document panel, Indigo-600 (#4F46E5) primary accent for citations and links, Amber-100 (#FEF3C7) for vector chunk highlights, Yellow-200 (#FEF08A) with underline for token-level lexical highlights, Slate-700 (#334155) text.
- **Typography**: Inter for UI, serif font (e.g. Merriweather or Georgia) for document content.
- **Citation links**: Styled as inline pill badges `[Handbook - Sec 3.2]` in Indigo color, clickable.
- **Dual-Level Highlighting**:
  - **Vector Chunk Highlight**: Amber background block around the retrieved paragraph/chunk.
  - **Lexical Token Highlight**: Bright yellow highlight with bold text for exact matched keywords/tokens.

---

## 4. Interaction Flow

### 4.1 Initial State

- Chat panel shows a welcome message: "Hello! I'm the Enterprise Knowledge Assistant. Ask me anything across our company document library (Employee Handbook, IT Security Policy, Expense & Travel Guidelines, Remote Work Policy). I will perform a hybrid search (lexical + vector) and provide precise citations."
- Document scope defaults to "All Documents" (no single "current document" restriction).
- 6-8 quick question buttons displayed covering multiple policy topics.
- RAG Transparency Panel is collapsed by default.

### 4.2 Quick Question Flow

1. Visitor clicks a quick question (e.g. "What is the expense limit for lunches and remote work equipment?").
2. Question submitted to the hybrid retrieval pipeline.
3. System runs dual-index matching:
   - **Lexical Token Index**: Finds exact token occurrences and character offset ranges (`startOffset`, `endOffset`).
   - **Semantic Vector Index**: Calculates cosine similarity across document chunk embeddings.
   - **Reciprocal Rank Fusion (RRF)**: Combines token rank and vector rank into unified Top-K chunks.
4. LLM synthesizes an answer referencing multiple documents (e.g. `[Expense Policy - Sec 5.3]` and `[Remote Work - Sec 6.2]`).
5. Clicking any citation loads the corresponding document and auto-scrolls to the exact position, displaying chunk-level amber background and token-level yellow underline.

### 4.3 Free-form Question Flow

1. Visitor types a question into the global search bar.
2. System queries across all indexed documents in the repository.
3. If no relevant chunks match threshold, AI responds: "I couldn't find relevant details across the company document library. Please try asking about leave policies, IT security rules, travel expense limits, or remote work guidelines."

### 4.4 Citation Click Flow

1. Visitor clicks a citation badge `[IT Policy - Sec 7.2]` in an AI response.
2. Document viewer switches active document to "IT Policy" if not currently displayed.
3. Document viewer scrolls smoothly to Section 7.2.
4. Paragraph is highlighted with chunk background (amber) and exact matched tokens highlighted (yellow underline).

---

## 5. Technical Architecture

### 5.1 Hybrid Search & Retrieval Architecture

```
User Query
   │
   ├──► [ Lexical Token Indexer / BM25 ] ──► Token Matches + Offsets [start_offset, end_offset]
   │                                                                           │
   ├──► [ Semantic Vector Store / Embeddings ] ──► Dense Vector Similarity + Chunk ID
   │                                                                           │
   └───────────────────────► [ RRF Fusion & Reranker Engine ] ◄────────────────┘
                                            │
                                  Top-K Unified Context
                                            │
                                   [ LLM Synthesis ]
                                            │
                             Response + Multi-Doc Citations
```

### 5.2 Document Data Structure

```typescript
export interface SourceDocument {
  id: string;            // e.g. "doc-handbook", "doc-it-policy"
  title: string;         // e.g. "TechCorp Employee Handbook 2026"
  category: string;      // e.g. "HR", "IT", "Finance"
  sections: Section[];
}

export interface Section {
  id: string;            // e.g. "3.2"
  documentId: string;    // Belongs to parent document
  title: string;         // e.g. "Annual Leave"
  content: string;       // Full text content
}

export interface HybridChunk {
  chunkId: string;       // e.g. "chunk-handbook-12"
  documentId: string;    // Document identifier
  documentTitle: string; // Document display name
  sectionId: string;     // Section reference
  text: string;          // Chunk text (200-400 words)
  tokenOffsets: Array<{ term: string; start: number; end: number }>; // Lexical token positions
  vectorEmbedding?: number[]; // Semantic vector representation
}
```

### 5.3 Cloudflare Pages Function: `/api/ask`

**Endpoint**: `POST /api/ask`

**Request Body**:
```json
{
  "question": "What is the expense limit for lunch and password requirements?",
  "selectedDocId": null,
  "conversationHistory": []
}
```

**Response Body**:
```json
{
  "answer": "According to **[Expense Policy - Section 5.3]**, the meal allowance limit for lunch is **£25**. Password requirements specified in **[IT Security Policy - Section 7.2]** mandate at least 14 characters with multi-factor authentication.",
  "citations": [
    {
      "documentId": "doc-expense",
      "documentTitle": "Expense & Travel Policy",
      "sectionId": "5.3",
      "matchType": "hybrid",
      "chunkId": "chunk-expense-05",
      "tokenOffsets": [{ "term": "£25", "start": 142, "end": 145 }]
    },
    {
      "documentId": "doc-it-policy",
      "documentTitle": "IT Security Policy",
      "sectionId": "7.2",
      "matchType": "vector",
      "chunkId": "chunk-it-11",
      "tokenOffsets": []
    }
  ]
}
```

### 5.4 Retrieval Strategy

Since the handbook is relatively small (15-20 sections, ~8000 words total), we use a **hybrid approach**:

1. **Frontend keyword matching**: When user submits a question, the frontend scans `chunks.ts` for keyword overlap to identify the 3-5 most relevant chunks.
2. **Full context to LLM**: The Cloudflare Function sends these chunks (plus the question and conversation history) to the LLM, which generates an answer with explicit section citations.

This avoids the need for a vector database or embeddings API while still demonstrating the RAG pattern.

### 5.5 Cloudflare Pages Function: `/api/ask`

**Endpoint**: `POST /api/ask`

**Request Body**:
```json
{
  "question": "How many days of annual leave do I get?",
  "relevantChunks": [
    {
      "chunkId": "chunk-12",
      "sectionId": "3.2",
      "sectionTitle": "Annual Leave",
      "text": "All full-time employees receive 25 days of paid annual leave..."
    }
  ],
  "conversationHistory": [
    { "role": "user", "content": "previous question" },
    { "role": "assistant", "content": "previous answer" }
  ]
}
```

**Response Body**:
```json
{
  "answer": "According to **[Section 3.2]**, all full-time employees receive **25 days** of paid annual leave per calendar year. Part-time employees receive a pro-rated allowance based on their contracted hours. New employees who join mid-year receive a pro-rated allowance for their first year, as described in **[Section 3.2.1]**.",
  "citedSections": ["3.2", "3.2.1"],
  "retrievedChunks": [
    {
      "chunkId": "chunk-12",
      "sectionId": "3.2",
      "relevanceNote": "Direct answer to annual leave question"
    }
  ]
}
```

**LLM System Prompt**:
```
You are the TechCorp Knowledge Assistant. Your role is to answer employee questions about company policies based EXCLUSIVELY on the provided document chunks from the TechCorp Employee Handbook 2026.

Rules:
1. ONLY answer based on the provided document chunks. Do not use external knowledge.
2. ALWAYS cite the source section using the format [Section X.Y] where X.Y is the section ID.
3. If the provided chunks do not contain the answer, say: "I couldn't find information about that in the Employee Handbook. Try asking about leave policies, expenses, remote work, or other HR topics."
4. Keep answers concise but complete - typically 2-4 sentences.
5. Use bold (**text**) for key figures, dates, and important values.
6. Be professional and helpful in tone.

In your response JSON:
- "answer": Your response with [Section X.Y] citations inline.
- "citedSections": Array of section IDs you referenced.
- "retrievedChunks": Array of chunk objects with chunkId, sectionId, and a brief relevanceNote.
```

---

## 6. Environment Variables & Configuration (`wrangler.toml`)

Cloudflare KV namespace binding (`RATE_LIMIT_KV`) and non-secret environment variables are configured in `wrangler.toml`.

| Variable | Required / Optional | Description | Default / Example |
|----------|---------------------|-------------|-------------------|
| `LLM_API_KEY` | Required (Secret) | Secret API key for the LLM provider | `sk-ant-...` |
| `LLM_BASE_URL` | Optional | Endpoint URL | `https://api.anthropic.com/v1/messages` |
| `LLM_MODEL_NAME` | Optional | Model identifier | `claude-3-5-sonnet-20241022` |
| `RATE_LIMIT_MAX` | Optional | Maximum allowed requests per hour per IP | `20` |

### Cloudflare KV Binding
- Binding Name: `RATE_LIMIT_KV` (configured in `wrangler.toml`)

---

## 7. Handbook Content

Create a fictional but realistic employee handbook for "TechCorp" (a mid-sized tech company, ~150 employees). The handbook should contain approximately 15-20 sections across these chapters:

### Chapter 1: Introduction
- 1.1 Welcome & Company Overview
- 1.2 Company Values & Culture

### Chapter 2: Working Hours & Attendance
- 2.1 Standard Working Hours
- 2.2 Flexible Working Arrangements
- 2.3 Time Tracking

### Chapter 3: Leave Policies
- 3.1 Types of Leave
- 3.2 Annual Leave (25 days, pro-rata for part-time, carry-over rules)
- 3.3 Sick Leave (process, self-certification, doctor's note requirements)
- 3.4 Parental Leave (maternity, paternity, adoption, shared parental leave)
- 3.5 Other Leave (bereavement, jury duty, study leave, unpaid leave)

### Chapter 4: Compensation & Benefits
- 4.1 Pay Schedule & Method
- 4.2 Pension Scheme
- 4.3 Health Insurance
- 4.4 Professional Development Budget (GBP 1,500 per year)

### Chapter 5: Expenses & Travel
- 5.1 Expense Policy & Limits
- 5.2 Travel Booking Procedures
- 5.3 Meal & Entertainment Limits (GBP 25 lunch, GBP 75 dinner)

### Chapter 6: Remote & Hybrid Work
- 6.1 Remote Work Eligibility
- 6.2 Home Office Equipment Allowance (GBP 500 one-time)
- 6.3 Communication Expectations
- 6.4 Data Security for Remote Workers

### Chapter 7: IT & Security Policies
- 7.1 Acceptable Use Policy
- 7.2 Password & Authentication Requirements
- 7.3 Data Classification & Handling
- 7.4 Incident Reporting (24-hour SLA)

### Chapter 8: Performance & Development
- 8.1 Performance Review Cycle (quarterly check-ins, annual review)
- 8.2 Promotion Criteria
- 8.3 Learning & Development

### Chapter 9: Code of Conduct
- 9.1 Anti-Harassment Policy
- 9.2 Diversity & Inclusion
- 9.3 Grievance Procedure
- 9.4 Disciplinary Process

Each section should be 100-300 words with specific, quotable details (numbers, dates, thresholds) that the AI can reference precisely.

### Pre-set Quick Questions

1. "How many days of annual leave do I get?"
2. "What is the expense limit for business lunches?"
3. "Can I work from home? What are the requirements?"
4. "How do I report a security incident?"
5. "What is the professional development budget?"
6. "How does the performance review process work?"
7. "What is the parental leave policy?"
8. "How do I submit an expense claim?"

---

## 8. Topbar Component

Same structure as all demos:

```
┌──────────────────────────────────────────────────────────────┐
│  [AvailLogic Logo]  Knowledge Base Q&A      [availlogic.com →] │
└──────────────────────────────────────────────────────────────┘
```

- **Left**: AvailLogic logo linking to `https://availlogic.com`.
- **Center**: Demo title "Knowledge Base Q&A".
- **Right**: Link to `https://availlogic.com`.
- **Style**: White background, subtle bottom border, fixed top, ~56px height.

---

## 9. Bottom CTA Section

```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│   Turn your company documents into an intelligent assistant.     │
│   We build custom RAG solutions that work with your existing     │
│   knowledge base - SharePoint, Confluence, Google Drive, or PDF. │
│                                                                  │
│   [Book a Free Consultation →]  (calendly link)                  │
│   [Learn More →]  (availlogic.com/services/knowledge-ai)         │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 10. Testing Requirements

### Unit Tests
- `handbook.ts`: All sections have id, title, content fields; no empty content.
- `chunks.ts`: All chunks reference valid section IDs; no chunk exceeds 500 words.
- `chunkRetrieval.ts`: Keyword matching returns relevant chunks for known questions.
- `CitationBadge`: Renders correctly and triggers scroll on click.

### Integration Tests
- `/api/ask`: Valid question returns answer with citations; irrelevant question returns "not found" response.
- Rate limiting: Verify 429 after exceeding limit.
- Conversation history: Multi-turn follow-up maintains context.

### Manual Verification
- Click each quick question and verify the answer cites real sections from the handbook.
- Click citation badges and verify document viewer scrolls to the correct section.
- On mobile, verify tab switching works when clicking citations.
- Ask a question completely unrelated to the handbook (e.g. "What's the weather?") and verify the AI declines gracefully.
- Test with follow-up questions that reference previous answers.

---

## 11. Deployment

1. Create a new Cloudflare Pages project linked to the demo repo.
2. Set custom domain: `knowledge.availlogic.com`.
3. Add DNS CNAME record for `knowledge` subdomain.
4. Set environment variables (see Section 6).
5. Create KV namespace and bind for rate limiting.
6. Deploy via `git push`.

**Build Command**: `npm run build`
**Build Output Directory**: `dist`
**Node.js Version**: 20.x
