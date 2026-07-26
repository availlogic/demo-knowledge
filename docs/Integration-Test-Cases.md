# Integration Test Cases: Knowledge Base Q&A

This document specifies the integration test cases for system boundaries, serverless edge functions, rate-limiting middleware, client retrieval utilities, and LLM provider contracts in the **Knowledge Base Q&A** platform (`knowledge.availlogic.com`).

Derived from `docs/Architecture.md`, `docs/API_Spec.md`, `docs/Database.md`, and `docs/PRD.md`.

---

## 1. Edge API Endpoint Contracts (`ITC-API`)

### ITC-API-01: Valid Grounded Q&A Request (`POST /api/ask` - 200 OK)
- **Interface**: Client API Wrapper (`src/utils/api.ts`) ↔ Serverless Function (`functions/api/ask.ts`).
- **Test Case ID**: `ITC-API-01`
- **Request Payload**:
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
        "text": "All full-time employees receive 25 days of paid annual leave per calendar year in addition to public holidays.",
        "keywords": ["annual leave", "holidays", "25 days"]
      }
    ],
    "conversationHistory": []
  }
  ```
- **Verification Steps**:
  1. Dispatch `POST /api/ask` with valid payload and headers (`Content-Type: application/json`).
  2. Inspect HTTP status code and response body JSON schema.
- **Expected Outcome**:
  - Status code: `200 OK`.
  - Body contains valid `answer` string with inline citation `[Section 3.2]`.
  - `citedSections` equals `["3.2"]`.
  - `retrievedChunks` array contains object with `chunkId: "chunk-handbook-3.2-1"`.
- **Priority**: Critical

### ITC-API-02: Out-of-Scope Query Handling (`POST /api/ask` - 200 OK Refusal)
- **Interface**: Serverless Function (`functions/api/ask.ts`) ↔ Anthropic Claude API.
- **Test Case ID**: `ITC-API-02`
- **Request Payload**:
  ```json
  {
    "question": "What is the weather forecast in Paris today?",
    "documentId": "handbook",
    "relevantChunks": [],
    "conversationHistory": []
  }
  ```
- **Verification Steps**:
  1. Dispatch `POST /api/ask` with empty `relevantChunks` array.
  2. Evaluate response JSON fields.
- **Expected Outcome**:
  - Status code: `200 OK`.
  - `answer` string contains refusal: *"I couldn't find information about that in the company documentation..."*.
  - `citedSections` equals `[]` (empty array).
  - `retrievedChunks` equals `[]`.
- **Priority**: Critical

### ITC-API-03: Missing Required Fields Payload Validation (`POST /api/ask` - 400 Bad Request)
- **Interface**: HTTP Client ↔ API Endpoint.
- **Test Case ID**: `ITC-API-03`
- **Request Payload**: Missing `question` or `relevantChunks` key.
  ```json
  {
    "documentId": "handbook"
  }
  ```
- **Verification Steps**:
  1. Dispatch `POST /api/ask` with incomplete JSON payload.
- **Expected Outcome**:
  - Status code: `400 Bad Request`.
  - Error JSON: `{"error": "Bad Request", "message": "Missing required field: 'question' or 'relevantChunks'."}`.
- **Priority**: High

### ITC-API-04: Upstream API Key Secret Isolation Verification
- **Interface**: Vite Build Pipeline ↔ Edge Function Environment.
- **Test Case ID**: `ITC-API-04`
- **Verification Steps**:
  1. Execute static search across all generated JavaScript bundle files in `dist/assets/`.
  2. Search for secret pattern `LLM_API_KEY` or `sk-ant-api*`.
- **Expected Outcome**:
  - 0 matches found in client bundle files.
  - `LLM_API_KEY` is accessible exclusively server-side via `context.env.LLM_API_KEY` in `ask.ts`.
- **Priority**: Critical

---

## 2. In-Memory Retrieval Utility Contracts (`ITC-RET`)

### ITC-RET-01: Keyword & N-Gram Match Scoring (`chunkRetrieval.ts`)
- **Interface**: `App.tsx` ↔ `src/utils/chunkRetrieval.ts`.
- **Test Case ID**: `ITC-RET-01`
- **Input Parameters**:
  - `query = "expense limit business lunch"`
  - `documentId = "travel-expense"`
- **Verification Steps**:
  1. Invoke `retrieveRelevantChunks(query, documentId)`.
  2. Verify returned `Chunk[]` collection order and relevance score calculation.
- **Expected Outcome**:
  - Executes in <10ms in client memory.
  - Returns top matched chunk (`chunk-travel-3.1-1` for Meal & Subsistence Allowances, Section 3.1).
  - Filtered out irrelevant chunks with match score < 0.35.
- **Priority**: High

### ITC-RET-02: Document ID Scope Isolation
- **Interface**: `chunkRetrieval.ts` ↔ Document Data Registries (`handbook.ts`, `itSecurityPolicy.ts`, `travelPolicy.ts`).
- **Test Case ID**: `ITC-RET-02`
- **Input Parameters**:
  - `query = "password length requirement"`
  - `documentId = "handbook"` (Active document is Handbook, query is IT Security topic).
- **Verification Steps**:
  1. Invoke `retrieveRelevantChunks("password length requirement", "handbook")`.
  2. Observe returned chunk list.
- **Expected Outcome**:
  - Retrieval engine strictly searches `handbook` chunk catalog only.
  - Does NOT return IT Security chunks when `documentId` is set to `"handbook"`.
  - Returns 0 chunks or low-confidence handbook chunks, forcing system to output out-of-scope refusal message.
- **Priority**: Critical

---

## 3. Rate Limiting Middleware & Cloudflare KV (`ITC-MW`)

### ITC-MW-01: Rate Limit Timestamp Array Recording & Key TTL (`_middleware.ts`)
- **Interface**: Cloudflare Pages Middleware ↔ Cloudflare KV (`RATE_LIMIT_KV`).
- **Test Case ID**: `ITC-MW-01`
- **Request Context**:
  - `CF-Connecting-IP: 203.0.113.42`
  - Mock Key: `rate:203.0.113.42`
- **Verification Steps**:
  1. Dispatch 1st request to `/api/ask`.
  2. Query KV namespace `RATE_LIMIT_KV` for key `rate:203.0.113.42`.
- **Expected Outcome**:
  - KV entry created with JSON timestamp array value: `[1784880900000]`.
  - Key `expirationTtl` set to 3600 seconds.
  - Middleware invokes `context.next()` to forward request to `/api/ask.ts`.
- **Priority**: High

### ITC-MW-02: Rate Limit Threshold Exceeded Enforcement (429 Status)
- **Interface**: Middleware ↔ Client Browser.
- **Test Case ID**: `ITC-MW-02`
- **Preconditions**: KV timestamp array for IP `203.0.113.42` contains 10 active timestamps within the last 1 hour (`RATE_LIMIT_MAX = 10`).
- **Verification Steps**:
  1. Dispatch 11th request from IP `203.0.113.42` within the 1-hour sliding window.
  2. Inspect HTTP status code, headers, and response payload.
- **Expected Outcome**:
  - Middleware intercepts request and blocks call to `ask.ts`.
  - Status code: `429 Too Many Requests`.
  - KV `put` operation is NOT invoked.
  - Headers include dynamic `Retry-After: <seconds>`.
  - Response JSON: `{"error": "Too Many Requests", "message": "You've reached the demo limit...", "retryAfterSeconds": <seconds>}`.
- **Priority**: Critical

---

## 4. LLM Prompt Guardrail & Schema Validation (`ITC-LLM`)

### ITC-LLM-01: JSON Output Schema Strict Compliance
- **Interface**: `functions/api/ask.ts` ↔ Anthropic Claude Messages API.
- **Test Case ID**: `ITC-LLM-01`
- **Verification Steps**:
  1. Send prompt to Claude 3.5 Sonnet via `ask.ts`.
  2. Parse returned raw string using `JSON.parse()`.
- **Expected Outcome**:
  - Response parses cleanly without syntax error.
  - Contains exact key structure: `answer` (string), `citedSections` (array of strings), `retrievedChunks` (array of objects).
- **Priority**: High

### ITC-LLM-02: Conversation History Context Window Truncation (ISSUE-03 Mitigation)
- **Interface**: `App.tsx` ↔ `functions/api/ask.ts`.
- **Test Case ID**: `ITC-LLM-02`
- **Preconditions**: Chat history contains 8 prior turns (4 user messages, 4 assistant messages).
- **Verification Steps**:
  1. Submit 9th message query.
  2. Inspect payload passed to LLM API call inside `ask.ts`.
- **Expected Outcome**:
  - System truncates history payload to include ONLY the 4 most recent turns (per `API_Spec.md` Sec 2.1).
  - Context window limit is preserved without context token bloat.
- **Priority**: Medium

---

## 5. Upstream Issue Mitigation Verification Scenarios

### ITC-ISSUE-01: Missing `keywords` Array Graceful Retrieval (ISSUE-01)
- **Test Case ID**: `ITC-ISSUE-01`
- **Scenario**: A chunk object in `relevantChunks` payload lacks `keywords` field (`keywords = undefined`).
- **Verification**: `chunkRetrieval.ts` falls back to raw text n-gram matching without throwing `TypeError: Cannot read properties of undefined (reading 'includes')`.

### ITC-ISSUE-02: Dual Schema Support for `relevanceScore` vs `relevanceNote` (ISSUE-02)
- **Test Case ID**: `ITC-ISSUE-02`
- **Scenario**: LLM response JSON contains `relevanceNote` string while client UI component `RAGPanel.tsx` expects `relevanceScore` number.
- **Verification**: `RAGPanel.tsx` safely renders string `relevanceNote` if `relevanceScore` is undefined without throwing NaN or rendering blank.
