# Product Requirements Document (PRD): Knowledge Base Q&A

## 1. Executive Summary

The **Knowledge Base Q&A** platform (`knowledge.availlogic.com`) is an interactive, Retrieval-Augmented Generation (RAG) web demonstration tailored for HR leaders, compliance officers, and enterprise knowledge management teams. It showcases how enterprise AI can deliver 100% grounded answers to employee policy and operational inquiries with direct, synchronous source attribution.

By pairing a conversational AI interface with a live, interactive document viewer in a split-pane workspace, the platform provides immediate cross-referencing between generated answers and the underlying document text. Operating on curated, pre-chunked datasets of fictional company documents - including the *TechCorp Employee Handbook 2026*, *IT Security & Data Handling Policy*, and *Travel & Expense Guidelines* - the system eliminates AI hallucinations, highlights exact policy sections upon citation click, enables seamless multi-document switching, and provides transparent RAG inspection for technical buyers. The platform is hosted cost-effectively on Cloudflare Pages with serverless edge logic and in-memory retrieval.

---

## 2. Background

Knowledge workers spend between 1.8 and 3.6 hours per day searching for internal policy and operational information. In typical organizations, HR, IT, and operations teams are inundated with repetitive inquiries regarding annual leave, expense thresholds, IT security procedures, and remote work guidelines. Traditional search across static PDFs and intranets results in low accuracy, employee frustration, and outdated information persistence.

While enterprise teams are eager to leverage Generative AI to automate Q&A across multiple internal repositories, concerns over AI hallucinations, data security, and lack of verifiable citations hinder adoption. The Knowledge Base Q&A platform addresses this gap by serving as a live, interactive proof-of-capability for AvailLogic's custom RAG and knowledge AI consulting services.

---

## 3. Problem Statement

1. **Repetitive Support Overhead**: HR and IT teams expend significant time answering identical policy queries manually across different functional domains.
2. **Stale Information Propagation**: Local PDF copies and informal chat answers result in employees acting on superseded guidelines.
3. **Imprecise & Slow Document Search**: Traditional keyword search across lengthy PDF handbooks and policy manuals requires tedious scanning.
4. **AI Hallucination & Compliance Risks**: Standard ungrounded LLMs produce plausible but inaccurate policy figures (e.g. incorrect expense limits or leave days), introducing compliance and legal risks.
5. **Trust Deficit in Enterprise AI**: Enterprise buyers lack confidence in black-box AI tools that do not provide verifiable, clickable section-level source citations.

---

## 4. Product Vision Alignment

This PRD directly aligns with [docs/Vision.md](file:///Users/victorxu/projects/demo-knowledge/docs/Vision.md), [docs/Constraints.md](file:///Users/victorxu/projects/demo-knowledge/docs/Constraints.md), and [docs/Research_Report.md](file:///Users/victorxu/projects/demo-knowledge/docs/Research_Report.md) by enforcing:
- **100% Grounded Q&A**: Restricting LLM generation strictly to provided document chunks.
- **Interactive Source Attribution**: Synchronous auto-scrolling and amber highlighting of cited sections.
- **Multi-Document Support**: Seamless switching between Employee Handbook, IT Security Policy, and Travel Guidelines in Phase 1.
- **Dual-Pane Desktop / Tabbed Mobile UX**: Seamless adaptability across screen sizes.
- **Enterprise Conversion Focus**: Driving consultation bookings and custom service inquiries for AvailLogic.

---

## 5. Goals

- **Demonstrate Grounded AI Performance**: Provide accurate, verifiable answers derived exclusively from authoritative company documentation text.
- **Multi-Document Capability**: Enable instant switching between distinct policy repositories (*Employee Handbook*, *IT Security Policy*, and *Travel & Expense Guidelines*).
- **Seamless Interactive Citations**: Enable one-click navigation from inline citation badges `[Section X.Y]` directly to the corresponding text block with smooth scrolling and visual highlighting.
- **Technical & RAG Transparency**: Expose retrieved chunks, similarity relevance scores, and system prompt constraints via a collapsible RAG inspection panel.
- **High Operational Efficiency & Hybrid RAG Precision**: Combine fast client-side keyword retrieval over structured TypeScript chunks (`chunks.ts`) with edge-side vector embedding semantic search (`/api/vectorSearch.ts`), fused together via Reciprocal Rank Fusion (RRF) in serverless edge execution (`/api/ask.ts`).
- **Drive Business Conversion**: Achieve high engagement and click-through rates to AvailLogic's consultation booking calendar.

---

## 6. Non-goals

- **User File Uploads**: The demo does not support runtime uploading or parsing of arbitrary PDF/Word documents by visitors.
- **User Authentication & Accounts**: No user login, registration, or cross-session persistence across browser restarts.
- **Dynamic Content Editing**: No in-browser editing or modifying of document sections by end users.
- **External Vector Database Integration**: No Pinecone, Weaviate, or external embedding pipeline required for this static demo corpus.
- **Dark Mode Support**: Theme is strictly locked to light mode to maintain brand consistency.

---

## 7. Target Users

1. **HR Managers & Operations Leads**: Seeking to streamline employee policy dissemination and reduce repetitive ticket volume.
2. **Compliance & Knowledge Officers**: Responsible for auditability, governance, and preventing inaccurate policy statements.
3. **Enterprise Employees & New Hires**: Needing fast, accurate answers regarding leave, expenses, IT security, and working hours.
4. **Enterprise AI Buyers & Technology Executives**: Evaluating AvailLogic's RAG architecture and UX capabilities for custom enterprise engagements.

---

## 8. Personas

### Persona A: Sarah Jenkins (HR Director, Mid-Market Enterprise)
- **Background**: Manages HR operations for 200 employees. Spends 10+ hours a week answering routine leave and expense questions.
- **Goals**: Wants a reliable self-service policy assistant that never gives wrong answers.
- **Pain Points**: Worries about employees relying on outdated local PDF copies or unverified AI chats.

### Persona B: David Chen (VP of Technology / AI Buyer)
- **Background**: Evaluating custom AI software vendors to build an internal knowledge assistant over SharePoint and Confluence.
- **Goals**: Needs to verify vendor technical expertise in multi-document RAG, citation grounding, and prompt security.
- **Pain Points**: Skeptical of vendor pitch decks; wants to test a live, responsive demo with multi-document selection and transparent retrieval inspection.

---

## 9. User Journeys

### Journey 1: Quick Question Exploration
1. Visitor lands on `knowledge.availlogic.com`.
2. Reads Intro Banner and views pre-configured quick question buttons (e.g. *"How many days of annual leave do I get?"*).
3. Clicks quick question button.
4. Chat panel displays typing indicator (*"Searching documents..."*).
5. AI answer renders inline citation badge `[Section 3.2]`.
6. Document viewer panel on the right automatically scrolls to Section 3.2 and highlights paragraph in amber.
7. Visitor expands RAG Transparency Panel to inspect retrieved chunks and relevance scores.

### Journey 2: Free-Form Query & Out-of-Scope Handling
1. Visitor types free-form question in input box: *"What is the expense limit for business lunches?"*.
2. System retrieves relevant expense chunks (`Section 5.3`) and generates grounded answer with citation `[Section 5.3]`.
3. Visitor types off-topic question: *"What is the weather in London today?"*.
4. System detects lack of relevant document context and responds gracefully: *"I couldn't find information about that in the company documentation. I can only answer questions based on official policy documents..."*

### Journey 3: Mobile Citation Cross-Referencing
1. Mobile user (<768px) views "Ask" tab.
2. Submits question and receives response with citation badge `[Section 6.2]`.
3. Taps citation badge `[Section 6.2]`.
4. Interface automatically switches active tab to "Document" tab and smoothly scrolls to Section 6.2 with amber highlight.

### Journey 4: Multi-Document Selector Navigation
1. Visitor opens the document selector dropdown above the Document Viewer panel.
2. Selects *"IT Security & Data Handling Policy"* from the dropdown options (*Employee Handbook*, *IT Security Policy*, *Travel & Expense Guidelines*).
3. Document Viewer dynamically updates to display the IT Security Policy document structure and Table of Contents.
4. Quick questions and chat retrieval scope instantly adapt to query the active document context.

---

## 10. User Stories

| ID | As a... | I want to... | So that... |
| :--- | :--- | :--- | :--- |
| **US-01** | Visitor | Click a pre-configured quick question | I can immediately test RAG capabilities without typing. |
| **US-02** | Visitor | Type free-form policy questions | I can test specific scenarios relevant to my company's policies. |
| **US-03** | Visitor | Click inline citation badges `[Section X.Y]` | The document viewer automatically scrolls to and highlights the cited text. |
| **US-04** | Technical Buyer | Expand the RAG Transparency Panel | I can inspect chunk retrieval scores and system context. |
| **US-05** | Mobile User | Interact with a tabbed UI ("Ask" vs "Document") | I can read chat responses and document text clearly on small screens. |
| **US-06** | HR Manager | See clear refusal messages for off-scope queries | I am confident the AI won't hallucinate non-existent company rules. |
| **US-07** | Prospective Client | Click "Book a Free Consultation" | I can contact AvailLogic to build a custom solution for my organization. |
| **US-08** | Visitor | Switch active documents via dropdown selector | I can test grounded Q&A across distinct document sets (Handbook, IT Security, Travel Expenses). |

---

## 11. Functional Requirements

### 11.1 Topbar Component
- Display AvailLogic logo (linking to `https://availlogic.com`).
- Display title "Knowledge Base Q&A".
- Provide external header link to `https://availlogic.com`.
- Fixed positioning, light background, height ~56px.

### 11.2 Intro Banner Component
- Briefly explain demo purpose: grounded Q&A over company policy documentation with exact citations.

### 11.3 Chat Panel & Input Component
- Render AI welcome message on load.
- Render pre-configured quick question buttons tailored to active document scope.
- Display multi-turn chat messages (user right-aligned, AI left-aligned).
- Provide text input with Enter key & button submission.
- Disable submit button when input is empty or API call is pending.
- Display typing indicator state during retrieval & API execution.

### 11.4 Interactive Citation Badges
- Render inline pill badges `[Section X.Y]` inside AI messages using primary accent color (Indigo-600 `#4F46E5`).
- On badge click:
  - Trigger smooth scroll to corresponding section element in Document Viewer (`scrollIntoView({ behavior: 'smooth', block: 'center' })`).
  - Apply animated amber background highlight (`#FEF3C7`) to target section element.
  - On mobile (<768px): Automatically switch active tab from "Ask" to "Document".

### 11.5 Document Viewer Component
- Render structured text for active document (*TechCorp Employee Handbook 2026*, *IT Security Policy*, or *Travel & Expense Guidelines*).
- Include collapsible/interactive Table of Contents for direct manual section navigation.
- Use serif typography (Georgia/Merriweather) for body content to visually distinguish document text from UI controls.
- Maintain separate scroll container with stone-50 background (`#FAFAF9`).

### 11.6 RAG Transparency Panel Component
- Collapsible bottom/drawer panel.
- Display retrieved chunk objects, associated section IDs, chunk text snippets, and relevance scores for the latest query.

### 11.7 Rate Limiting & Error Handling Component
- Render friendly error banner/chat message upon receiving `429 Too Many Requests`: *"You've reached the demo limit. Visit availlogic.com to discuss building your own knowledge assistant."*
- Display standard fallback message upon server/API failure.

### 11.8 Bottom CTA Component
- Present enterprise value proposition and call-to-action buttons:
  - Primary: *"Book a Free Consultation →"* (Calendly link).
  - Secondary: *"Learn More →"* (`availlogic.com/services/knowledge-ai`).

### 11.9 Multi-Document Selector Component
- Render a styled dropdown selector positioned above the Document Viewer / Header area.
- Options:
  1. *TechCorp Employee Handbook 2026* (Default)
  2. *IT Security & Data Handling Policy*
  3. *Travel & Expense Guidelines*
- On selection change, update Document Viewer content, Table of Contents, active quick questions, and retrieval scope seamlessly.

---

## 12. Non-functional Requirements

### 12.1 Performance
- Sub-second UI response initialization for chunk matching.
- Smooth scrolling duration < 500ms.
- Serverless API response time < 3 seconds total LLM latency.

### 12.2 Security & Isolation
- Server-side isolation of `LLM_API_KEY` in Cloudflare Pages Functions; key must never be included in client build artifacts.
- Prompt injection protection via strict system prompt scoping.
- IP-based rate limiting using Cloudflare KV.

### 12.3 Reliability & Availability
- Hosted on Cloudflare Pages global edge network with 99.9% uptime.
- Client-side fallback handling for unexpected network disconnects.

### 12.4 Usability & Accessibility
- Responsive layout adapting seamlessly from split-pane desktop (>=1024px) to tabbed UI on mobile (<768px).
- High-contrast text compliance (Slate-700 on White/Stone-50).

---

## 13. Business Rules

1. **Strict Grounding Rule**: Answers MUST be generated based EXCLUSIVELY on provided document chunks. The LLM must not incorporate external knowledge.
2. **Mandatory Citation Rule**: Every factual statement derived from document text MUST include an inline citation `[Section X.Y]`.
3. **Out-of-Scope Rule**: If a query cannot be answered using the provided chunks, the assistant MUST state its inability to answer and suggest valid document topics.
4. **Rate Limit Rule**: Maximum 20 requests per hour per client IP address. Exceeding this limit triggers a 429 status and rate limit notification.
5. **No Em Dashes Rule**: All documentation, UI strings, and code comments must refrain from using em dashes ("—").

---

## 14. Assumptions

- **Pre-Chunked Multi-Document Datasets**: Curated document sets (*Employee Handbook*, *IT Security Policy*, *Travel Expense Guidelines*) are pre-chunked into structured TypeScript files (`chunks.ts`, `handbook.ts`, `itSecurityPolicy.ts`, `travelPolicy.ts`) and loaded in client memory for instant keyword retrieval.
- **Browser Compatibility**: Target modern browsers (Chrome, Edge, Safari, Firefox) supporting ES2022+ and Flexbox/Grid layouts.

---

## 15. Constraints

- **Frontend Tech Stack**: Vite + React 18 + TypeScript.
- **Styling**: Vanilla CSS + Tailwind CSS (Light mode only).
- **Primary Color Palette**: White `#FFFFFF`, Stone-50 `#FAFAF9`, Indigo-600 `#4F46E5`, Amber-100 `#FEF3C7`, Slate-700 `#334155`.
- **Backend Infrastructure**: Cloudflare Pages Functions (`/functions/api/ask.ts`, `_middleware.ts`).
- **Environment Configuration**: `LLM_API_KEY` (secret), `LLM_BASE_URL` (`https://api.anthropic.com/v1/messages`), `LLM_MODEL_NAME` (`claude-3-5-sonnet-20241022`), `RATE_LIMIT_MAX` (20).
- **Deployment Subdomain**: `knowledge.availlogic.com`.

---

## 16. Dependencies

- **Cloudflare Pages & Cloudflare KV**: Hosting platform and rate-limiting storage namespace (`RATE_LIMIT_KV`).
- **LLM API Provider**: Anthropic Messages API (or OpenAI-compatible endpoint).
- **Node.js**: 20.x runtime environment for build pipeline.

---

## 17. Risks

| Risk | Impact | Likelihood | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Invalid Citation Generation** | High | Low | Enforce strict JSON output schema validation in `/api/ask.ts` and cross-verify cited section IDs against active document definitions. |
| **Adversarial Prompt Injection** | Medium | Medium | Implement rigid system prompt rules instructing the model to reject non-document commands. |
| **API Cost Spikes / Script Abuse** | Medium | Medium | Bound requests using Cloudflare KV rate limiting per IP address (`RATE_LIMIT_MAX = 20`). |
| **Mobile UX Squishing** | Medium | Low | Use state-driven tabbed interface ("Ask" vs "Document") below 768px screen width. |

---

## 18. Acceptance Criteria

- [ ] **Grounded Answers**: AI answers to document queries accurately cite valid sections (e.g. `[Section 3.2]`).
- [ ] **Multi-Document Selector**: Switching between *Employee Handbook*, *IT Security Policy*, and *Travel & Expense Guidelines* updates document viewer, table of contents, and Q&A context.
- [ ] **Citation Navigation**: Clicking any citation badge smoothly scrolls the Document Viewer to the corresponding section and highlights it in amber.
- [ ] **Mobile Responsiveness**: On mobile (<768px), clicking a citation badge automatically switches tab to "Document" and focuses the cited text.
- [ ] **Off-Scope Handling**: Questions unrelated to active document content receive a polite refusal message.
- [ ] **Transparency Panel**: Collapsible RAG inspection panel displays retrieved chunks and similarity scores.
- [ ] **Rate Limiting**: Sending >20 requests/hour from the same IP returns a 429 status and displays rate limit notice.
- [ ] **Security**: `LLM_API_KEY` is not present anywhere in client bundle artifacts.
- [ ] **Build & Tests**: `npm run build` succeeds cleanly; unit and integration tests pass.

---

## 19. Success Metrics

- **Attribution Accuracy**: 100% of generated answers contain accurate citations matching active document section IDs.
- **Citation Click & Multi-Doc Engagement**: Frequency of interaction with document selector dropdown and citation badges.
- **Conversion Rate**: Click-through rate on consultation booking links (`availlogic.com`).

---

## 20. Scope

### Phase 1 Scope (Current Implementation)
- Multi-document curated dataset (*TechCorp Employee Handbook 2026*, *IT Security & Data Handling Policy*, *Travel & Expense Guidelines*).
- Multi-Document Selector dropdown component allowing real-time switching of active document scope.
- Pre-chunked TypeScript data (`chunks.ts`) with client-side keyword retrieval (`chunkRetrieval.ts`).
- Serverless Cloudflare Pages Function endpoint (`/api/ask.ts`) integration with Claude 3.5 Sonnet.
- Dual-pane desktop layout + state-driven mobile tabbed UI.
- Clickable citation badges with smooth auto-scroll & amber highlight animation.
- Suite of pre-configured quick question buttons per document context.
- Collapsible RAG Transparency Panel.
- Cloudflare KV rate limiting (20 requests/hour/IP).

---

## 21. Future Scope (Phase 2)

- **Document Text Filter**: In-viewer search bar for filtering document sections on the fly.
- **Transcript Export**: Downloadable PDF/JSON summary of Q&A session for compliance auditing.

---

## 22. Open Questions

1. **Rate Limit Threshold**: Confirmed default rate limit of 20 requests/hour per client IP address. (Resolved)
2. **Multi-Document Support**: Confirmed inclusion of Multi-Document Selector dropdown in Phase 1 scope. (Resolved)

---

## 23. Change Log

| Timestamp | Type | Summary | Sections |
| :--- | :--- | :--- | :--- |
| 2026-07-24T08:04:00Z | Add | Created initial implementation-ready Product Requirements Document (PRD) based on Vision, Constraints, Research Report, and Idea specifications. | All Sections (1-23) |
| 2026-07-24T08:08:30Z | Replace | Updated default rate limit to 20 requests/hour per IP and moved Multi-Document Support (Handbook, IT Security, Travel Expenses) into Phase 1 Scope. | Executive Summary, Background, Problem Statement, Vision Alignment, Goals, User Journeys, User Stories, Functional Requirements, Business Rules, Assumptions, Constraints, Acceptance Criteria, Scope, Future Scope, Open Questions |

