# End-to-End (E2E) Test Scenarios: Knowledge Base Q&A

This document specifies the end-to-end (E2E) user journey scenarios for the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`). These scenarios validate complete multi-step user workflows across desktop split-pane and mobile tabbed interfaces derived from `docs/User-Flows.md`, `docs/Screen-Specs.md`, and `docs/PRD.md`.

---

## E2E-01: Cross-Document Hybrid Question Exploration Flow

- **Scenario Name**: Multi-Document Hybrid RAG Execution & Dual-Level Highlighting
- **Scenario ID**: `E2E-01`
- **User Persona**: Sarah Jenkins (HR Director evaluating enterprise knowledge assistant)
- **Target Device**: Desktop Viewport (1280x800px)

### Flow Steps
1. Visitor navigates to `https://knowledge.availlogic.com`.
2. Workspace loads with split-pane layout: Left Chat Panel (45%) and Right Multi-Document Viewer (55%). Default scope tag is *"All Documents"*.
3. Visitor types query in search bar: *"What is annual leave entitlement and business lunch expense limit?"*.
4. System executes Hybrid Search (Lexical Token Matching + Semantic Vector Matching) fused via RRF across all enterprise documents.
5. AI message renders grounded answer: *"According to **[Handbook - Section 3.2]**, all full-time employees receive 25 days of annual leave. Meal limit for business lunch is £25 as specified in **[Expense Policy - Section 5.3]**."*.
6. Citation badges `[Handbook - Section 3.2]` and `[Expense Policy - Section 5.3]` render inline.
7. Visitor clicks `[Expense Policy - Section 5.3]`.
8. Document Viewer automatically switches active view to "Expense Policy" and executes smooth scroll (`scrollIntoView`) to Section 5.3.
9. Section 5.3 applies amber block highlight (`#FEF3C7`) for vector chunk boundary and yellow highlight (`#FEF08A`) with bold text on exact token match `"£25"`.

### Verification Criteria
- [x] AI answer contains multi-document citations referencing distinct policy documents.
- [x] Document Viewer switches active document and auto-scrolls to target section on citation click.
- [x] Dual-level highlighting (amber chunk block + yellow token text) activates correctly.
- [x] No page reload or full screen flicker occurs.

---

## E2E-02: Free-Form Query & Out-of-Scope Handling Flow

- **Scenario Name**: Custom Query & Strict Grounding Refusal
- **Scenario ID**: `E2E-02`
- **User Persona**: David Chen (VP of Technology auditing AI hallucination protection)
- **Target Device**: Desktop Viewport (1440x900px)

### Flow Steps
1. Visitor clicks Chat Input field at bottom of Left Chat Panel.
2. Visitor types free-form query: *"What is the password requirement and remote work allowance?"* and hits `Enter`.
3. System matches query against `doc-it-policy` and `doc-remote-work` chunks via Hybrid Search.
4. System returns grounded response citing `[IT Policy - Section 7.2]` and `[Remote Work - Section 6.2]`.
5. Document viewer scrolls to cited sections with dual-level highlights.
6. Visitor types an off-topic question: *"What is the current stock price of Apple?"* and hits `Enter`.
7. Hybrid retrieval engine calculates zero chunk matches above minimum relevance threshold.
8. Edge function returns polite refusal message: *"I couldn't find information about that across the company document library. I can only answer questions based on official policy documents..."*.

### Verification Criteria
- [x] Valid policy question yields grounded answer citing multiple documents with bold figures.
- [x] Off-topic question returns polite refusal message with zero citations (`citations: []`).
- [x] System never hallucinates external financial or weather information.

---

## E2E-03: Mobile Citation Cross-Referencing Flow

- **Scenario Name**: Mobile Touch Citation Navigation & Tab Switching
- **Scenario ID**: `E2E-03`
- **User Persona**: Enterprise Employee on mobile device
- **Target Device**: Mobile Viewport (iPhone 14 / 375x812px Touch)

### Flow Steps
1. Mobile user lands on `knowledge.availlogic.com` on a 375px wide viewport.
2. Interface displays top segmented tab bar: *"Ask"* tab (active) and *"Document Source"* tab.
3. User types question: *"How do I report a security incident?"* and taps `Send`.
4. AI message renders on *"Ask"* tab containing citation badge `[IT Policy - Section 7.4]`.
5. User taps citation pill `[IT Policy - Section 7.4]` directly on touch screen.
6. Interface automatically toggles active view state from *"Ask"* tab to *"Document Source"* tab.
7. Mobile Document Viewer panel loads IT Security Policy document, smoothly scrolls to Section 7.4, and applies dual-level highlights.
8. Floating navigation pill *"Back to Chat"* appears at top of Document tab view.
9. User taps *"Back to Chat"* pill. View state returns instantly to *"Ask"* tab.

### Verification Criteria
- [x] Tapping citation badge on mobile switches active tab view automatically.
- [x] Document viewer loads target document and scrolls directly to cited section on mobile viewport.
- [x] Floating *"Back to Chat"* button allows instant 1-tap return to conversation feed.

---

## E2E-04: Multi-Document Scope Tag Filtering Flow

- **Scenario Name**: Scope Tag Selection & Search Isolation
- **Scenario ID**: `E2E-04`
- **User Persona**: Compliance Officer auditing policy repositories
- **Target Device**: Desktop Viewport (1280x800px)

### Flow Steps
1. User views default workspace with *"All Documents"* tag selected.
2. User clicks *"IT Security Policy"* scope tag on the document scope bar.
3. Search scope indicator updates to display *"Filtered: IT Security Policy"*.
4. User submits question *"What are the data classification rules?"*.
5. Hybrid RAG search restricts retrieval exclusively to `doc-it-policy` chunks.
6. AI responds with grounded answer citing `[IT Policy - Section 7.3]`.
7. User clicks *"All Documents"* tag to reset scope back to global multi-document search.

### Verification Criteria
- [x] Dropdown selection cleanly updates Document Viewer text and TOC.
- [x] Quick Questions refresh dynamically to match active document domain.
- [x] Q&A retrieval engine queries IT Security chunks exclusively without handbook context contamination.

---

## E2E-05: RAG Transparency Inspection Flow

- **Scenario Name**: Technical Buyer Telemetry Audit
- **Scenario ID**: `E2E-05`
- **User Persona**: David Chen (AI Buyer evaluating RAG auditability)
- **Target Device**: Desktop Viewport (1440x900px)

### Flow Steps
1. User submits question: *"What is the annual professional development budget?"*.
2. AI message renders with answer citing `[Section 4.3]` (**GBP 1,500/year**).
3. User clicks `Inspect RAG Retrieval (^)` toggle on the bottom telemetry bar.
4. Bottom RAG Transparency drawer smoothly expands upward (height: 280px).
5. User inspects telemetry elements:
   - Top Match Badge: `Score: 0.94 - Section 4.3`.
   - Retrieved Chunks Table: Lists chunk ID `chunk-handbook-4.3-1`, similarity score, and match type `Hybrid`.
   - Raw Text Snippet Box: Displays full text of Section 4.3 passed to LLM.
6. User clicks `[Copy Raw Chunk Text]` button. Button text updates to `"Copied!"` for 2 seconds.

### Verification Criteria
- [x] Telemetry drawer expands cleanly without hiding chat input controls.
- [x] Retrieved chunk IDs and similarity scores match actual query execution.
- [x] Raw text snippet copy action succeeds.

---

## E2E-06: Service Conversion Flow

- **Scenario Name**: Enterprise Sales Consultation Lead Trigger
- **Scenario ID**: `E2E-06`
- **User Persona**: HR Director ready to request custom enterprise build
- **Target Device**: Any Viewport

### Flow Steps
1. User scrolls to the Bottom CTA Banner at the bottom of the workspace.
2. User reads headline: *"Turn your company documents into an intelligent assistant."*.
3. User clicks primary CTA button *"Book a Free Consultation ->"*.
4. Browser opens new tab navigating directly to AvailLogic Calendly scheduling page (`https://availlogic.com/book`).

### Verification Criteria
- [x] Link opens in new tab (`target="_blank"`, `rel="noopener noreferrer"`).
- [x] Sales conversion link target matches registered URL.

---

## E2E-07: Rate Limit Threshold Enforcement Flow

- **Scenario Name**: Abuse Prevention & 429 Conversion Trigger
- **Scenario ID**: `E2E-07`
- **User Persona**: Automated Script / Heavy Tester
- **Target Device**: Any Viewport

### Flow Steps
1. Client submits 20 valid questions within 60 minutes from IP `198.51.100.22`.
2. Client submits 21st question within the same hour window.
3. Cloudflare Pages middleware `_middleware.ts` intercepts request, detects KV count >= 20, and returns `HTTP 429 Too Many Requests`.
4. Interface renders styled amber notice banner inside chat feed: *"You've reached the demo limit (20 requests/hour). Visit availlogic.com to discuss building your own knowledge assistant."*.
5. Chat Input field locks in disabled state with placeholder: *"Rate limit reached"*.
6. Direct button *"Book Consultation for Unlimited Access"* renders inside the alert box.

### Verification Criteria
- [x] 21st request is blocked at edge middleware without incurring LLM API cost.
- [x] High-visibility 429 banner and disabled input state render cleanly.
- [x] Consultation conversion button is functional inside rate limit banner.
