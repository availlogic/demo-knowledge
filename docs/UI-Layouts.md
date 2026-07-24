# UI Layouts & Structural Wireframes: Knowledge Base Q&A

This document provides spatial wireframes, layout regions, component positioning grids, and responsive reflow specifications for the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`).

---

## 1. Desktop Dual-Pane Layout (>= 1024px)

### 1.1 Spatial Wireframe (ASCII Diagram)

```
+---------------------------------------------------------------------------------------------------+
| [LOGOLINK] AvailLogic   Knowledge Base Q&A                                            [?] Info    | Topbar Header
+---------------------------------------------------------------------------------------------------+
| Intro Banner: Ask questions about company policies. Every answer cites official source text.      | Banner Region
+-----------------------------------------------------------------+---------------------------------+
| LEFT PANE: Chat & Conversation (45% Width)                      | RIGHT PANE: Document (55%)      | Split Workspace
|                                                                 |                                 |
| +-- Quick Questions ------------------------------------------+ | Document: [Select Document v]   | Selector Dropdown
| | [ "How many days leave?" ]  [ "Expense meal limit?" ]       | | TechCorp Employee Handbook 2026 | Document Title
| +-------------------------------------------------------------+ |                                 |
|                                                                 | +-- Table of Contents --------+ | TOC Component
| +-- Conversation Feed ----------------------------------------+ | | 1. Introduction             | |
| |                                                             | | | 2. Working Hours            | |
| | User: How many days of annual leave do I get?               | | | 3. Leave Policies           | |
| |                                                             | | |   3.1 Public Holidays       | |
| | AI: Full-time employees receive 25 days of annual leave     | | |   3.2 Annual Leave          | |
| | per year according to [Section 3.2].                        | | +-----------------------------+ |
| |                        ^^^^^^^^^^^^ (Clickable Badge)       | |                                 |
| +-------------------------------------------------------------+ | +-- Document Reader (Serif) -+ | Document Reader
|                                                                 | | 3.2 Annual Leave            | |
| +-- Chat Input -----------------------------------------------+ | | All full-time employees...  | |
| | Type your question...                           [ Send -> ] | | | ==========================  | | Amber Highlight
| +-------------------------------------------------------------+ | | (Highlighted Paragraph)     | | Paragraph
|                                                                 | +-----------------------------+ |
+-----------------------------------------------------------------+---------------------------------+
| RAG Transparency Telemetry Bar (^ Click to Expand RAG Inspection Details)                        | Drawer Control
+---------------------------------------------------------------------------------------------------+
| Footer CTA: Need a grounded AI assistant for your business?   [ Book Free Consultation -> ]       | Footer Banner
+---------------------------------------------------------------------------------------------------+
```

### 1.2 Layout Grid Breakdown

| Region ID | Grid Slot / Width | CSS Flex / Grid Specification | Child Components |
| :--- | :--- | :--- | :--- |
| **R1: Topbar** | 100% Width | `display: flex; height: 56px; justify-content: space-between; align-items: center; padding: 0 24px;` | Logo, Product Title, Info Modal Button |
| **R2: Intro Banner** | 100% Width | `margin: 16px 24px 0 24px; padding: 16px; border-radius: 8px; background: #EEF2FF;` | Explanation text, dismiss control |
| **R3: Left Pane** | 45% Width (Max 600px) | `display: flex; flex-direction: column; height: calc(100vh - 180px); border-right: 1px solid #CBD5E1;` | Quick Questions, Chat Feed, Chat Input |
| **R4: Right Pane** | 55% Width (Flex 1) | `display: flex; flex-direction: column; height: calc(100vh - 180px); background: #FAFAF9;` | Doc Selector, TOC Drawer, Serif Content Viewer |
| **R5: RAG Drawer** | 100% Width | `position: relative; width: 100%; border-top: 1px solid #CBD5E1; transition: height 0.3s ease;` | Summary bar, Telemetry table, Snippet box |
| **R6: Footer CTA** | 100% Width | `display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #0F172A;` | Conversion headline, Calendly CTA button |

---

## 2. Tablet Responsive Layout (768px - 1023px)

### 2.1 Spatial Structure
- Dual-pane layout maintained with equal 50% / 50% split.
- Padding reduced from 24px to 16px.
- Quick Question pills wrap into a 2-row horizontal scroll flexbox.
- Document Viewer Table of Contents converts into a collapsible accordion panel above the document body.

```mermaid
graph TD
    subgraph Topbar [Topbar - Height: 52px]
        Logo[Logo] --- Title[Title] --- Info[Info Modal Icon]
    end

    subgraph SplitWorkspace [Split Workspace - 50% / 50%]
        subgraph LeftChat [Left Chat Panel]
            QQ[Quick Question Pills]
            Chat[Conversation Feed & Citation Badges]
            Input[Chat Input Bar]
        end
        subgraph RightDoc [Right Document Viewer]
            DocSelect[Multi-Doc Dropdown Selector]
            TOCAccordion[Collapsible TOC Accordion]
            SerifBody[Serif Document Reader Area]
        end
    end

    subgraph Footer [Footer CTA]
        CTAText[Headline] --- CTAButton[Book Consultation Button]
    end

    Topbar --> SplitWorkspace --> Footer
```

---

## 3. Mobile Tabbed Layout (< 768px)

### 3.1 Mobile Tab 1: "Ask" (Chat View)

```
+---------------------------------------------------+
| AvailLogic  Knowledge Base Q&A            [?]     | Topbar (52px)
+---------------------------------------------------+
| [  *Ask (Chat)*  ]  [   Document Viewer   ]       | Segmented Tab Bar (44px)
+---------------------------------------------------+
| Intro Banner: Grounded policy Q&A assistant       | Intro Banner
+---------------------------------------------------+
| Quick Questions:                                  |
| [ "Leave allowance?" ]  [ "Expense limits?" ]     | Quick Question Pills
+---------------------------------------------------+
| Chat Feed:                                        |
|                                                   |
| User: How many days of annual leave do I get?     | User Bubble
|                                                   |
| AI: According to [Section 3.2], full-time         | AI Bubble
| employees receive 25 days of annual leave...      |
|                  ^^^^^^^^^^^^                     | Citation Pill
|                  (Tapping this switches tab ->)   |
+---------------------------------------------------+
| Ask a question...                     [ Send -> ] | Fixed Bottom Input Bar
+---------------------------------------------------+
```

### 3.2 Mobile Tab 2: "Document" (Viewer View)

```
+---------------------------------------------------+
| AvailLogic  Knowledge Base Q&A            [?]     | Topbar (52px)
+---------------------------------------------------+
| [   Ask (Chat)   ]  [ *Document Viewer* ]         | Segmented Tab Bar (44px)
+---------------------------------------------------+
| Active Document: [ TechCorp Handbook 2026  v ]    | Doc Selector Dropdown
+---------------------------------------------------+
| [ <- Back to Chat ]   Active: Section 3.2         | Mobile Citation Navigation Pill
+---------------------------------------------------+
| Table of Contents  [ Expand TOC  v ]              | Collapsible TOC Accordion
+---------------------------------------------------+
| Document Reader Area (Serif Font):                |
|                                                   |
| 3.2 Annual Leave                                  | Heading
| +-----------------------------------------------+ |
| | Full-time employees receive 25 days of        | | Amber Highlight Box
| | annual leave per calendar year...             | | (Auto-scrolled into center view)
| +-----------------------------------------------+ |
|                                                   |
| 3.3 Sick Leave & Medical Policy...                | Next Paragraph
+---------------------------------------------------+
```

### 3.3 Mobile State Transition Logic

```mermaid
sequenceDiagram
    autonumber
    actor MobileUser as Mobile Visitor (<768px)
    participant ChatTab as "Ask" Tab (Chat)
    participant Controller as State Controller
    participant DocTab as "Document" Tab (Viewer)

    MobileUser->>ChatTab: Views AI message with citation [Section 3.2]
    MobileUser->>ChatTab: Taps citation badge [Section 3.2]
    ChatTab->>Controller: Trigger onClickCitation(sectionId="3.2")
    Controller->>Controller: Update state activeTab = 'document'
    Controller->>DocTab: Switch view to Document Tab
    DocTab->>DocTab: Mount document DOM element #section-3-2
    DocTab->>DocTab: Execute element.scrollIntoView({behavior: 'smooth', block: 'center'})
    DocTab->>DocTab: Apply CSS amber pulse class .citation-highlighted
    DocTab-->>MobileUser: Display centered highlighted paragraph + "Back to Chat" pill
```

---

## 4. RAG Transparency Panel Expanded Layout

### 4.1 Structural Layout (Expanded State)

```
+---------------------------------------------------------------------------------------------------+
| RAG Retrieval Telemetry  [ Status: 2 Chunks Retrieved | Top Score: 0.94 ]       [ v Collapse Panel ]| Header Bar
+---------------------------------------------------------------------------------------------------+
| RETRIEVED CHUNKS TABLE                          | RAW CHUNK SNIPPET PREVIEW (Section 3.2)         |
| +----------+---------------+-------+----------+ | "Full-time employees receive 25 days of annual  |
| | Chunk ID | Section Title | Score | Match    | | leave per calendar year. Part-time employees    |
| +----------+---------------+-------+----------+ | receive pro-rata leave calculated on working    |
| | CHK-0321 | 3.2 Annual    | 0.94  | Hybrid   | | hours. Request must be submitted via HR..."     |
| | CHK-0322 | 3.1 Holidays  | 0.72  | Keyword  | |                                                 |
| +----------+---------------+-------+----------+ | [ Copy Raw Chunk Text ]                         |
+-------------------------------------------------+-------------------------------------------------+
| SYSTEM PROMPT CONSTRAINTS:                                                                        |
| "Strict Grounding Rule: Answer ONLY based on provided chunks. If context is insufficient, state   |
| inability to answer. Include inline section citations [Section X.Y] for all derived facts."      |
+---------------------------------------------------------------------------------------------------+
```

---

## 5. Navigation Region Summary

| Layout Region | Navigation Elements Included | Position | Sticky / Fixed Rules |
| :--- | :--- | :--- | :--- |
| **Global Header** | Logo, Main Title, Info Modal Button | Top | Fixed (`top: 0; z-index: 40;`) |
| **Mobile Segmented Control** | "Ask" Tab Button, "Document" Tab Button | Below Header | Fixed (`top: 52px; z-index: 30;`) |
| **Chat Controls** | Quick Question Pills, Input Send Button | Chat Panel Bottom | Sticky inside left pane |
| **Document Controls** | Multi-Doc Selector Dropdown, TOC Accordion | Document Panel Top | Sticky inside right pane |
| **RAG Drawer** | Accordion Expand/Collapse Toggle | Workspace Bottom | Fixed above footer |
| **Footer Conversion** | "Book a Free Consultation", "Learn More" | Screen Bottom | Normal Document Flow |
