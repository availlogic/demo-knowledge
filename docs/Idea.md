# Demo 2: Knowledge Base Q&A

> **Project**: Enterprise Employee Handbook RAG Q&A with Source Citations
> **Subdomain**: `knowledge.availlogic.com`
> **Service**: Knowledge AI
> **Target Industry**: HR / Enterprise Knowledge Management / Compliance

---

## 1. Overview

This demo showcases a RAG (Retrieval-Augmented Generation) knowledge assistant. Visitors interact with an AI that answers questions about a fictional company's employee handbook, with every answer citing specific sections of the source document. The split-pane interface lets users see both the conversation and the original document simultaneously, with interactive cross-referencing.

The core value proposition: AI answers are **grounded in your actual documents**, not hallucinated. Every claim links back to the source text.

---

## 2. Target Audience & Pain Point

**Audience**: HR managers, compliance officers, operations directors, and knowledge management leads.

**Pain Point**: Employees repeatedly ask HR the same policy questions (holiday allowance, expense limits, remote work rules, parental leave, etc.). HR spends hours answering these manually. When policies update, old answers persist. New hires are overwhelmed by 50+ page handbooks. Searching PDFs is slow and imprecise.

---

## 3. UI/UX Design

### 3.1 Overall Layout

Light mode only. Color palette inspired by knowledge/documentation platforms - warm neutrals with a deep purple or indigo as the primary accent (scholarly, trustworthy, knowledge-oriented).

```
┌──────────────────────────────────────────────────────────────────────┐
│  [AvailLogic Logo -> availlogic.com]   Knowledge Base Q&A      [?] │  <- Topbar
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─ Intro Banner ──────────────────────────────────────────────────┐ │
│  │  Ask questions about company policies.                          │ │
│  │  Every answer cites the source document.                        │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌─ Chat Panel (Left) ──────────┐  ┌─ Document Viewer (Right) ───┐ │
│  │                              │  │                              │ │
│  │  ┌─ Quick Questions ──────┐  │  │  ┌─ Document Title ───────┐ │ │
│  │  │ "How many days..."     │  │  │  │ TechCorp Employee      │ │ │
│  │  │ "What is the..."       │  │  │  │ Handbook 2026          │ │ │
│  │  │ "Can I work..."        │  │  │  └────────────────────────┘ │ │
│  │  └────────────────────────┘  │  │                              │ │
│  │                              │  │  ┌─ Table of Contents ────┐ │ │
│  │  ┌─ Conversation ─────────┐  │  │  │ 1. Introduction        │ │ │
│  │  │                        │  │  │  │ 2. Working Hours       │ │ │
│  │  │  User: How many days   │  │  │  │ 3. Leave Policies      │ │ │
│  │  │  of annual leave?      │  │  │  │ 4. Expenses            │ │ │
│  │  │                        │  │  │  │ 5. Remote Work         │ │ │
│  │  │  AI: According to      │  │  │  │ ...                    │ │ │
│  │  │  [Section 3.2], all    │  │  │  └────────────────────────┘ │ │
│  │  │  full-time employees   │  │  │                              │ │
│  │  │  receive 25 days...    │  │  │  ┌─ Document Content ─────┐ │ │
│  │  │                        │  │  │  │                        │ │ │
│  │  └────────────────────────┘  │  │  │  3.2 Annual Leave      │ │ │
│  │                              │  │  │  ██████████████████████ │ │ │
│  │  ┌─ Input ────────────────┐  │  │  │  <- highlighted text   │ │ │
│  │  │ Ask a question...  [→] │  │  │  │                        │ │ │
│  │  └────────────────────────┘  │  │  └────────────────────────┘ │ │
│  └──────────────────────────────┘  └──────────────────────────────┘ │
│                                                                      │
│  ┌─ RAG Transparency Panel (Collapsible) ──────────────────────────┐ │
│  │  Retrieved Chunks: [Chunk 1: Section 3.2, Score 0.94] [...]     │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌─ Bottom CTA ────────────────────────────────────────────────────┐ │
│  │  Build an AI assistant for your own documents.                   │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

### 3.2 Responsive Behavior

- **Desktop (>= 1024px)**: Side-by-side layout, roughly 45% chat / 55% document.
- **Tablet (768px - 1023px)**: Same ratio but tighter spacing.
- **Mobile (< 768px)**: Tabbed interface. Two tabs: "Ask" (chat) and "Document" (viewer). When user clicks a source citation in the chat, automatically switch to Document tab and scroll to the cited section.

### 3.3 Design Details

- **Color Palette**: White (#FFFFFF) background, Stone-50 (#FAFAF9) document panel, Indigo-600 (#4F46E5) primary accent for citations and links, Amber-100 (#FEF3C7) for document highlight backgrounds, Slate-700 (#334155) text.
- **Typography**: Inter for UI, serif font (e.g. Merriweather or Georgia) for document content to distinguish it from the chat UI.
- **Citation links**: Styled as inline pill badges `[Section 3.2]` in Indigo color, clickable.
- **Document highlights**: Yellow/amber background with subtle left border when a source is referenced.
- **Chat bubbles**: User messages right-aligned with light blue background, AI messages left-aligned with white background and subtle border.

---

## 4. Interaction Flow

### 4.1 Initial State

- Chat panel shows a welcome message from the AI: "Hello! I'm the TechCorp Knowledge Assistant. Ask me anything about company policies, benefits, or procedures. I'll answer based on our Employee Handbook and show you the exact source."
- Below the welcome message, 6-8 quick question buttons are displayed.
- Document viewer shows the handbook's cover page / table of contents.
- RAG Transparency Panel is collapsed by default.

### 4.2 Quick Question Flow

1. Visitor clicks a quick question button (e.g. "How many days of annual leave do I get?").
2. Question appears as a user message in the chat.
3. Chat shows a typing indicator ("Searching documents...").
4. API call to Cloudflare Function with the question + relevant document chunks.
5. AI response appears with citation markers like `[Section 3.2]`.
6. Document viewer automatically scrolls to Section 3.2 and highlights the relevant paragraph with an amber background.
7. RAG Transparency Panel updates (if expanded) showing which chunks were retrieved and their relevance scores.

### 4.3 Free-form Question Flow

1. Visitor types a question in the input field and presses Enter or clicks send.
2. Same flow as quick question.
3. If the question is unrelated to the handbook content, AI responds: "I couldn't find information about that in the Employee Handbook. I can only answer questions based on the company documentation. Try asking about leave policies, expenses, remote work, or other HR topics."

### 4.4 Citation Click Flow

1. Visitor clicks a citation marker `[Section 3.2]` in an AI response.
2. Document viewer scrolls smoothly to Section 3.2.
3. The referenced paragraph is highlighted with an amber background and a subtle animation (fade-in highlight).
4. On mobile: automatically switches to the "Document" tab.

### 4.5 Multi-turn Conversation

- Previous messages remain visible in the chat.
- The Cloudflare Function receives the last 2-3 messages as conversation history for context continuity.
- The AI can reference previous answers: "As I mentioned earlier regarding Section 3.2..."

### 4.6 Error States

- **Rate limit**: Friendly message in chat: "You've reached the demo limit. Visit availlogic.com to discuss building your own knowledge assistant."
- **API error**: "Sorry, I'm having trouble connecting. Please try again in a moment."
- **Empty input**: Send button is disabled.

---

## 5. Technical Architecture

### 5.1 Project Structure

```
knowledge-demo/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/
│   │   ├── Topbar.tsx
│   │   ├── IntroBanner.tsx
│   │   ├── ChatPanel.tsx          # Conversation + input
│   │   ├── ChatMessage.tsx        # Individual message bubble
│   │   ├── QuickQuestions.tsx      # Pre-set question buttons
│   │   ├── DocumentViewer.tsx     # Scrollable document content
│   │   ├── DocumentSection.tsx    # Individual document section
│   │   ├── CitationBadge.tsx      # Clickable [Section X.Y] badge
│   │   ├── RAGPanel.tsx           # Collapsible retrieval details
│   │   ├── BottomCTA.tsx
│   │   └── RateLimitBanner.tsx
│   ├── data/
│   │   ├── handbook.ts            # Full handbook content, structured by sections
│   │   ├── chunks.ts              # Pre-chunked text with section IDs
│   │   └── quickQuestions.ts      # Pre-set question list
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── api.ts
│       └── chunkRetrieval.ts      # Simple keyword-based chunk retrieval
├── functions/
│   └── api/
│       ├── ask.ts                 # LLM Q&A endpoint
│       └── _middleware.ts         # Rate limiting
├── public/
│   └── favicon.ico
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── wrangler.toml
```

### 5.2 Frontend Stack

- **Framework**: Vite + React 18 + TypeScript
- **Styling**: Tailwind CSS (light mode only)
- **Scroll behavior**: `scrollIntoView({ behavior: 'smooth', block: 'center' })`
- **Mobile tabs**: Simple state-driven tab component, no routing needed

### 5.3 Document Data Structure

The handbook content is stored as structured TypeScript data:

```typescript
interface HandbookSection {
  id: string;          // e.g. "3.2"
  title: string;       // e.g. "Annual Leave"
  parentId?: string;   // e.g. "3" for nesting
  content: string;     // Full text of this section
}

interface HandbookChunk {
  chunkId: string;     // e.g. "chunk-12"
  sectionId: string;   // Links to HandbookSection.id
  text: string;        // The chunk text (200-400 words)
  keywords: string[];  // Pre-extracted keywords for simple retrieval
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
