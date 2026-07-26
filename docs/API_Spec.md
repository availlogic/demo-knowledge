# API Specification: Knowledge Base Q&A

## 1. Overview

This document specifies the internal and external API contracts for the **Knowledge Base Q&A** platform. The backend is implemented as serverless Cloudflare Pages Functions under `/functions/api/`.

- **Base URL**: `https://knowledge.availlogic.com/api`
- **Content Type**: `application/json`
- **Authentication**: Public client endpoints protected by IP-based rate-limiting middleware. LLM provider credentials (`LLM_API_KEY`) are managed server-side.

---

## 2. Serverless Edge API Endpoints

### 2.1 Endpoint: `POST /api/ask`

Executes a Multi-Document Hybrid Retrieval-Augmented Generation (Hybrid RAG) query across the entire enterprise knowledge repository. Accepts the user's question, optional scope filters, and conversation history, then returns a grounded answer with precise multi-document citations and position offsets.

#### Request Body Schema (`AskRequestPayload`)
```json
{
  "question": "What is the expense limit for lunch and password requirements?",
  "selectedDocId": null,
  "conversationHistory": [
    {
      "role": "user",
      "content": "What are the working hours?"
    },
    {
      "role": "assistant",
      "content": "According to [Handbook - Section 2.1], standard working hours are 9:00 AM to 5:30 PM..."
    }
  ]
}
```

#### Request Fields Specification
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `question` | string | Yes | The user's query text (1 to 500 characters). |
| `selectedDocId` | string \| null | No | Optional document scope filter (`null` or `"all"` queries across all indexed documents). |
| `conversationHistory` | array | No | Prior conversation turns (up to 4 recent turns). |

---

#### Response Specifications

##### Success Response (`200 OK`)
Returns the grounded LLM answer, array of citation objects (with document ID, section ID, match type, chunk ID, and token offsets), and hybrid retrieval telemetry.

```json
{
  "answer": "According to **[Expense Policy - Section 5.3]**, the meal allowance limit for lunch is **£25**. Password requirements specified in **[IT Security Policy - Section 7.2]** mandate at least 14 characters with multi-factor authentication.",
  "citations": [
    {
      "documentId": "doc-expense",
      "documentTitle": "Expense & Travel Guidelines",
      "sectionId": "5.3",
      "matchType": "hybrid",
      "chunkId": "chunk-expense-05",
      "tokenOffsets": [{ "term": "£25", "start": 142, "end": 145 }]
    },
    {
      "documentId": "doc-it-policy",
      "documentTitle": "IT Security Policy",
      "sectionId": "7.2",
      "matchType": "vector",
      "chunkId": "chunk-it-11",
      "tokenOffsets": []
    }
  ],
  "retrievedChunks": [
    {
      "chunkId": "chunk-expense-05",
      "documentId": "doc-expense",
      "sectionId": "5.3",
      "relevanceNote": "Exact meal allowance threshold for business lunch.",
      "lexicalRank": 1,
      "vectorRank": 2,
      "rrfScore": 0.0328
    }
  ]
}
```

##### Success Response Fields Specification
| Field | Type | Description |
| :--- | :--- | :--- |
| `answer` | string | Generated answer string containing inline `[DocTitle - Section X.Y]` badges and key term bolding. |
| `citations` | array | Array of citation objects used by client for dual-level position highlighting. |
| `citations[].documentId` | string | Identifier of target document to switch/view. |
| `citations[].sectionId` | string | Target section ID for smooth scrolling. |
| `citations[].matchType` | string | Type of match: `"lexical"`, `"vector"`, or `"hybrid"`. |
| `citations[].chunkId` | string | Target chunk ID for amber block highlight. |
| `citations[].tokenOffsets` | array | Character/token position offsets (`start`, `end`) for yellow term highlighting. |
| `retrievedChunks` | array | Metadata array detailing chunk usage and RRF scores for the RAG Panel. |

---

### 2.2 Endpoint: `POST /api/vectorSearch`

Executes edge vector search against Cloudflare Vectorize / Qdrant Cloud index.

#### Request Body Schema
```json
{
  "question": "what is this document about?",
  "documentId": "handbook",
  "topK": 5
}
```

#### Response Body Schema (`200 OK`)
```json
{
  "vectorChunks": [
    {
      "chunkId": "chunk-handbook-1.1-1",
      "documentId": "handbook",
      "sectionId": "1.1",
      "sectionTitle": "Welcome & Overview",
      "text": "Welcome to TechCorp...",
      "score": 0.892
    }
  ]
}
```

---

##### Out-of-Scope Response (`200 OK`)
When the query cannot be answered using the provided chunks, the LLM produces a polite refusal:

```json
{
  "answer": "I couldn't find information about that in the company documentation. I can only answer questions based on official policy documents (Employee Handbook, IT Security Policy, and Travel & Expense Guidelines). Try asking about annual leave, expense limits, IT security procedures, or working hours.",
  "citedSections": [],
  "retrievedChunks": []
}
```

---

##### Error Responses

###### 400 Bad Request
Returned when request body payload fails validation.
```json
{
  "error": "Bad Request",
  "message": "Missing required field: 'question' or 'relevantChunks'."
}
```

###### 429 Too Many Requests
Returned when client IP exceeds `RATE_LIMIT_MAX` (20 requests per hour).
```json
{
  "error": "Too Many Requests",
  "message": "You've reached the demo limit (20 requests/hour). Visit availlogic.com to discuss building your own knowledge assistant.",
  "retryAfterSeconds": 3600
}
```
*Headers Included*: `Retry-After: 3600`

###### 500 Internal Server Error
Returned on server-side failures (e.g. missing API key, LLM gateway failure).
```json
{
  "error": "Internal Server Error",
  "message": "An error occurred while generating the answer. Please try again."
}
```

---

## 3. Middleware & Cloudflare Function Contracts

### 3.1 Rate Limit Middleware (`functions/api/_middleware.ts`)
- **Execution Target**: Intercepts all incoming requests matching `/api/*`.
- **IP Extraction**: Evaluates `request.headers.get("CF-Connecting-IP")` or falls back to `"127.0.0.1"` in development environments.
- **KV Key Format**: `rate:{ip}` (e.g., `rate:198.51.100.42`).
- **Storage Value**: JSON array of request timestamps (`[number, number, ...]`).
- **Logic**:
  1. Retrieve timestamp array from `context.env.RATE_LIMIT_KV`.
  2. Filter array in-memory for entries within the 1-hour window (`now - ts < 3600000 ms`).
  3. If array length >= `RATE_LIMIT_MAX` (default: `10`), compute dynamic `Retry-After` header seconds and return `HTTP 429` JSON response without modifying KV.
  4. If array length < `RATE_LIMIT_MAX`, push `now` to array, set `expirationTtl: 3600` on key write, update KV, and call `context.next()`.
  5. **Fail-Open**: If KV throws an error, log it and proceed via `context.next()`.

---

## 4. Frontend Utility Contracts

### 4.1 Chunk Retrieval Utility (`src/utils/chunkRetrieval.ts`)

```typescript
export interface RetrievalOptions {
  limit?: number;           // Max chunks to return (default: 5)
  minScoreThreshold?: number; // Minimum match score threshold (default: 0.1)
}

/**
 * Searches in-memory dataset chunks for keywords and n-grams matching user query.
 * @param query User's natural language question
 * @param documentId Id of the currently active document ("handbook" | "it-security" | "travel-expense")
 * @param options Additional retrieval parameter overrides
 * @returns Sorted array of relevant Chunk objects
 */
export function retrieveRelevantChunks(
  query: string,
  documentId: string,
  options?: RetrievalOptions
): Chunk[];
```

### 4.2 API Service Wrapper (`src/utils/api.ts`)

```typescript
/**
 * Sends RAG request payload to /api/ask endpoint.
 * @param payload Formatted AskRequestPayload object
 * @returns Promise resolving to AskResponsePayload
 * @throws RateLimitError on 429 status code
 * @throws ApiError on standard server/network failures
 */
export async function sendAskQuery(
  payload: AskRequestPayload
): Promise<AskResponsePayload>;
```

---

## 5. LLM Prompting & JSON Output Schema

The `/api/ask.ts` serverless function constructs a prompt using the system instructions below and forces structured JSON formatting:

```text
SYSTEM PROMPT:
You are the AvailLogic Enterprise Knowledge Assistant. Your sole function is to answer questions using EXCLUSIVELY the provided document chunks below.

STRICT RULES:
1. ONLY answer based on the provided document chunks. Never assume or use external knowledge.
2. ALWAYS include inline citation badges formatted as [Section X.Y] corresponding to the section ID where the fact was derived.
3. If the provided chunks do not contain the answer, respond with an empty citedSections array and an answer explaining that the information was not found in official company documents.
4. Keep answers clear, direct, and concise (2-4 sentences).
5. Highlight numbers, figures, and thresholds in bold (**text**).
6. Format your output strictly as a single, valid JSON object matching this schema:
{
  "answer": "string",
  "citedSections": ["string"],
  "retrievedChunks": [
    {
      "chunkId": "string",
      "sectionId": "string",
      "relevanceNote": "string"
    }
  ]
}
```
