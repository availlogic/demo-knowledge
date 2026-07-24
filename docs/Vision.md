# Project Vision

## Overview

The Knowledge Base Q&A project is an interactive Retrieval-Augmented Generation (RAG) demonstration designed for HR and enterprise knowledge management leads. It showcases how AI can answer questions about company documentation with complete grounding and exact source citations, enabling instant cross-referencing between chat answers and the underlying source text.

## Target Users

- **HR Managers & Operations Leads**: Seeking to reduce repetitive employee inquiry overhead and streamline policy dissemination.
- **Compliance & Knowledge Officers**: Responsible for policy accuracy, auditability, and document governance.
- **Enterprise Employees & New Hires**: Needing fast, accurate answers to policy and benefit questions without manually searching lengthy documents.

## User Problems

- **Repetitive Inquiries**: HR teams spend significant time manually answering the same policy questions regarding leave, expenses, and working hours.
- **Outdated Information**: When policies update, stale answers persist across informal communication channels.
- **Imprecise Document Search**: Searching static PDF handbooks is slow, inefficient, and overwhelming for employees.
- **AI Hallucination Risk**: Standard AI models can generate inaccurate or unverified statements when answering corporate policy queries.

## Product Goals

- **Demonstrate Multi-Document Hybrid RAG**: Provide accurate answers derived across all enterprise documents simultaneously using hybrid search (lexical token matching + semantic vector matching), eliminating hallucinations.
- **Interactive Dual-Level Attribution**: Link every claim directly to exact document sections, with synchronous token-level (yellow) and chunk-level (amber) highlighting and auto-scrolling.
- **Dual-Pane Experience**: Present a side-by-side view of chat interactions and full document context on desktop, adapting to a responsive tabbed view on mobile.
- **Drive Enterprise Conversion**: Act as a compelling interactive demo that showcases AvailLogic's custom multi-document RAG and knowledge AI capabilities.

## Core Capabilities

- **Split-Pane Workspace**: Dual-panel layout featuring a conversational AI interface on one side and a multi-document viewer on the other.
- **Global Multi-Document Search**: All enterprise documents (Employee Handbook, IT Security Policy, Travel & Expense Guidelines, Remote Work Policy) indexed simultaneously without requiring single-document selection.
- **Hybrid RAG Search Engine**: Combination of lexical token matching (BM25 with character offsets) and semantic vector search (cosine embeddings), fused via Reciprocal Rank Fusion (RRF).
- **Quick Exploration**: Pre-configured question options allowing immediate, one-click demonstration of hybrid RAG capabilities.
- **Free-Form Repository Q&A**: Natural language question processing constrained strictly to the enterprise document repository.
- **Interactive Dual-Level Citations**: Clickable inline citation badges `[DocName - Section X.Y]` that load the referenced document, auto-scroll, and highlight exact matched tokens and chunk boundaries.
- **RAG Transparency**: Collapsible retrieval inspection panel displaying lexical ranks, vector scores, and RRF fusion results for technical visitors.
- **Graceful Out-of-Scope Handling**: Informative refusal messages when queries fall outside the scope of company documentation.
- **Multi-Turn Context Awareness**: Preservation of short-term conversation context for natural follow-up questions.
- **Seamless Responsiveness**: Automatic layout adaptation from split-pane on desktop to a state-driven tabbed UI on mobile.

## Success Metrics

- **Attribution Accuracy**: 100% of generated answers correctly cite valid document sections without off-document hallucinations.
- **User Engagement**: Frequency of interaction with quick questions, free-form queries, document selector, and citation badges.
- **Conversion Rate**: Click-through rates on consultation booking and service links.

## Out-of-Scope

- **User-Uploaded Documents**: The demo operates exclusively on curated, pre-loaded company document sets (Employee Handbook, IT Security Policy, Travel & Expense Guidelines).
- **User Authentication**: No user login, account registration, or personalized session persistence across devices.
- **Dynamic Content Editing**: In-browser editing or updating of document text by end users.
