# End-to-End (E2E) Test Scenarios: Knowledge Base Q&A

This document specifies the end-to-end (E2E) user journey scenarios for the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`). These scenarios validate complete multi-step user workflows across desktop split-pane and mobile tabbed interfaces derived from `docs/User-Flows.md`, `docs/Screen-Specs.md`, and `docs/PRD.md`.

---

## E2E-01: Quick Question Exploration Flow

- **Scenario Name**: Zero-Friction Quick Question Execution
- **Scenario ID**: `E2E-01`
- **User Persona**: Sarah Jenkins (HR Director evaluating self-service policy assistant)
- **Target Device**: Desktop Viewport (1280x800px)

### Flow Steps
1. Visitor navigates to `https://knowledge.availlogic.com`.
2. Workspace loads with split-pane layout: Left Chat Panel (45%) and Right Document Viewer (55%).
3. Visitor locates the Quick Question pill buttons above the conversation feed.
4. Visitor clicks quick question button: *"How many days of annual leave do I get?"*.
5. Question is appended to chat feed as a user bubble (right-aligned, `#F1F5F9` background).
6. Chat feed displays animated typing indicator (*"Searching documents..."*).
7. Client retrieval engine queries in-memory `chunks.ts` and dispatches `POST /api/ask` payload.
8. AI message renders with grounded answer: *"According to [Section 3.2], all full-time employees receive 25 days of paid annual leave per calendar year..."*.
9. Citation badge `[Section 3.2]` renders in primary Indigo (`#4F46E5`).
10. Right Document Viewer panel automatically executes smooth scroll (`scrollIntoView`) to center Section 3.2 heading.
11. Section 3.2 paragraph background transitions to warm amber (`#FEF3C7`) with left border indicator (`#F59E0B`) for 4 seconds.

### Verification Criteria
- [x] AI answer contains correct citation badge `[Section 3.2]`.
- [x] Document Viewer auto-scrolls to Section 3.2 without user manual scrolling.
- [x] Amber highlight animation activates on Section 3.2 paragraph.
- [x] No page reload or full screen flicker occurs.

---

## E2E-02: Free-Form Query & Out-of-Scope Handling Flow

- **Scenario Name**: Custom Query & Strict Grounding Refusal
- **Scenario ID**: `E2E-02`
- **User Persona**: David Chen (VP of Technology auditing AI hallucination protection)
- **Target Device**: Desktop Viewport (1440x900px)

### Flow Steps
1. Visitor clicks Chat Input field at bottom of Left Chat Panel.
2. Visitor types free-form query: *"What is the daily meal expense limit on business trips?"* and hits `Enter`.
3. System matches query against `travelPolicy.ts` / `handbook.ts` expense chunks (Section 5.3 / Section 3.1).
4. System returns grounded response citing `[Section 5.3]` with bold figures: **GBP 25** lunch and **GBP 75** dinner.
5. Document viewer scrolls to Section 5.3 with amber highlight.
6. Visitor types an off-topic question: *"What is the current stock price of Apple?"* and hits `Enter`.
7. Client retrieval engine calculates zero chunk matches above minimum relevance threshold (score < 0.35).
8. Edge function returns polite refusal message: *"I couldn't find information about that in the company documentation. I can only answer questions based on official policy documents..."*.

### Verification Criteria
- [x] Valid policy question yields grounded answer with bold figures and citation.
- [x] Off-topic question returns polite refusal message with zero citations (`citedSections: []`).
- [x] System never hallucinates external financial or weather information.

---

## E2E-03: Mobile Citation Cross-Referencing Flow

- **Scenario Name**: Mobile Touch Citation Navigation & Tab Switching
- **Scenario ID**: `E2E-03`
- **User Persona**: Enterprise Employee on mobile device
- **Target Device**: Mobile Viewport (iPhone 14 / 375x812px Touch)

### Flow Steps
1. Mobile user lands on `knowledge.availlogic.com` on a 375px wide viewport.
2. Interface displays top segmented tab bar: *"Ask"* tab (active) and *"Document"* tab.
3. User types question: *"How do I report a security incident?"* and taps `Send`.
4. AI message renders on *"Ask"* tab containing citation badge `[Section 7.4]`.
5. User taps citation pill `[Section 7.4]` directly on touch screen.
6. Interface automatically toggles active view state from *"Ask"* tab to *"Document"* tab.
7. Mobile Document Viewer panel mounts, smoothly scrolls to Section 7.4, and applies amber highlight (`#FEF3C7`).
8. Floating navigation pill *"Back to Chat"* appears at top of Document tab view.
9. User taps *"Back to Chat"* pill. View state returns instantly to *"Ask"* tab.

### Verification Criteria
- [x] Tapping citation badge on mobile switches active tab view automatically.
- [x] Document viewer scrolls directly to cited section on mobile viewport.
- [x] Floating *"Back to Chat"* button allows instant 1-tap return to conversation feed.

---

## E2E-04: Multi-Document Selector Navigation Flow

- **Scenario Name**: Real-Time Multi-Document Context Switching
- **Scenario ID**: `E2E-04`
- **User Persona**: Compliance Officer auditing policy repositories
- **Target Device**: Desktop Viewport (1280x800px)

### Flow Steps
1. User views default workspace with *"TechCorp Employee Handbook 2026"* active.
2. User clicks Document Selector dropdown menu above Document Viewer pane.
3. User selects *"IT Security & Data Handling Policy"* (`documentId = "it-security"`).
4. Document Viewer cross-fades content to display IT Security Policy title and TOC (Sections 1.1 to 4.1).
5. Chat Panel Quick Question pills update to display security-focused prompts (*"What is the password length requirement?"*, *"How do I report a lost laptop?"*).
6. User clicks quick question *"What is the password length requirement?"*.
7. AI responds with grounded answer citing `[Section 2.1]` from IT Security Policy: minimum **14 characters** and **90-day rotation**.
8. Document Viewer auto-scrolls to IT Security Section 2.1 and highlights text in amber.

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
