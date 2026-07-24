# API Specification: Knowledge Base Q&A

## 1. Overview

This document specifies the internal and external API contracts for the **Knowledge Base Q&A** platform. The backend is implemented as serverless Cloudflare Pages Functions under `/functions/api/`.

- **Base URL**: `https://knowledge.availlogic.com/api`
- **Content Type**: `application/json`
- **Authentication**: Public client endpoints protected by IP-based rate-limiting middleware. LLM provider credentials (`LLM_API_KEY`) are managed server-side.

---

## 2. Serverless Edge API Endpoints

### 2.1 Endpoint: `POST /api/ask`

Executes a Retrieval-Augmented Generation (RAG) query. Accepts the user's question, active document scope, retrieved document context chunks, and conversation history, then returns a grounded answer with section citations.

#### Request Headers
| Header Name | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `Content-Type` | string | Yes | Must be `application/json` |
| `CF-Connecting-IP` | string | Auto | Provided by Cloudflare Pages edge runtime for client IP identification |

#### Request Body Schema (`AskRequestPayload`)
```json
{
  "question": "How many days of annual leave do I get?",
  "documentId": "handbook",
  "relevantChunks": [
    {
      "chunkId": "chunk-handbook-3.2-1",
      "documentId": "handbook",
      "sectionId": "3.2",
      "sectionTitle": "Annual Leave",
      "text": "All full-time employees receive 25 days of paid annual leave per calendar year in addition to public holidays...",
      "keywords": ["annual leave", "holidays", "25 days", "vacation"]
    }
  ],
  "conversationHistory": [
    {
      "role": "user",
      "content": "What are the standard working hours?"
    },
    {
      "role": "assistant",
      "content": "According to [Section 2.1], standard working hours are 9:00 AM to 5:30 PM..."
    }
  ]
}
```

#### Request Fields Specification
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `question` | string | Yes | The user's query text (1 to 500 characters). |
| `documentId` | string | Yes | Identifier of active document (`handbook`, `it-security`, or `travel-expense`). |
| `relevantChunks` | array | Yes | Array of retrieved chunk objects (top 3-5 chunks). |
| `relevantChunks[].chunkId` | string | Yes | Unique chunk identifier. |
| `relevantChunks[].documentId` | string | Yes | Parent document identifier. |
| `relevantChunks[].sectionId` | string | Yes | Referenced section identifier (e.g. `3.2`). |
| `relevantChunks[].sectionTitle`| string | Yes | Human-readable title of the section. |
| `relevantChunks[].text` | string | Yes | Text content of the document chunk. |
| `relevantChunks[].keywords` | array | No | Keywords associated with the chunk. |
| `conversationHistory` | array | No | Prior conversation turns (up to 4 recent turns). |
| `conversationHistory[].role` | string | Yes | Either `"user"` or `"assistant"`. |
| `conversationHistory[].content`| string | Yes | Message text content. |

---

#### Response Specifications

##### Success Response (`200 OK`)
Returns the grounded LLM answer, array of cited section IDs, and details of retrieved chunks.

```json
{
  "answer": "According to **[Section 3.2]**, all full-time employees receive **25 days** of paid annual leave per calendar year in addition to public bank holidays. Part-time staff receive a pro-rated allowance based on contracted hours.",
  "citedSections": ["3.2"],
  "retrievedChunks": [
    {
      "chunkId": "chunk-handbook-3.2-1",
      "sectionId": "3.2",
      "relevanceNote": "Contains full-time annual leave entitlement figure of 25 days.",
      "source": "hybrid",
      "rrfScore": 0.0328
    }
  ]
}
```

##### Success Response Fields Specification
| Field | Type | Description |
| :--- | :--- | :--- |
| `answer` | string | Generated answer string containing inline `[Section X.Y]` badges and key term bolding. |
| `citedSections` | string[] | Array of section IDs cited in the answer (used by client for highlighting). |
| `retrievedChunks` | array | Metadata array detailing chunk usage and relevance notes for the RAG Panel. |
| `retrievedChunks[].chunkId` | string | Unique chunk identifier. |
| `retrievedChunks[].sectionId` | string | Referenced section identifier. |
| `retrievedChunks[].relevanceNote`| string | Brief note explaining why this chunk was relevant to the query. |
| `retrievedChunks[].source` | string | Retrieval branch source (`"keyword"`, `"vector"`, or `"hybrid"`). |
| `retrievedChunks[].rrfScore` | number | Reciprocal Rank Fusion normalized score. |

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
- **KV Key Format**: `rate:{ip}:{yyyy-mm-dd-hh}` (e.g., `rate:198.51.100.42:2026-07-24-08`).
- **Logic**:
  1. Retrieve current count from `context.env.RATE_LIMIT_KV`.
  2. If count >= `RATE_LIMIT_MAX` (default: `20`), return `HTTP 429` JSON response.
  3. If count < 20, increment count, set TTL to `3600` seconds, update KV, and call `context.next()`.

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
