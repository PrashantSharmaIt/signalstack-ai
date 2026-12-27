# SignalStack AI

### AI-Powered Product Intelligence Platform

Turn fragmented customer feedback into structured insights, prioritized product opportunities, and evidence-backed decisions.

SignalStack AI is an end-to-end product intelligence platform built to help product managers understand customer problems, identify recurring issues, prioritize improvements, and make informed product decisions using AI.

## The Problem

Product teams receive customer feedback across support tickets, surveys, reviews, emails, and other channels. Manually analyzing this feedback is time-consuming and makes it difficult to identify recurring problems and determine what to prioritize.

SignalStack AI addresses this problem by combining automated feedback analysis, semantic clustering, deterministic prioritization, and retrieval-augmented generation (RAG) in a unified workspace.

## Target Users

- Product Managers and Product Analysts
- Customer Experience and Support Teams
- Startup Founders
- Product Operations Teams

## Key Features

| Feature               | Description                                                                             |
| --------------------- | --------------------------------------------------------------------------------------- |
| Product Overview      | Live product metrics, sentiment distribution, processing health, and feedback analytics |
| Feedback Inbox        | Search, filter, and inspect structured customer feedback                                |
| AI Classification     | Automated categorization, sentiment analysis, severity scoring, and summarization       |
| Semantic Clustering   | Group related customer problems using vector embeddings                                 |
| Prioritization Engine | Rank actionable issues using severity, frequency, and negative sentiment                |
| AI Copilot            | Ask product questions and receive evidence-backed answers with citations                |
| Feedback Import       | Manual submission and bulk CSV ingestion with validation and duplicate detection        |
| Processing Logs       | Monitor processing failures, rate limits, and error resolution                          |
| Conversation History  | Save and revisit AI Copilot conversations locally                                       |

## System Architecture

```mermaid
flowchart TD
    A[Manual Feedback / CSV Import] --> B[Ingestion APIs]
    B --> C[(Supabase PostgreSQL)]
    C --> D[n8n Master Pipeline]
    D --> E[AI Classification]
    E --> F[Embedding Generation]
    F --> G[Semantic Clustering]
    G --> C
    C --> H[Prioritization and Analytics]
    C --> I[RAG Copilot]
    H --> J[React Dashboard]
    I --> J
```

## Technology Stack

| Layer                            | Technology                |
| -------------------------------- | ------------------------- |
| Frontend                         | React, Vite, Tailwind CSS |
| Data Visualization               | Recharts                  |
| Backend Orchestration            | n8n                       |
| Database                         | Supabase, PostgreSQL      |
| Vector Search                    | pgvector                  |
| AI Classification and Generation | Google Gemini             |
| Embeddings                       | Gemini Embeddings         |
| CSV Processing                   | Papa Parse                |
| Version Control                  | Git and GitHub            |

## Product Prioritization Model

SignalStack AI uses a transparent, deterministic scoring model rather than relying on an LLM to decide product priorities.

| Factor                      | Weight |
| --------------------------- | -----: |
| Average Severity            |    50% |
| Relative Feedback Frequency |    30% |
| Negative Sentiment Ratio    |    20% |

Priority Score = (Average Severity / 5 × 50) + (Feedback Count / Maximum Cluster Frequency × 30) + (Negative Sentiment Ratio × 20)

Praise and uncategorized feedback are excluded from actionable issue rankings.

The model is intended to support product decisions, not replace product manager judgment. Business value, implementation effort, and strategic alignment remain important considerations.

## AI Copilot and Guardrails

The Copilot routes questions through three different paths:

- Semantic retrieval for customer problems and feedback-related questions.
- Deterministic database queries for product metrics.
- Deterministic priority rankings for prioritization questions.

Guardrails include:

- Evidence-based answer generation.
- Feedback citation validation.
- Similarity-based retrieval filtering.
- Insufficient-evidence responses.
- Input and AI output validation.
- Instructions to avoid unsupported metrics and technical root causes.
- Rate-limit handling and retryable processing states.

## Evaluation and Results

| Metric                                   |         Observed Result |
| ---------------------------------------- | ----------------------: |
| Classification evaluation                | 20/20 test cases passed |
| Category accuracy                        |                    100% |
| Sentiment accuracy                       |                    100% |
| Severity within expected range           |                    100% |
| Feedback ID preservation                 |                    100% |
| Retrieval precision before tuning        |                   26.7% |
| Retrieval precision after tuning         |                    100% |
| Classification requests per five records |     Reduced from 5 to 1 |
| Classification request reduction         |                     80% |
| Cluster aggregate consistency            |   11/11 clusters passed |
| Input validation tests                   |            10/10 passed |
| Production workflows                     |                      11 |
| Frontend production build                |                  Passed |

These results were obtained using a limited, controlled evaluation dataset. Retrieval precision was measured on three tuning queries, and classification results were measured on 20 predefined synthetic test cases. They should not be interpreted as production-wide accuracy guarantees.

The request reduction applies specifically to classification calls for a full five-record batch, not total pipeline costs or latency.

## Security and Reliability

- Server-side credential management.
- Header-authenticated backend webhooks.
- PostgreSQL Row-Level Security.
- Restricted database permissions.
- Environment-based API key configuration.
- AI output schema validation.
- Duplicate feedback detection.
- Processing error logs and recovery handling.
- Sanitized workflow exports.

The current implementation is a local portfolio prototype. Production-grade user authentication, multi-tenant isolation, and public deployment hardening are outside the current implementation.

## Repository Structure

```text
signalstack-ai/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── .env.example
├── workflows/
├── database/
│   ├── reference/
│   ├── schema.sql
│   ├── functions.sql
│   ├── views.sql
│   ├── security.sql
│   └── INSTALL.md
├── evaluation/
├── docs/
├── .gitignore
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- n8n
- Supabase account
- Google Gemini API access

### Frontend

```bash
cd frontend
npm install
```

Create a local `.env.local` file using `.env.example` as a reference. Configure the API authentication key to match the n8n webhook credential.

```bash
npm run dev
```

### Backend

```bash
npx n8n@2.50.20
```

Import the exported workflows, configure credentials, update Supabase project URLs, reconnect sub-workflow references, and publish the required workflows.

Database installation instructions are available in the database directory.

The frontend currently uses a local Vite proxy to communicate with n8n. A fresh installation of the complete exported system has not yet been independently verified.

## Documentation

- [Product Requirements Document](docs/PRD.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Setup Guide](docs/SETUP.md)
- [Evaluation Report](docs/EVALUATION.md)
- [Product Decisions and Roadmap](docs/PRODUCT_DECISIONS.md)
- [Database Installation](database/INSTALL.md)

## Current Limitations and Future Roadmap

- Expand evaluation using larger, independently labeled datasets.
- Improve clustering quality and detect overly broad clusters.
- Introduce human review and correction workflows.
- Add user authentication and multi-tenant workspaces.
- Improve concurrent processing reliability.
- Support additional feedback integrations.
- Introduce effort and business-impact-based prioritization.
- Optimize frontend bundle size.
- Enable secure production deployment.

## Project Status

Functional local MVP with end-to-end feedback processing, product analytics, semantic clustering, prioritization, and an evidence-backed AI Copilot.

## Author

**Prashant Sharma**

Integrated B.Tech (Information Technology) + MBA  
ABV-IIITM Gwalior

Built as an independent AI Product Management portfolio project, demonstrating product discovery, system design, AI orchestration, evaluation, and data-driven product decision-making.

[GitHub Profile](https://github.com/PrashantSharmaIt)

## License

MIT License.

---

Built for better product decisions.
