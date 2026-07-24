# User Flows Specification: Knowledge Base Q&A

This document outlines the primary user journeys, interactive flows, navigation structure, and decision logic for the **Knowledge Base Q&A** demo application (`knowledge.availlogic.com`).

---

## 1. Overview

### 1.1 Product Goals
- Demonstrate 100% grounded, hallucination-free AI Q&A derived exclusively from company policy documents.
- Provide interactive, synchronous section-level citation cross-referencing between chat answers and original document text.
- Support seamless multi-document switching across distinct corporate policy sets (*TechCorp Employee Handbook 2026*, *IT Security & Data Handling Policy*, and *Travel & Expense Guidelines*).
- Deliver transparent RAG inspection for enterprise technical buyers evaluating custom AI solutions.
- Drive high-intent visitor conversion to AvailLogic consultation booking and custom AI engineering services.

### 1.2 Primary User Types
- **HR Directors & Operations Managers**: Evaluating self-service policy automation to eliminate repetitive support tickets.
- **Compliance & Knowledge Officers**: Verifying document grounding, auditability, and prevention of AI hallucinations.
- **Enterprise Employees & New Hires**: Seeking quick, accurate answers regarding leave, expenses, remote work, and IT policies.
- **Enterprise AI Buyers & Tech Executives**: Assessing RAG architecture, retrieval transparency, and UI polish.

### 1.3 Entry Points
- **Direct Domain Access**: Visitors landing on `https://knowledge.availlogic.com`.
- **AvailLogic Services Referral**: Visitors clicking through from `https://availlogic.com/services/knowledge-ai`.
- **Shared Deep Links**: Visitors opening URL parameters pre-configured with active document selections or query parameters.

---

## 2. Navigation Architecture

```mermaid
flowchart TD
    Landing[Visitor Lands on knowledge.availlogic.com] --> Topbar[Topbar Header]
    Topbar --> Intro[Intro Banner & Value Prop]
    Intro --> Workspace{Device Breakpoint?}
    
    Workspace -- Desktop / Tablet (>= 768px) --> SplitPane[Dual-Pane Split Layout]
    Workspace -- Mobile (< 768px) --> TabbedPane[Tabbed Layout: Ask vs Document]
    
    SplitPane --> LeftPanel[Left Chat Panel]
    SplitPane --> RightPanel[Right Document Viewer]
    
    TabbedPane -- Active Tab: Ask --> LeftPanel
    TabbedPane -- Active Tab: Document --> RightPanel
    
    LeftPanel --> QuickQ[Quick Question Pills]
    LeftPanel --> ChatFeed[Conversation Feed & Citation Badges]
    LeftPanel --> ChatInput[Chat Input Bar]
    
    RightPanel --> DocSelect[Multi-Document Dropdown]
    RightPanel --> TOC[Table of Contents Drawer]
    RightPanel --> DocViewer[Serif Document Content Area]
    
    LeftPanel -- Click Citation Badge [Section X.Y] --> CitationScroll[Auto-Scroll & Amber Highlight]
    CitationScroll --> RightPanel
    
    LeftPanel -- Click Expand RAG --> RAGDrawer[Collapsible RAG Transparency Panel]
    
    LeftPanel -- Rate Limit Exceeded --> RateLimitAlert[429 Banner & Conversion CTA]
    
    SplitPane --> FooterCTA[Bottom CTA: Book Consultation]
    TabbedPane --> FooterCTA
```

---

## 3. User Journeys

### Journey 1: Quick Question Exploration

- **User Objective**: Instantly test AI Q&A capabilities without manual typing.
- **Starting Point**: Main Workspace Screen on page load.
- **Trigger**: User clicks a pre-configured Quick Question pill button (e.g., *"How many days of annual leave do I get?"*).
- **Navigation Sequence**:
  1. User selects a Quick Question pill button in the Chat Panel.
  2. Selected question text is appended to the conversation feed as a right-aligned user bubble.
  3. Chat input field and quick question buttons enter a disabled pending state.
  4. Animated typing indicator appears in the chat feed (*"Searching documents..."*).
  5. API call executes client-side keyword retrieval over active document chunks and requests LLM response.
  6. Typing indicator is replaced by a left-aligned AI message containing the grounded response and inline citation badge `[Section 3.2]`.
  7. Interactive citation badge `[Section 3.2]` renders in primary Indigo (`#4F46E5`).
  8. Document Viewer automatically smoothly scrolls to Section 3.2.
  9. Section 3.2 paragraph transitions background color to warm amber (`#FEF3C7`) with an amber left indicator border for 3 seconds.
- **Decision Points**:
  - *Has the user interacted before?*: If first query, RAG Transparency Panel hint badge highlights.
- **Branching Logic**:
  - *If on Desktop (>=768px)*: Scroll occurs synchronously in the adjacent right pane.
  - *If on Mobile (<768px)*: Active tab automatically switches from "Ask" tab to "Document" tab, followed by auto-scroll.
- **Validation Steps**: Verify cited section ID (`Section 3.2`) exists in active document dataset.
- **Success Outcome**: User sees a precise, grounded answer and witnesses immediate document cross-referencing.
- **Cancellation Paths**: User clicks "Stop Generation" or switches active document during pending request (cancels current abort controller).
- **Recovery Flows**: If retrieval returns low confidence, display fallback grounding statement.
- **Error Handling**: Display clear error banner if network request fails.

---

### Journey 2: Free-Form Query & Out-of-Scope Handling

- **User Objective**: Ask custom policy questions or edge case inquiries.
- **Starting Point**: Chat Input Bar in the Chat Panel.
- **Trigger**: User types text into input field and presses Enter or clicks Send button.
- **Navigation Sequence**:
  1. User types query (e.g., *"What is the daily meal expense allowance on business trips?"*).
  2. Send button activates once non-whitespace input exceeds 2 characters.
  3. User submits query. Input bar clears and locks.
  4. Query message appears in chat stream. Typing indicator initiates.
  5. Retrieval engine matches input against pre-chunked dataset.
  6. *Scenario A (Grounded Match)*: AI responds with grounded policy figures and citation `[Section 5.3]`. Document viewer scrolls to Section 5.3.
  7. *Scenario B (Out-of-Scope Query)*: User asks *"What is the weather in Paris?"*. Retrieval engine detects zero chunk matches above relevance threshold.
  8. System returns polite refusal message: *"I couldn't find information about that in the official company documentation. I am trained to answer questions exclusively based on official policy documents such as leave, expenses, and security guidelines."*
- **Decision Points**:
  - *Relevance Score Threshold*: Chunks must achieve cosine/keyword score >= 0.35 to be passed to LLM.
- **Branching Logic**:
  - *High Score*: Render grounded answer + inline citation badges.
  - *Low/Zero Score*: Render out-of-scope refusal message without citation badges.
- **Validation Steps**: Client-side input length check (max 500 characters). Strip potential HTML injection tags.
- **Success Outcome**: Grounded response provided for valid queries; clear boundary enforcement for off-topic queries.
- **Cancellation Paths**: User clears input bar prior to submission.
- **Recovery Flows**: Offer suggested sample questions relevant to active document scope.
- **Error Handling**: Highlight input box in red if whitespace-only submission is attempted.

---

### Journey 3: Mobile Citation Cross-Referencing

- **User Objective**: Read full policy context when clicking a citation on mobile screens (<768px).
- **Starting Point**: Mobile Viewport (<768px) on "Ask" Tab.
- **Trigger**: User taps an inline citation badge `[Section 6.2]` inside an AI chat bubble.
- **Navigation Sequence**:
  1. User views AI response on "Ask" tab.
  2. User taps `[Section 6.2]` pill badge.
  3. System triggers view state transition: active tab toggles from "Ask" (`tab = 'chat'`) to "Document" (`tab = 'document'`).
  4. Mobile Document Viewer panel mounts/activates instantly.
  5. Smooth scroll animation executes within the document container to center Section 6.2.
  6. Amber highlight animation (`#FEF3C7`) pulses around Section 6.2 text block.
  7. Floating "Back to Chat" pill button appears at top of Document tab for quick return.
- **Decision Points**:
  - *Viewport Width*: Evaluate `window.innerWidth < 768px`.
- **Branching Logic**:
  - *Mobile*: Switch tab -> Scroll document -> Show "Back to Chat" quick pill.
  - *Desktop*: Perform in-pane scroll only (no tab switch needed).
- **Validation Steps**: Ensure target DOM element `id="section-6-2"` is mounted before triggering `scrollIntoView`.
- **Success Outcome**: Seamless context switch from conversation to document source on touch screens.
- **Cancellation Paths**: User taps screen during scroll to halt movement.
- **Recovery Flows**: If section element is not found, open Table of Contents and highlight parent chapter.
- **Error Handling**: Fallback to top-of-page scroll if element ref fails.

---

### Journey 4: Multi-Document Selector Navigation

- **User Objective**: Switch Q&A context between different enterprise policy documents.
- **Starting Point**: Multi-Document Selector dropdown above the Document Viewer.
- **Trigger**: User opens dropdown and selects a different document (e.g., *"IT Security & Data Handling Policy"*).
- **Navigation Sequence**:
  1. User clicks Document Selector dropdown menu.
  2. Options list displays available documents:
     - *TechCorp Employee Handbook 2026* (Default)
     - *IT Security & Data Handling Policy*
     - *Travel & Expense Guidelines*
  3. User selects *"IT Security & Data Handling Policy"*.
  4. Document Viewer cross-fades content to render IT Security Policy text and updated Table of Contents.
  5. Chat Panel Quick Question pills dynamically refresh to display IT Security relevant prompts (e.g., *"What is the password length requirement?"*, *"How do I report a lost laptop?"*).
  6. Active retrieval scope switches strictly to IT Security chunk index.
  7. System appends a subtle inline notice in chat: *"Active document switched to IT Security & Data Handling Policy."*
- **Decision Points**:
  - *Preserve Chat History?*: Retain previous multi-turn conversation, but enforce new document retrieval scope for future turns.
- **Branching Logic**:
  - *Document Switch*: Update `activeDocumentId` state -> re-index client retrieval scope -> update Quick Question buttons.
- **Validation Steps**: Confirm document dataset loaded in memory before completing state transition.
- **Success Outcome**: User seamlessly queries different corporate policy manuals in a single session.
- **Cancellation Paths**: User closes dropdown without changing selection.
- **Recovery Flows**: Fallback to default handbook if document loading fails.
- **Error Handling**: Display toast notice if dataset fails to switch.

---

### Journey 5: RAG Transparency Panel Inspection

- **User Objective**: Technical buyers inspect chunk matching, relevance scores, and retrieval context.
- **Starting Point**: Bottom RAG Transparency Bar below Chat Panel.
- **Trigger**: User clicks "Inspect RAG Retrieval" expand toggle.
- **Navigation Sequence**:
  1. User clicks "Inspect RAG Retrieval (^)" toggle.
  2. Bottom drawer smoothly expands upward (height: 280px).
  3. Transparency panel displays structured diagnostic data for the most recent query:
     - *Query Vector / Keyword Tokens*: Processed search terms.
     - *Retrieved Chunks Table*: Chunk ID, Section Title, Similarity Score (e.g., `0.94`), Match Type (`Semantic + Keyword`).
     - *Raw Snippet Preview*: Exact text chunk passed to system prompt.
     - *System Prompt Guardrails*: Collapsible view of strict grounding instructions.
  4. Technical buyer reviews metrics and verifies non-hallucinating pipeline setup.
- **Decision Points**:
  - *Is query data available?*: If no query executed yet, render empty state: *"Run a query to inspect live RAG retrieval telemetry."*
- **Branching Logic**:
  - *Panel Expanded*: Display live JSON/table telemetry + copy button.
  - *Panel Collapsed*: Show summary bar with top score badge (e.g., *"Top Match: Section 3.2 (94% confidence)"*).
- **Validation Steps**: Ensure sensitive API keys are masked or completely absent from telemetry outputs.
- **Success Outcome**: Technical buyer gains complete confidence in system auditability and transparency.
- **Cancellation Paths**: User clicks collapse toggle (v) to minimize drawer.
- **Recovery Flows**: Reset telemetry state on document switch.

---

### Journey 6: Consultation Booking & Service Conversion

- **User Objective**: Contact AvailLogic to build a custom enterprise RAG platform.
- **Starting Point**: Footer CTA Banner or Topbar Header link.
- **Trigger**: User clicks *"Book a Free Consultation ->"* button.
- **Navigation Sequence**:
  1. User reads conversion banner: *"Need a grounded AI assistant over your custom enterprise documents?"*.
  2. User clicks primary CTA button *"Book a Free Consultation ->"*.
  3. Browser opens AvailLogic Calendly booking calendar in a new tab (`https://availlogic.com/book`).
  4. Alternatively, user clicks secondary CTA *"Learn More ->"*, navigating to `https://availlogic.com/services/knowledge-ai`.
- **Validation Steps**: Target link opens with `rel="noopener noreferrer"` for security.
- **Success Outcome**: Lead generated for AvailLogic sales pipeline.

---

### Journey 7: Rate Limit Handling (429 Status)

- **User Objective**: Understand access limits and transition to sales inquiry upon reaching rate cap.
- **Starting Point**: Any query submission after exceeding 20 requests per hour per IP.
- **Trigger**: `/api/ask` edge endpoint returns HTTP `429 Too Many Requests`.
- **Navigation Sequence**:
  1. User submits 21st question within a 60-minute window.
  2. Backend Cloudflare KV rate limiter blocks request execution.
  3. System renders an amber warning banner inside the chat feed:
     *"You have reached the demo rate limit (20 questions/hour). To test with unlimited queries or deploy a dedicated instance for your company, book a consultation."*
  4. Chat input field is temporarily disabled with placeholder: *"Rate limit reached. Try again in 45 minutes."*
  5. Direct button link to *"Book Consultation"* renders inside the warning message.
- **Success Outcome**: Prevents API abuse while gracefully directing heavy users into the sales conversion funnel.

---

## 4. Navigation & Transition Specifications

| Source Element | Target Destination | Interaction | Mobile Behavior (<768px) |
| :--- | :--- | :--- | :--- |
| **Topbar Logo** | `https://availlogic.com` | New Tab Click | New Tab Click |
| **Topbar Info Icon** | Help & Info Modal | Click Modal Trigger | Fullscreen Overlay |
| **Quick Question Pill** | Chat Feed submission | Click / Tap | Click / Tap (Stays on Ask Tab) |
| **Inline Citation Badge** | Target Section in Document | Smooth Scroll + Highlight | **Auto-switches to Document Tab** + Scroll |
| **Document Selector** | Swaps active document dataset | Dropdown Selection | Dropdown Selection |
| **TOC Node** | Target Chapter Heading | In-pane Scroll | Scroll within Document Tab |
| **RAG Expand Toggle** | Bottom Drawer Panel | Accordion Slide Up | Bottom Sheet Slide Up |
| **Primary CTA Button** | `https://availlogic.com/book` | New Tab Click | New Tab Click |
