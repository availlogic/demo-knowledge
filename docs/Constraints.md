# Technical Constraints & Guidelines

## Technology Constraints

- **Frontend Framework**: Vite with React 18 and TypeScript.
- **Styling**: Vanilla CSS and Tailwind CSS.
- **Theme**: Light mode only (White `#FFFFFF` background, Stone-50 `#FAFAF9` document panel, Indigo-600 `#4F46E5` primary accent, Amber-100 `#FEF3C7` highlights).
- **Backend Architecture**: Cloudflare Pages Functions (`/functions/api/ask.ts` serverless endpoints).
- **LLM Integration**: Server-side LLM provider integration configured via `LLM_API_KEY`, `LLM_BASE_URL` (default: `https://api.anthropic.com/v1/messages`), and `LLM_MODEL_NAME` (default: `claude-3-5-sonnet-20241022`).

## Platform Constraints

- **Target Host**: Cloudflare Pages.
- **Subdomain**: `knowledge.availlogic.com`.
- **Runtime Environment**: Node.js 20.x compatibility for Cloudflare Pages build pipeline.

## Infrastructure & Configuration Constraints

- **Serverless API Limits**: Server-side logic restricted to stateless Cloudflare Pages Functions.
- **Wrangler Configuration**: `wrangler.toml` manages non-secret environment variables (`LLM_BASE_URL`, `LLM_MODEL_NAME`, `RATE_LIMIT_MAX`) and Cloudflare KV bindings.
- **Rate Limiting Storage**: Cloudflare KV Namespace bound via `RATE_LIMIT_KV` in `wrangler.toml` for tracking client IP request rates.

## Security Constraints

- **API Secret Isolation**: LLM API key (`LLM_API_KEY`) must be configured as a secret environment variable and never exposed to the client bundle.
- **Strict Prompt Scoping**: LLM system prompt must strictly enforce grounded responses, forbidding external knowledge retrieval or instruction leakage.
- **Request Rate Limiting**: Enforced rate limits per IP address using `RATE_LIMIT_MAX` (maximum allowed requests per hour per IP) bound to `RATE_LIMIT_KV`.

## Performance Constraints

- **Document Navigation**: Dynamic smooth scrolling (`scrollIntoView`) with centered target alignment upon citation click.
- **In-Memory Retrieval**: Client-side keyword-based chunk retrieval for the pre-loaded document datasets (*Employee Handbook*, *IT Security Policy*, and *Travel & Expense Guidelines*).

## Deployment Constraints

- **Build Output Directory**: `dist`
- **Build Command**: `npm run build`
- **DNS Requirements**: CNAME record pointing `knowledge.availlogic.com` to the Cloudflare Pages deployment.

## Coding Constraints

- **TypeScript Strictness**: Comprehensive interface definitions for all document structures, chat messages, chunk data, and API payloads.
- **TDD Workflow**: Unit and integration test suites covering data integrity, chunk retrieval logic, badge interaction, multi-document switching, and API endpoints.
- **Modular Component Structure**: Strict directory layout dividing components, data, types, utilities, and serverless functions.
- **No Em Dashes**: Documentation and code comments must refrain from using em dashes.

## Known Assumptions

- **Pre-Chunked Static Documents**: Curated document sets (*Employee Handbook*, *IT Security Policy*, *Travel & Expense Guidelines*) are pre-chunked into structured TypeScript data files rather than parsed dynamically from PDF at runtime.
- **Client-Side Retrieval Sufficiency**: Lightweight keyword matching across structured text chunks is sufficient for identifying context given the static document sizes.

## Explicit Non-Goals

- **No External Vector Database**: No requirement for vector databases (e.g. Pinecone, Weaviate) or embedding pipelines for this static demo setup.
- **No User Account System**: No user login, registration, or session state saved across browser restarts.
- **No Dark Mode**: Theme customization is intentionally locked to light mode to maintain brand consistency.
