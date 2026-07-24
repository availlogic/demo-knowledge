# Screen Specifications: Knowledge Base Q&A

This document provides detailed UI element, state, layout, and interaction specifications for each screen in the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`).

---

## 1. Main Workspace Screen

### 1.1 Overview
- **Screen Name**: Main Workspace Screen
- **Purpose**: Primary interactive split-pane interface enabling visitors to query company documentation using grounded AI, cross-reference citations against original document text, and inspect RAG retrieval transparency.
- **User Goals**:
  - Receive instant, grounded policy answers.
  - Cross-verify AI claims against highlighted source paragraphs.
  - Switch seamlessly between employee handbooks, IT policies, and expense guidelines.
  - Inspect retrieval confidence scores.

### 1.2 Layout & Hierarchy

```
+-----------------------------------------------------------------------------------+
| Topbar Component (Fixed, 56px height)                                             |
+-----------------------------------------------------------------------------------+
| Intro Banner Component (Dismissible / Responsive)                                 |
+-------------------------------------------------------------+---------------------+
| [Mobile Only: Tab Bar ("Ask" vs "Document")]                |                     |
+-------------------------------------------------------------+---------------------+
| LEFT PANE: Chat Panel (45% Desktop)                         | RIGHT PANE: Doc...  |
| - Quick Question Pills                                      | - Multi-Doc Select  |
| - Conversation Stream & Citation Badges                     | - TOC Component     |
| - Chat Input Bar & Submit Control                           | - Serif Content...  |
+-------------------------------------------------------------+---------------------+
| RAG Transparency Panel (Collapsible Drawer, 48px - 280px)                         |
+-----------------------------------------------------------------------------------+
| Footer CTA Banner Component (Sticky Bottom)                                       |
+-----------------------------------------------------------------------------------+
```

- **Responsive Behavior**:
  - *Desktop (>=1024px)*: Dual-pane layout (45% Chat Panel width, 55% Document Viewer width).
  - *Tablet (768px-1023px)*: Dual-pane layout with compact padding (50% / 50% split).
  - *Mobile (<768px)*: Single column layout driven by segmented tab control ("Ask" tab vs "Document" tab). Clicking a citation on the "Ask" tab automatically switches active view to the "Document" tab.

---

### 1.3 Components Specification

#### Component A: Topbar Header
- **Purpose**: Brand identification, product title, external site navigation, and help trigger.
- **Behavior**: Fixed top positioning (`position: sticky; top: 0; z-index: 40;`).
- **Interactions**:
  - *Logo*: Clicking logo opens `https://availlogic.com` in a new tab.
  - *Info Button*: Clicking `(?)` opens the Help & Info Modal.
- **States**: Default, Hover, Focused.
- **Visibility Rules**: Always visible on all device viewports.
- **Permissions**: Public access.

#### Component B: Intro Banner
- **Purpose**: Quickly orient first-time visitors regarding demo capabilities and RAG grounding.
- **Behavior**: Positioned directly below Topbar. Light indigo subtle gradient background (`#EEF2FF`).
- **Interactions**: Dismiss button (`x`) allows users to close banner to maximize workspace vertical height.
- **States**: Expanded (Default), Collapsed/Dismissed.
- **Visibility Rules**: Visible on initial load; hidden if dismissed in session storage.

#### Component C: Quick Question Pills
- **Purpose**: Provide pre-configured zero-friction sample queries tailored to the active document context.
- **Behavior**: Horizontal scrolling container or flex-wrap pill buttons.
- **Interactions**: Hovering lifts pill slightly (translateY -1px). Clicking populates user query and submits instantly.
- **States**: Idle, Hover, Active/Clicked, Disabled (during pending API response).
- **Visibility Rules**: Displayed at top of Chat Panel when conversation history is short (<= 2 messages).

#### Component D: Chat Conversation Feed & Citation Badges
- **Purpose**: Render multi-turn conversational exchange between user and AI assistant.
- **Behavior**: Vertical auto-scroll container (`overflow-y: auto`). User messages align right (`#F1F5F9`), AI messages align left (`#FFFFFF` with border `#E2E8F0`).
- **Inline Citation Badges**:
  - Render as pill badges `[Section X.Y]` in Indigo color (`#4F46E5` background at 10% opacity, `#4F46E5` text, semi-bold).
  - Hovering badge shows tooltip: *"Click to view source text in document viewer"*.
  - Clicking badge triggers smooth scrolling to target element `#section-x-y` in Document Viewer and pulses amber highlight.
- **States**: Typing Indicator State, Stream State, Error State, Citation Highlight State.

#### Component E: Chat Input Bar
- **Purpose**: Allow visitors to type free-form policy questions.
- **Behavior**: Text input box with Send button (`->`) and char count indicator (max 500 chars).
- **Interactions**: Pressing Enter key or clicking Send submits query. Input clears automatically.
- **States**:
  - *Default*: Empty, Send button disabled (`opacity: 0.5; cursor: not-allowed`).
  - *Typing*: Input text present, Send button active (`#4F46E5`).
  - *Pending*: Input disabled, spinner displayed inside Send button.
  - *Rate Limited*: Input disabled with placeholder *"Rate limit reached (20 req/hr)"*.

#### Component F: Multi-Document Selector Dropdown
- **Purpose**: Enable users to switch retrieval and viewing scope across different document datasets.
- **Positioning**: Top header of Document Viewer pane.
- **Options**:
  1. *TechCorp Employee Handbook 2026* (Default)
  2. *IT Security & Data Handling Policy*
  3. *Travel & Expense Guidelines*
- **Interactions**: Selecting an option switches `activeDocumentId`, cross-fades Document Viewer content, and updates Quick Question pills.
- **States**: Closed, Expanded Dropdown, Switching/Loading.

#### Component G: Table of Contents (TOC) Drawer / Panel
- **Purpose**: Provide structured manual navigation across document chapters.
- **Behavior**: Collapsible sidebar or top accordion inside Document Viewer.
- **Interactions**: Clicking a section node (e.g., *"3.2 Annual Leave"*) scrolls Document Content Viewer directly to that heading.
- **States**: Collapsed, Expanded, Active Section Highlighted.

#### Component H: Document Content Viewer (Serif Reading Area)
- **Purpose**: Present official policy document text in a clean, legible reading format.
- **Behavior**: Scrollable container (`overflow-y: auto`). Uses serif typography (`font-family: Merriweather, Georgia, serif;`) to distinguish document text from UI controls.
- **Amber Citation Highlight Styling**:
  - Target section paragraph receives class `.citation-highlighted`.
  - CSS: `background-color: #FEF3C7; border-left: 4px solid #F59E0B; transition: background-color 0.5s ease-in-out;`.
  - Highlight persists for 4 seconds before gracefully fading back to standard background (`#FAFAF9`).

#### Component I: RAG Transparency Panel
- **Purpose**: Display technical retrieval telemetry, similarity scores, and chunk matches.
- **Behavior**: Collapsible bottom drawer (`position: relative; width: 100%;`).
- **Interactions**: Clicking header bar toggles height between 48px (Collapsed) and 280px (Expanded).
- **Telemetry Elements**:
  - Top Match Badge (e.g., *"Score: 0.94 - Section 3.2"*).
  - Retrieved Chunks Table (Chunk ID, Title, Score, Match Type).
  - Raw Text Snippet Viewer with copy code action.
- **States**: Collapsed, Expanded, Empty (No queries executed yet).

#### Component J: Rate Limit Alert Banner
- **Purpose**: Inform users when the 20 requests/hour/IP threshold is reached.
- **Behavior**: Renders inside Chat Panel as a high-visibility amber notice box (`#FFFBEB` background, `#D97706` border).
- **Content**: Explicit notice message + direct CTA button *"Book Consultation for Unlimited Access"*.

#### Component K: Footer CTA Banner
- **Purpose**: Drive sales lead conversion for AvailLogic AI consulting.
- **Behavior**: Positioned at bottom of screen. Dark slate accent background (`#0F172A`).
- **Content**: Headline: *"Build a Grounded AI Assistant for Your Company Documents"* + Primary Button *"Book a Free Consultation ->"* linking to Calendly.

---

### 1.4 Input Validation & Business Constraints

| Input Field | Required? | Min / Max Length | Format Constraints | Error Action |
| :--- | :--- | :--- | :--- | :--- |
| **Chat Input** | Yes | 3 to 500 chars | UTF-8 Plain Text; HTML tags stripped | Disable Send button; highlight border in red if submitted via Enter |
| **Document Selector** | Yes | Enum select | Must match valid document ID (`handbook`, `security`, `travel`) | Fallback to `handbook` if invalid ID passed |
| **Search Query (TOC)** | No | 0 to 100 chars | Plain Text | Filter TOC tree dynamically; show "No sections match" if empty |

---

### 1.5 Viewport & State Matrix

| State | Desktop (>=1024px) | Tablet (768-1023px) | Mobile (<768px) |
| :--- | :--- | :--- | :--- |
| **Initial Empty** | Dual pane; Welcome msg + Quick Questions; Handbook TOC shown | Dual pane compact; Quick Questions shown | "Ask" Tab active; Welcome msg shown; Tab bar visible at top |
| **Loading / Pending** | Left input locked with spinner; right pane idle | Left input locked with spinner; right pane idle | Input locked with spinner; stays on active tab |
| **Grounded Response** | AI msg rendered; right pane auto-scrolls + amber highlight | AI msg rendered; right pane auto-scrolls + amber highlight | AI msg rendered; **tapping citation switches to Document tab & scrolls** |
| **Out-of-Scope** | Refusal msg rendered; right pane remains stationary | Refusal msg rendered; right pane remains stationary | Refusal msg rendered; stays on Ask tab |
| **429 Rate Limited** | Input disabled; 429 banner rendered with CTA | Input disabled; 429 banner rendered with CTA | Input disabled; 429 banner rendered with CTA |

---

## 2. Help & Info Modal

### 2.1 Overview
- **Screen Name**: Help & Info Overlay Modal
- **Purpose**: Educate visitors about the underlying RAG technology, data security boundaries, and demo architecture.
- **User Goals**: Understand how the AI prevents hallucinations and learn how to implement a similar solution for their enterprise.

### 2.2 Modal Structure
- **Overlay Backdrop**: Semi-transparent dark overlay (`rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px);`).
- **Modal Container**: Center-aligned modal card (`max-width: 600px; background: #FFFFFF; border-radius: 12px; padding: 24px;`).
- **Header**: Title *"About Knowledge Base Q&A"* + Close Button (`X`).
- **Body Sections**:
  1. *What is RAG?*: Explanation of Retrieval-Augmented Generation.
  2. *Zero Hallucination Guarantee*: How strictly constrained system prompts prevent inaccurate claims.
  3. *Citation Grounding*: Explanation of clickable `[Section X.Y]` badges.
  4. *Multi-Document Support*: Information regarding handbook, security, and expense policy datasets.
  5. *Enterprise Security*: Details on Cloudflare edge isolation and data privacy.
- **Footer**: Close button + Primary CTA *"Schedule Technical Demo ->"*.

### 2.3 Interactions & Exit Actions
- Click `X` button -> Close modal.
- Click semi-transparent backdrop -> Close modal.
- Press Escape key -> Close modal.
- Click CTA button -> Open Calendly booking link in new tab and close modal.
