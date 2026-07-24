# Functional Test Cases: Knowledge Base Q&A

This document specifies the functional test cases for the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`). All test cases cover UI states, user interactions, document cross-referencing, and visual feedback mechanisms derived from `docs/PRD.md`, `docs/Screen-Specs.md`, `docs/UI-Layouts.md`, and `docs/Visual-Guidelines.md`.

---

## 1. Topbar Header Component (`FTC-TOP`)

### FTC-TOP-01: Render Brand Logo & Product Title
- **Feature Name**: Topbar Component
- **Test Case ID**: `FTC-TOP-01`
- **Preconditions**: Application loaded in browser.
- **Steps**:
  1. Inspect the top bar container at the top of the screen.
  2. Observe the left brand logo, product title text, and right info button.
- **Expected Result**:
  - Logo displays "AvailLogic".
  - Main title displays "Knowledge Base Q&A".
  - Position is fixed/sticky at height ~56px (`#FFFFFF` background, subtle bottom border `#CBD5E1`).
- **Priority**: High

### FTC-TOP-02: Brand Logo External Navigation Link
- **Feature Name**: Topbar Component
- **Test Case ID**: `FTC-TOP-02`
- **Preconditions**: Application loaded on any screen size.
- **Steps**:
  1. Click or tap the AvailLogic brand logo in the topbar header.
- **Expected Result**:
  - Opens `https://availlogic.com` in a new browser tab with `rel="noopener noreferrer"`.
- **Priority**: Medium

---

## 2. Intro Banner Component (`FTC-BAN`)

### FTC-BAN-01: Display Introductory Value Proposition
- **Feature Name**: Intro Banner Component
- **Test Case ID**: `FTC-BAN-01`
- **Preconditions**: Initial page load in clean browser session.
- **Steps**:
  1. Observe the banner rendered directly below the topbar header.
- **Expected Result**:
  - Banner background is Indigo-50 (`#EEF2FF`).
  - Text explains grounded Q&A over company policy documentation with exact citations.
- **Priority**: Low

### FTC-BAN-02: Dismiss Intro Banner Action
- **Feature Name**: Intro Banner Component
- **Test Case ID**: `FTC-BAN-02`
- **Preconditions**: Intro banner is visible on screen.
- **Steps**:
  1. Click the close button (`x`) on the right side of the intro banner.
- **Expected Result**:
  - Intro banner smoothly collapses/dismisses.
  - Chat panel and document viewer expand vertically to utilize freed workspace height.
- **Priority**: Low

---

## 3. Multi-Document Search Scope & Tag Filtering (`FTC-SEL`)

### FTC-SEL-01: Default Global Document Scope
- **Feature Name**: Multi-Document Scope Component
- **Test Case ID**: `FTC-SEL-01`
- **Preconditions**: Application initial launch.
- **Steps**:
  1. Locate the document scope bar above the Document Viewer / Chat workspace.
  2. Inspect the currently active scope tag.
- **Expected Result**:
  - Default selection is *"All Documents"* (`selectedDocId = null`).
  - Search queries execute across all indexed enterprise documents (Handbook, IT Security, Travel & Expense, Remote Work).
  - Document Viewer renders a document switcher tab bar allowing manual browsing across all indexed documents.
- **Priority**: Critical

### FTC-SEL-02: Filter Active Document Search Scope
- **Feature Name**: Multi-Document Scope Component
- **Test Case ID**: `FTC-SEL-02`
- **Preconditions**: Application loaded with default global scope selected.
- **Steps**:
  1. Click the *"IT Security Policy"* scope tag button.
  2. Submit a free-form question.
- **Expected Result**:
  - Active scope filter updates to `"doc-it-policy"`.
  - Retrieval engine restricts search context exclusively to the IT Security Policy document.
  - Clicking *"All Documents"* restores global repository search scope.
- **Priority**: Critical

---

## 4. Quick Question Pills (`FTC-QUICK`)

### FTC-QUICK-01: Render Quick Question Buttons Per Document Scope
- **Feature Name**: Quick Questions Component
- **Test Case ID**: `FTC-QUICK-01`
- **Preconditions**: Active document set to *"TechCorp Employee Handbook 2026"*.
- **Steps**:
  1. Inspect the top region of the Chat Panel.
- **Expected Result**:
  - Displays quick question pill buttons styled in Indigo-50 (`#EEF2FF`) with Indigo-700 (`#4338CA`) text.
  - Prompts match handbook topics (e.g. *"How many days of annual leave do I get?"*, *"What is the expense limit for business lunches?"*).
- **Priority**: High

### FTC-QUICK-02: Submit Quick Question Action
- **Feature Name**: Quick Questions Component
- **Test Case ID**: `FTC-QUICK-02`
- **Preconditions**: Quick question pills visible in Chat Panel.
- **Steps**:
  1. Click the quick question pill *"How many days of annual leave do I get?"*.
- **Expected Result**:
  - Question text is appended to conversation feed as a user bubble (right-aligned, `#F1F5F9` background).
  - Chat input field and quick question pills enter disabled pending state.
  - Typing indicator appears (*"Searching documents..."*).
  - Grounded answer appears with inline citation `[Section 3.2]`.
- **Priority**: Critical

---

## 5. Chat Panel & Input Bar (`FTC-CHAT`)

### FTC-CHAT-01: Input Validation & Submit Button State
- **Feature Name**: Chat Input Component
- **Test Case ID**: `FTC-CHAT-01`
- **Preconditions**: Chat panel is active with no query pending.
- **Steps**:
  1. Inspect input bar with 0 characters typed.
  2. Type whitespace-only characters ("   ").
  3. Type non-whitespace text ("What is the pension scheme?").
- **Expected Result**:
  - With 0 chars or whitespace: Send button is disabled (`opacity: 0.5; cursor: not-allowed`).
  - With valid text (>2 chars): Send button activates in Indigo-600 (`#4F46E5`).
- **Priority**: High

### FTC-CHAT-02: Submit Free-Form Question via Enter Key
- **Feature Name**: Chat Input Component
- **Test Case ID**: `FTC-CHAT-02`
- **Preconditions**: User typed valid query into input box.
- **Steps**:
  1. Type query *"What is the home office equipment allowance?"*.
  2. Press `Enter` key on keyboard.
- **Expected Result**:
  - Input field clears instantly.
  - Message appends to conversation feed.
  - Pending spinner appears inside Send button.
  - AI message returns grounded answer with citation `[Section 6.2]`.
- **Priority**: Critical

---

## 6. Citation Badges & Document Highlighting (`FTC-CIT`)

### FTC-CIT-01: Inline Citation Badge Rendering
- **Feature Name**: Citation Badges & Document Highlighting
- **Test Case ID**: `FTC-CIT-01`
- **Preconditions**: AI response generated with cited section `[Section 3.2]`.
- **Steps**:
  1. Inspect the generated AI chat message bubble.
- **Expected Result**:
  - Citation badge renders inline as `[Section 3.2]`.
  - Badge style: Indigo-50 (`#EEF2FF`) background, Indigo-600 (`#4F46E5`) text, semi-bold 12px.
  - Hovering displays tooltip: *"Click to view source text in document viewer"*.
- **Priority**: Critical

### FTC-CIT-02: Citation Click Auto-Scroll & Amber Highlight (Desktop)
- **Feature Name**: Citation Badges & Document Highlighting
- **Test Case ID**: `FTC-CIT-02`
- **Preconditions**: Desktop viewport (>=1024px); AI message rendered with `[Section 3.2]`.
- **Steps**:
  1. Click citation badge `[Section 3.2]` in the Chat Panel.
- **Expected Result**:
  - Document Viewer pane in the right column executes smooth scroll (`scrollIntoView({ behavior: 'smooth', block: 'center' })`).
  - Target section paragraph `#section-3-2` receives amber background highlight (`#FEF3C7`) with left border (`#F59E0B`).
  - Highlight animation pulses and stays visible for 4 seconds before gracefully fading back to Stone-50 (`#FAFAF9`).
- **Priority**: Critical

---

## 7. Mobile Responsive Tabbed Layout (`FTC-MOB`)

### FTC-MOB-01: Segmented Tab Bar Display on Mobile
- **Feature Name**: Mobile Tabbed Layout
- **Test Case ID**: `FTC-MOB-01`
- **Preconditions**: Viewport width set to mobile (<768px).
- **Steps**:
  1. Observe the top workspace layout below the header.
- **Expected Result**:
  - Renders segmented tab bar with two tabs: *"Ask"* (Chat) and *"Document"* (Viewer).
  - Height is 44px; active tab highlighted with primary indigo underline.
  - Default active tab is *"Ask"*.
- **Priority**: Critical

### FTC-MOB-02: Auto-Switch Tab on Citation Click (Mobile)
- **Feature Name**: Mobile Tabbed Layout
- **Test Case ID**: `FTC-MOB-02`
- **Preconditions**: Viewport width <768px; active tab is *"Ask"*; AI message contains `[Section 3.2]`.
- **Steps**:
  1. Tap inline citation badge `[Section 3.2]` inside the chat bubble.
- **Expected Result**:
  - Active tab automatically toggles from *"Ask"* to *"Document"*.
  - Mobile Document Viewer panel mounts and smoothly scrolls to Section 3.2.
  - Section 3.2 paragraph highlights in amber (`#FEF3C7`).
  - Floating pill *"Back to Chat"* appears at top of Document tab.
- **Priority**: Critical

---

## 8. RAG Transparency Panel (`FTC-RAG`)

### FTC-RAG-01: Toggle RAG Telemetry Drawer Height
- **Feature Name**: RAG Transparency Panel
- **Test Case ID**: `FTC-RAG-01`
- **Preconditions**: At least 1 query executed in session.
- **Steps**:
  1. Locate the RAG Telemetry summary bar at the bottom of the workspace.
  2. Click the expand toggle button `Inspect RAG Retrieval (^)`.
  3. Click the collapse toggle button `(v)`.
- **Expected Result**:
  - On expand: Drawer height smoothly transitions from 48px to 280px.
  - Shows top match score badge (e.g. *"Score: 0.94 - Section 3.2"*), retrieved chunks table, and raw text snippet.
  - On collapse: Height returns to 48px summary bar.
- **Priority**: Medium

---

## 9. Rate Limit & Error Banner State (`FTC-ERR`)

### FTC-ERR-01: Render 429 Rate Limit Banner & Lock Input
- **Feature Name**: Rate Limit & Error Handling Component
- **Test Case ID**: `FTC-ERR-01`
- **Preconditions**: API returns `HTTP 429 Too Many Requests`.
- **Steps**:
  1. Trigger 429 API response condition.
- **Expected Result**:
  - Appends amber warning banner inside chat feed: *"You've reached the demo limit (20 requests/hour). Visit availlogic.com to discuss building your own knowledge assistant."*
  - Chat input bar disables with placeholder *"Rate limit reached"*.
  - Direct CTA button *"Book Consultation"* renders inside warning banner.
- **Priority**: Critical

---

## 10. Footer CTA Conversion Banner (`FTC-CTA`)

### FTC-CTA-01: Render Conversion Banner & Navigation
- **Feature Name**: Bottom CTA Component
- **Test Case ID**: `FTC-CTA-01`
- **Preconditions**: Workspace rendered on any screen size.
- **Steps**:
  1. Scroll to the bottom CTA section.
  2. Click primary button *"Book a Free Consultation ->"*.
- **Expected Result**:
  - Banner background is dark slate (`#0F172A`).
  - Headline reads: *"Build a Grounded AI Assistant for Your Company Documents"*.
  - Primary button opens Calendly booking link in a new tab (`https://availlogic.com/book`).
- **Priority**: High
