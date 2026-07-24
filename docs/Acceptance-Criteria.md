# Acceptance Criteria & Definition of Done: Knowledge Base Q&A

This document establishes the deterministic Acceptance Criteria and Definition of Done (DoD) for all features of the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`). Derived directly from `docs/PRD.md` (Section 18 & 13), `docs/Architecture.md`, `docs/API_Spec.md`, and `docs/Visual-Guidelines.md`.

---

## 1. Feature AC-01: Grounded Q&A Performance & Citations

### Acceptance Conditions
- [ ] Every AI-generated answer MUST be derived exclusively from document text chunks supplied in `relevantChunks`.
- [ ] Every factual claim derived from a chunk MUST contain an inline citation badge formatted strictly as `[Section X.Y]` (e.g. `[Section 3.2]`).
- [ ] Key figures, monetary limits, leave days, and thresholds MUST be styled in bold (`**text**`).
- [ ] Citations MUST correspond to valid section IDs present in the active document dataset (`handbook`, `it-security`, or `travel-expense`).

### Definition of Done (DoD)
- Unit and integration tests verify zero citation hallucinations across all curated question sets.
- Automated API contract tests confirm `citedSections` array in `200 OK` response payload contains exact cited section IDs.

---

## 2. Feature AC-02: Citation Auto-Scroll & Amber Visual Highlighting

### Acceptance Conditions
- [ ] Clicking any inline citation badge `[Section X.Y]` in desktop view (>=1024px) MUST trigger smooth scrolling (`scrollIntoView({ behavior: 'smooth', block: 'center' })`) to target element `#section-x-y` in Document Viewer.
- [ ] The cited document section paragraph MUST apply an amber background highlight (`#FEF3C7`) with a 4px left amber border (`#F59E0B`).
- [ ] The amber highlight animation MUST persist for 4 seconds before gracefully fading back to standard background (`#FAFAF9`).
- [ ] Manual scrolling in the Document Viewer MUST remain fully responsive during and after citation highlight animations.

### Definition of Done (DoD)
- Functional test cases `FTC-CIT-01` and `FTC-CIT-02` pass with 0 failures.
- Visual inspection confirms WCAG AAA contrast ratio (17.5:1) for Slate-900 text on Amber-100 highlight background.

---

## 3. Feature AC-03: Multi-Document Selector Scope Switching

### Acceptance Conditions
- [ ] Top header of Document Viewer MUST present a styled dropdown selector listing:
  1. *TechCorp Employee Handbook 2026* (`handbook`, Default)
  2. *IT Security & Data Handling Policy* (`it-security`)
  3. *Travel & Expense Guidelines* (`travel-expense`)
- [ ] Selecting a new document option MUST instantly update the Document Viewer text and Table of Contents without page reload.
- [ ] Switching documents MUST refresh Quick Question pills to present domain-relevant prompts for the new active document.
- [ ] Future Q&A queries MUST execute retrieval strictly over the newly selected document's chunk dataset.

### Definition of Done (DoD)
- Integration test `ITC-RET-02` confirms document scope isolation.
- E2E scenario `E2E-04` passes end-to-end multi-document Q&A workflow.

---

## 4. Feature AC-04: Mobile Tabbed UI & Navigation

### Acceptance Conditions
- [ ] On screen viewports <768px, the workspace MUST display a 44px segmented tab bar with tabs: *"Ask"* (Chat) and *"Document"* (Viewer).
- [ ] Default active mobile tab MUST be *"Ask"*.
- [ ] Tapping an inline citation badge `[Section X.Y]` inside a chat message on mobile MUST automatically switch active tab view from *"Ask"* to *"Document"*.
- [ ] Mobile Document Viewer MUST scroll to Section X.Y and apply amber highlight immediately following tab transition.
- [ ] A floating *"Back to Chat"* navigation button MUST appear at top of Document tab view to allow 1-tap return to conversation feed.

### Definition of Done (DoD)
- Functional test cases `FTC-MOB-01` and `FTC-MOB-02` pass on 375px viewport simulations.
- E2E scenario `E2E-03` passes on mobile browser emulator.

---

## 5. Feature AC-05: Out-of-Scope Query Handling & Refusal

### Acceptance Conditions
- [ ] Queries unrelated to company documentation (e.g. general knowledge, weather, stock prices) MUST receive a polite refusal response.
- [ ] Refusal response MUST state inability to answer and suggest valid document topics (leave, expenses, IT security, working hours).
- [ ] Refusal response payload MUST set `citedSections` to an empty array (`[]`) and `retrievedChunks` to `[]`.
- [ ] No citation badges `[Section X.Y]` shall be rendered for out-of-scope responses.

### Definition of Done (DoD)
- Integration test `ITC-API-02` confirms refusal JSON response contract.
- E2E scenario `E2E-02` verifies polite refusal UI presentation.

---

## 6. Feature AC-06: RAG Transparency Inspection Panel

### Acceptance Conditions
- [ ] A collapsible RAG Transparency Panel MUST be positioned at bottom of workspace.
- [ ] Clicking summary bar MUST toggle panel height between 48px (Collapsed) and 280px (Expanded).
- [ ] Expanded drawer MUST display top relevance score badge, retrieved chunks table (Chunk ID, Section Title, Score, Match Type), and raw chunk text snippet.
- [ ] A `[Copy Raw Chunk Text]` button MUST copy raw text to clipboard and display `"Copied!"` confirmation state for 2 seconds.

### Definition of Done (DoD)
- Functional test `FTC-RAG-01` passes drawer expand/collapse toggle.
- Telemetry output verified against actual retrieval engine output.

---

## 7. Feature AC-07: Rate Limiting & Security Isolation

### Acceptance Conditions
- [ ] Client IPs exceeding 20 requests per hour MUST receive HTTP status `429 Too Many Requests`.
- [ ] 429 response MUST render amber notice banner in chat: *"You've reached the demo limit (20 requests/hour). Visit availlogic.com to discuss building your own knowledge assistant."*.
- [ ] Chat input field MUST lock in disabled state upon 429 response.
- [ ] `LLM_API_KEY` credential MUST NEVER be present in client JavaScript bundle artifacts (`dist/`).

### Definition of Done (DoD)
- Integration tests `ITC-MW-01`, `ITC-MW-02`, and `ITC-API-04` pass cleanly.
- Automated static bundle scanner confirms zero secret keys in build output.

---

## 9. Feature AC-09: Hybrid RAG Search & Reciprocal Rank Fusion (RRF)

### Acceptance Conditions
- [ ] Retrieval engine MUST combine candidate chunks from both Branch 1 (Keyword Search) and Branch 2 (VectorDB Semantic Search).
- [ ] Chunks MUST be merged and scored using Reciprocal Rank Fusion formula ($RRF\_Score(d) = \sum \frac{1}{60 + \text{rank}(d)}$).
- [ ] Zero-retrieval edge cases (e.g. `"what is this document about?"`) MUST retrieve relevant document sections via vector semantic search even with zero keyword overlap.
- [ ] Exact term queries (e.g. `"GBP 1,500"`, `"BitLocker"`) MUST preserve exact keyword match precision via Branch 1 ranking.
- [ ] RAG Telemetry drawer MUST render source badges (`Keyword`, `Vector`, or `Hybrid`) for each retrieved chunk.
- [ ] If VectorDB bindings or API keys are unconfigured, retrieval MUST gracefully fall back to pure keyword search without throwing uncaught exceptions.

### Definition of Done (DoD)
- Unit tests `tests/unit/hybridFusion.test.ts` pass with 100% coverage on RRF calculation and fallback logic.
- E2E test verifies semantic overview query `"what is this document about?"` produces grounded response and hybrid telemetry badges.

---

## 10. Feature AC-10: Build, Test & Quality Compliance

### Acceptance Conditions
- [ ] Command `npm run build` MUST execute and complete cleanly with 0 TypeScript (`tsc`) compilation errors.
- [ ] All unit, functional, integration, and E2E test suites MUST pass with 100% success rate.
- [ ] Light mode design system tokens MUST be strictly enforced (No dark mode toggle).
- [ ] All UI strings, documentation, and code comments MUST refrain from using em dashes ("-") per project global rules.

### Definition of Done (DoD)
- CI pipeline completes build and test jobs successfully.
- Codebase clean of prohibited syntax and formatting.
