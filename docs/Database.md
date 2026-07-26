# Data Architecture & Models: Knowledge Base Q&A

## 1. Overview

The **Knowledge Base Q&A** platform utilizes a hybrid data architecture combining **in-memory client-side datasets** for high-performance static RAG document operations with **Cloudflare Key-Value (KV) edge storage** for serverless client rate limiting.

- **Client Datasets**: Pre-chunked TypeScript data structures (`handbook.ts`, `itSecurityPolicy.ts`, `travelPolicy.ts`, `chunks.ts`) loaded in browser memory.
- **Serverless KV Store**: Cloudflare KV namespace `RATE_LIMIT_KV` maintaining request counters per client IP.

---

## 2. Client-Side In-Memory Data Models

All data models are strictly defined in `src/types/index.ts`.

### 2.1 Entity Relationship Diagram

```mermaid
erDiagram
    DOCUMENT ||--|{ SECTION : contains
    DOCUMENT ||--|{ HYBRID_CHUNK : contains
    SECTION ||--o{ HYBRID_CHUNK : references
    CHAT_MESSAGE }|--o{ CITATION : contains
    CITATION }|--|| DOCUMENT : references
    CITATION }|--|| SECTION : references
    RAG_STATE }|--|{ HYBRID_CHUNK : inspects

    DOCUMENT {
        string id PK
        string title
        string description
        string category
    }

    SECTION {
        string id PK
        string documentId FK
        string parentId FK
        string title
        string content
    }

    HYBRID_CHUNK {
        string chunkId PK
        string documentId FK
        string sectionId FK
        string sectionTitle
        string text
        object_array tokenOffsets
        float_array vectorEmbedding
    }

    CITATION {
        string documentId FK
        string sectionId FK
        string matchType
        string chunkId FK
        object_array tokenOffsets
    }

    CHAT_MESSAGE {
        string id PK
        string role
        string content
        array citations
        number timestamp
    }

    RAG_STATE {
        string query
        array retrievedChunks
        boolean isOpen
    }
```

---

### 2.2 Interface Definitions

#### `Document`
Represents an authoritative policy document set.
```typescript
export interface Document {
  id: string;              // Unique document key ("handbook" | "it-security" | "travel-expense")
  title: string;           // Display title (e.g. "TechCorp Employee Handbook 2026")
  shortTitle: string;      // Abbreviated label for mobile UI/dropdowns
  description: string;     // Overview summary of document contents
  version: string;         // Document revision (e.g. "2026.1")
  sections: Section[];     // Array of nested document sections
}
```

#### `Section`
Represents a specific chapter or sub-section within a document.
```typescript
export interface Section {
  id: string;              // Section citation ID (e.g. "3.2", "3.2.1")
  parentId?: string;       // ID of parent chapter (e.g. "3" for section "3.2")
  title: string;           // Heading title (e.g. "Annual Leave")
  content: string;         // Complete section body text
}
```

#### `Chunk`
Represents a discrete text block optimized for keyword retrieval and RAG context injection.
```typescript
export interface Chunk {
  chunkId: string;         // Unique chunk ID (e.g. "chunk-handbook-3.2-1")
  documentId: string;      // Parent document key
  sectionId: string;       // Foreign key to Section.id
  sectionTitle: string;    // Human-readable title for prompt context
  text: string;            // Text block snippet (150-350 words)
  keywords: string[];      // Pre-indexed search terms for match scoring
}
```

#### `QuickQuestion`
Pre-configured question prompts presented to users.
```typescript
export interface QuickQuestion {
  id: string;              // Unique identifier
  documentId: string;      // Document scope key
  text: string;            // Question text
}
```

#### `ChatMessage`
Represents a single chat message turn in the conversation panel.
```typescript
export interface ChatMessage {
  id: string;              // Unique message UUID
  role: 'user' | 'assistant'; // Sender role
  content: string;         // Text content (contains [Section X.Y] badges for assistant)
  citedSections?: string[];// Section IDs cited in this message
  timestamp: number;       // Unix epoch timestamp in ms
}
```

#### `RAGInspectionState`
Represents the current state displayed in the collapsible RAG Transparency Panel.
```typescript
export interface RetrievedChunkInfo {
  chunkId: string;
  sectionId: string;
  relevanceScore?: number;
  relevanceNote?: string;
  textSnippet?: string;
}

export interface RAGInspectionState {
  query: string;
  retrievedChunks: RetrievedChunkInfo[];
  citedSections: string[];
}
```

---

## 3. Curated Document Datasets (Phase 1 Scope)

The system maintains three distinct curated document datasets in `src/data/`:

### 3.1 TechCorp Employee Handbook 2026 (`handbook.ts`)
- **Document ID**: `handbook`
- **Scope**: Core HR policies, leave entitlements, benefits, and workplace standards.
- **Sections Catalog**:
  - `1.1` Welcome & Overview
  - `1.2` Company Values
  - `2.1` Standard Working Hours
  - `2.2` Flexible Hours & Time Tracking
  - `3.1` Annual Leave (25 days paid, carry-over rules)
  - `3.2` Sick Leave (self-certification, medical notes)
  - `3.3` Parental Leave (maternity, paternity, adoption)
  - `4.1` Salary & Pay Schedule
  - `4.2` Pension Scheme & Health Insurance
  - `4.3` Professional Development Budget (GBP 1,500/year)
  - `5.1` Code of Conduct & Anti-Harassment

### 3.2 IT Security & Data Handling Policy (`itSecurityPolicy.ts`)
- **Document ID**: `it-security`
- **Scope**: Information security, password policies, device usage, and incident reporting.
- **Sections Catalog**:
  - `1.1` Security Scope & Objectives
  - `2.1` Password & MFA Requirements (minimum 14 chars, 90-day rotation)
  - `2.2` Acceptable Device Use & Encryption
  - `3.1` Data Classification (Public, Internal, Confidential, Restricted)
  - `3.2` Remote Access & VPN Guidelines
  - `4.1` Incident Reporting SLA (Mandatory notification within 2 hours)

### 3.3 Travel & Expense Guidelines (`travelPolicy.ts`)
- **Document ID**: `travel-expense`
- **Scope**: Expense limits, business travel approval, meal allowances, and reimbursement procedures.
- **Sections Catalog**:
  - `1.1` General Expense Policy
  - `2.1` Air & Rail Travel Booking (Economy class requirement)
  - `2.2` Hotel Rate Caps (GBP 150/night domestic, GBP 220/night international)
  - `3.1` Meal & Subsistence Allowances (GBP 25 lunch, GBP 75 dinner)
  - `4.1` Expense Submission Deadlines (Within 30 days of receipt)

---

## 4. Cloudflare Key-Value (KV) Storage Schema

Cloudflare KV namespace `RATE_LIMIT_KV` manages client IP rate limit logs server-side using a **Sliding Window Log** algorithm.

### 4.1 Key Format & Structure
```text
rate:{client_ip}
```
- **Example Key**: `rate:203.0.113.195`
- **`expirationTtl` (Time To Live)**: 3,600 seconds (1 hour auto-eviction for inactive IP keys).

### 4.2 Value Schema
Values are serialized JSON arrays of millisecond timestamps corresponding to requests executed within the sliding window:
```json
[
  1784880552000,
  1784880590000
]
```

### 4.3 Cleanup & Operational Policies
- **In-Memory Timestamp Filtering**: Every incoming request filters out timestamps older than 1 hour (`now - ts < 3600000 ms`). This is the **sole** mechanism that trims expired timestamps from active arrays.
- **TTL vs. Array Filtering**: `expirationTtl: 3600` only controls key deletion if no requests occur for 1 hour. Active arrays are bound by the in-memory `filter()` logic and `RATE_LIMIT_MAX`.
- **Fail-Open Policy**: If KV operations fail or throw errors, the middleware logs the error and permits the request to proceed to guarantee API availability.
- **Known Trade-offs**:
  1. *Eventual Consistency*: Multi-region Cloudflare KV propagation delays may permit slight burst overages across different edge PoPs.
  2. *Non-atomic Read-Modify-Write*: High-concurrency requests from the same IP may race during array reads and writes.

---

## 5. VectorDB Indexing & Storage Specification

Cloudflare Vectorize (or alternative Qdrant Cloud) stores dense vector embeddings of all document chunks to power the semantic search branch of the Hybrid RAG pipeline.

### 5.1 Vector Index Configuration
- **Index Name**: `demo-knowledge-vectors`
- **Embedding Model**: `@cf/baai/bge-small-en-v1.5` (Workers AI) / `text-embedding-3-small` (OpenAI)
- **Dimensions**: `384` (bge-small-en) / `768`
- **Distance Metric**: `Cosine`
- **Bindings**: `env.VECTORIZE_INDEX` (Cloudflare Pages Function binding)

### 5.2 Vector Payload & Metadata Schema
```json
{
  "id": "chunk-handbook-3.2-1",
  "values": [0.0124, -0.0432, 0.0891, "...(384 dimensions)"],
  "metadata": {
    "documentId": "handbook",
    "sectionId": "3.2",
    "sectionTitle": "Annual Leave",
    "text": "All full-time employees receive 25 days of paid annual leave..."
  }
}
```

---

## 6. Referential Integrity & Validation Rules

To prevent broken citations and UI errors, data files must adhere to the following rules:

1. **Section ID Match Rule**: Every `Chunk.sectionId` MUST correspond to a valid `Section.id` in the matching document dataset.
2. **Document Key Consistency**: Every `Chunk.documentId` MUST match a registered document ID in `documents.ts`.
3. **Chunk Word Limit**: Individual chunk text snippets MUST NOT exceed 500 words to fit comfortably within LLM context windows.
4. **Unique ID Rule**: All `Section.id`, `Chunk.chunkId`, and `QuickQuestion.id` values MUST be unique within their respective parent datasets.
