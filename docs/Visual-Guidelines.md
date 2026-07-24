# Visual Guidelines & Design System: Knowledge Base Q&A

This document establishes the visual design system, color tokens, typography rules, component styling guidelines, and accessibility standards for the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`).

---

## 1. Design Philosophy

### 1.1 Brand Personality & Tone
- **Scholarly & Authoritative**: Instills deep trust through clean document presentation and explicit source attribution.
- **Modern & Knowledge-Oriented**: Blends contemporary AI conversational patterns with traditional publishing legibility.
- **Minimal Cognitive Load**: High clarity, zero visual clutter, strict split-pane functional isolation.
- **Enterprise Grade Polish**: Clean borders, subtle shadows, crisp typography, and refined micro-interactions.

### 1.2 Core Design Principles
1. **Source Transparency First**: Citation badges and document highlight states are hero elements that command immediate visual clarity.
2. **Reading vs Interaction Contrast**: Sans-serif fonts represent modern software controls and conversation; serif fonts represent authoritative document source material.
3. **Light Mode Focus**: Strictly locked to a light palette to match enterprise documentation environments and legal publishing standards.

---

## 2. Colour System

### 2.1 Palette Specifications

```
+-----------------------------------------------------------------------------------+
| Primary Brand: Indigo-600 (#4F46E5) | Indigo-700 (#4338CA) | Indigo-50 (#EEF2FF) |
+-----------------------------------------------------------------------------------+
| Highlight Amber: Amber-100 (#FEF3C7) | Amber-500 (#F59E0B) | Amber-50 (#FFFBEB)  |
+-----------------------------------------------------------------------------------+
| Document Surface: Stone-50 (#FAFAF9) | Surface White (#FFFFFF)                    |
+-----------------------------------------------------------------------------------+
| Text Neutrals: Slate-900 (#0F172A) | Slate-700 (#334155) | Slate-500 (#64748B)   |
+-----------------------------------------------------------------------------------+
| Border Neutrals: Slate-300 (#CBD5E1) | Slate-200 (#E2E8F0)                       |
+-----------------------------------------------------------------------------------+
```

### 2.2 Functional Color Tokens

| Token Name | Hex Code | Usage Role | Contrast Ratio |
| :--- | :--- | :--- | :--- |
| `--color-bg-app` | `#FFFFFF` | Main background surface | 21:1 |
| `--color-bg-doc` | `#FAFAF9` | Document Viewer background (Stone-50) | 19.8:1 |
| `--color-bg-chat-user` | `#F1F5F9` | User chat message bubble (Slate-100) | 16.5:1 |
| `--color-bg-chat-ai` | `#FFFFFF` | AI chat message bubble (White + Slate border) | 21:1 |
| `--color-primary` | `#4F46E5` | Primary buttons, active tabs, citation text (Indigo-600) | 4.8:1 on White |
| `--color-primary-hover`| `#4338CA` | Hover state for primary actions (Indigo-700) | 6.1:1 on White |
| `--color-primary-light`| `#EEF2FF` | Citation pill background, intro banner (Indigo-50) | 18.2:1 |
| `--color-highlight` | `#FEF3C7` | Citation chunk block background highlight (Amber-100) | 17.5:1 against Slate-900 |
| `--color-token-highlight`| `#FEF08A` | Lexical exact token match highlight (Yellow-200) | 18.1:1 against Slate-900 |
| `--color-highlight-border`| `#F59E0B` | Left border for cited document section (Amber-500) | 3.2:1 |
| `--color-text-main` | `#0F172A` | Primary headings & document title (Slate-900) | 19.5:1 |
| `--color-text-body` | `#334155` | Body text & conversation text (Slate-700) | 11.8:1 |
| `--color-text-muted` | `#64748B` | Secondary captions, timestamps, scores (Slate-500) | 4.6:1 |
| `--color-border` | `#CBD5E1` | Card borders, split-pane dividers (Slate-300) | N/A |
| `--color-success` | `#16A34A` | High relevance confidence score (>0.85) | 4.5:1 |
| `--color-warning` | `#D97706` | Medium relevance score, rate limit alert | 4.6:1 |
| `--color-error` | `#DC2626` | API failure, validation error | 5.1:1 |

---

## 3. Typography

### 3.1 Type Families
- **UI & Control Typography**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`.
- **Document Content Typography**: `Merriweather`, `Georgia`, `Cambria`, `serif`.
- **Code & Telemetry Typography**: `JetBrains Mono`, `Fira Code`, `monospace`.

### 3.2 Type Scale & Hierarchy

| Role | Font Family | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Document H1** | Merriweather | 24px (1.5rem) | 700 (Bold) | 32px | -0.02em |
| **Section H2** | Merriweather | 18px (1.125rem) | 700 (Bold) | 26px | -0.01em |
| **Subsection H3**| Merriweather | 16px (1.0rem) | 600 (Semi-bold) | 24px | 0em |
| **Document Body** | Georgia / Serif | 15px (0.9375rem)| 400 (Regular) | 24px | 0em |
| **UI Heading** | Inter | 18px (1.125rem) | 600 (Semi-bold) | 24px | -0.01em |
| **UI Subtitle** | Inter | 14px (0.875rem) | 500 (Medium) | 20px | 0em |
| **Chat Body** | Inter | 14px (0.875rem) | 400 (Regular) | 20px | 0em |
| **Citation Pill** | Inter | 12px (0.75rem) | 600 (Semi-bold) | 16px | +0.02em |
| **Caption / Meta**| Inter | 12px (0.75rem) | 400 (Regular) | 16px | 0em |
| **Code Telemetry**| JetBrains Mono | 13px (0.8125rem)| 400 (Regular) | 18px | 0em |

---

## 4. Layout & Spacing Principles

### 4.1 8px Grid System
All spacing, padding, margins, and component heights adhere to an 8px baseline grid (with 4px micro-steps for tight badge padding).

- `xs`: 4px
- `sm`: 8px
- `md`: 16px
- `lg`: 24px
- `xl`: 32px
- `2xl`: 48px

### 4.2 Breakpoints & Workspace Layout
- **Desktop (>= 1024px)**: Dual pane layout.
  - Left Chat Panel: `width: 45%; max-width: 600px;`
  - Right Document Panel: `width: 55%; flex: 1;`
  - Divider: 1px solid `#CBD5E1`.
- **Tablet (768px - 1023px)**: Dual pane layout.
  - Left Chat Panel: `width: 50%;`
  - Right Document Panel: `width: 50%;`
- **Mobile (< 768px)**: Single column tabbed view.
  - Tab bar: Fixed at top of workspace (`height: 44px;`).
  - Active pane takes 100% viewport width.

---

## 5. Component Style Specifications

### 5.1 Buttons & Interactive Controls

#### Primary Button (`.btn-primary`)
- Background: `#4F46E5` (Indigo-600).
- Text: `#FFFFFF`, Inter Medium 14px.
- Padding: 10px 20px (`height: 40px`).
- Border Radius: 8px.
- Shadow: `0 1px 2px rgba(0, 0, 0, 0.05)`.
- Hover State: Background `#4338CA` (Indigo-700), translateY(-1px).
- Active State: Background `#3730A3` (Indigo-800), scale(0.98).
- Focus State: Outline 2px solid `#818CF8`, offset 2px.

#### Secondary Button (`.btn-secondary`)
- Background: `#FFFFFF`.
- Border: 1px solid `#CBD5E1`.
- Text: `#334155` (Slate-700), Inter Medium 14px.
- Hover State: Background `#F8FAFC`, border `#94A3B8`.

#### Quick Question Pill (`.pill-quick-question`)
- Background: `#EEF2FF` (Indigo-50).
- Border: 1px solid `#C7D2FE` (Indigo-200).
- Text: `#4338CA` (Indigo-700), Inter 13px Medium.
- Padding: 6px 14px (`height: 32px`).
- Border Radius: 16px (full pill).
- Hover State: Background `#E0E7FF`, border `#A5B4FC`.

### 5.2 Citation Badges (`.citation-badge`)
- Background: `#EEF2FF` (Indigo-50).
- Border: 1px solid `#C7D2FE` (Indigo-200).
- Text: `#4F46E5` (Indigo-600), Inter 12px Semi-bold.
- Padding: 2px 8px.
- Border Radius: 12px.
- Cursor: Pointer.
- Hover State: Background `#4F46E5`, text `#FFFFFF`, transition 150ms ease.

### 5.3 Document Paragraph Highlight (`.doc-highlight`)
- Background: `#FEF3C7` (Amber-100).
- Left Border: 4px solid `#F59E0B` (Amber-500).
- Padding: 8px 12px.
- Border Radius: 0px 6px 6px 0px.
- Animation: `pulseHighlight 0.6s ease-in-out, fadeHighlight 3.5s 0.5s ease-in-out forward`.

### 5.4 Input Fields (`.input-chat`)
- Background: `#FFFFFF`.
- Border: 1px solid `#CBD5E1`.
- Padding: 10px 14px.
- Border Radius: 8px.
- Text: Inter 14px Regular, `#0F172A`.
- Placeholder: `#94A3B8`.
- Focus State: Border `#4F46E5`, box-shadow `0 0 0 3px rgba(79, 70, 229, 0.15)`.

---

## 6. Accessibility & WCAG Compliance

### 6.1 Contrast Verification
- All body text (`#334155` on `#FFFFFF` / `#FAFAF9`) achieves a contrast ratio >= **11.8:1** (Exceeds WCAG AAA standard of 7:1).
- Primary Indigo button text (`#FFFFFF` on `#4F46E5`) achieves a contrast ratio of **4.8:1** (Exceeds WCAG AA standard of 4.5:1).
- Citation Pill text (`#4F46E5` on `#EEF2FF`) achieves a contrast ratio of **4.8:1**.

### 6.2 Keyboard Navigation
- All interactive controls (buttons, quick question pills, citation badges, dropdowns, modal close buttons) are focusable via `Tab` key.
- Visible focus indicator: `outline: 2px solid #4F46E5; outline-offset: 2px;`.
- Enter and Space keys trigger button actions; Escape key closes modals and expanded RAG drawer.

### 6.3 Screen Reader Accessibility (ARIA Standards)
- Active Document Selector: `aria-label="Select active corporate policy document"`.
- Inline Citation Badge: `aria-label="View source in document: Section X.Y" role="button"`.
- Typing Indicator: `aria-live="polite" aria-busy="true"`.
- RAG Transparency Panel: `aria-expanded="false|true" role="region" aria-label="RAG Retrieval Telemetry"`.
- Touch Target Sizes: All touch targets on mobile viewports measure a minimum of **44x44px** per WCAG 2.1 AAA guidelines.
