# SignalStack AI

### AI-Powered Product Intelligence Platform

**Turn fragmented customer feedback into structured insights, prioritized product opportunities, and evidence-backed decisions.**

![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![n8n](https://img.shields.io/badge/Automation-n8n-EA4B71)
![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E)
![Gemini](https://img.shields.io/badge/AI-Google%20Gemini-4285F4)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Functional%20MVP-blue)

SignalStack AI is an end-to-end product intelligence platform designed to help product managers understand customer problems, identify recurring issues, prioritize improvements, and make evidence-backed product decisions using AI.

Built independently as an AI Product Management portfolio project, combining product discovery, AI orchestration, system design, analytics, and evaluation.

## Live Demo

**[Explore SignalStack AI](https://signalstack-ai-lovat.vercel.app/)** · [Source code](https://github.com/PrashantSharmaIt/signalstack-ai)

No local setup or API key is required to explore the public demo. It uses a saved synthetic feedback snapshot, not a live customer database.

| Capability | Public demo | Local workspace |
| --- | --- | --- |
| Dashboard, inbox, clusters and priorities | Read-only snapshot | Live database |
| AI Copilot | Five predefined examples with snapshot evidence where applicable | Live AI and vector retrieval |
| Feedback import | CSV preview; submissions disabled | Manual and CSV ingestion |
| Processing logs | Reliability scenario explanations | Actual processing logs |
| Settings | Snapshot API checks | Backend API checks |

The demo snapshot contains 26 feedback records, 25 processed records, 13 clusters and 9 actionable priorities. These are synthetic prototype data, not customer adoption metrics.

## Product Preview

![SignalStack AI Dashboard](docs/screenshots/overview.png)

## The Problem

Product teams receive customer feedback across support tickets, surveys, reviews, emails, and other channels.

However, fragmented feedback creates several challenges:

- Manual feedback analysis is time-consuming.
- Recurring customer problems are difficult to identify.
- Product prioritization often lacks structured evidence.
- Teams struggle to connect customer feedback with product decisions.
- AI-generated insights can be unreliable without grounding and validation.

SignalStack AI addresses these challenges through automated feedback analysis, semantic clustering, deterministic prioritization, and retrieval-augmented generation (RAG).

## Target Users

| User Segment | Primary Need |
| --- | --- |
| Product Managers | Identify and prioritize customer problems |
| Product Analysts | Analyze feedback patterns and product metrics |
| Customer Experience Teams | Understand recurring customer pain points |
| Startup Founders | Make evidence-backed roadmap decisions |
| Product Operations Teams | Centralize and structure customer feedback |

## Key Features

| Feature | Description |
| --- | --- |
| Product Overview | Product metrics, sentiment distribution, processing health, and feedback analytics |
| Feedback Inbox | Search, filter, and inspect structured customer feedback |
| AI Classification | Automated categorization, sentiment analysis, severity scoring, and summarization |
| Semantic Clustering | Group related customer problems using vector embeddings |
| Prioritization Engine | Rank actionable issues using severity, frequency, and negative sentiment |
| AI Copilot | Ask product questions and receive evidence-backed answers with citations |
| Feedback Import | Manual submission and bulk CSV ingestion with validation and duplicate detection |
| Processing Logs | Monitor processing failures, rate limits, and error resolution |
| Conversation History | Save and revisit AI Copilot conversations locally |

## Evaluation Highlights

| Metric | Observed Result |
| --- | ---: |
| Classification evaluation | 20/20 passed |
| Category accuracy | 100% |
| Sentiment accuracy | 100% |
| Severity within expected range | 100% |
| Feedback ID preservation | 100% |
| Retrieval precision before tuning | 26.7% |
| Retrieval precision after tuning | 100% |
| Retrieved context records | Reduced from 15 to 4 |
| Classification requests per five records | Reduced from 5 to 1 |
| Classification request reduction | 80% |
| Cluster aggregate consistency | 11/11 passed |
| Input validation tests | 10/10 passed |
| Production workflow definitions | 11 |
| Frontend production build | Passed |
| Public demo runtime checklist | 9/9 passed (author-tested with local services stopped) |

### Evaluation Context

These results were obtained using a limited, controlled evaluation dataset.

- Classification was evaluated on 20 predefined synthetic test cases.
- Retrieval precision was measured on three tuning queries.
- Cluster aggregate consistency measures database consistency, not semantic clustering accuracy.
- The 80% request reduction applies specifically to classification calls for a full five-record batch.
- These results do not represent production-wide accuracy, cost savings, or customer impact.

Detailed methodology and limitations are available in the [Evaluation Report](docs/EVALUATION.md).

## Product Screenshots

### 1. Feedback Inbox

Centralized customer feedback with search, filters, AI-generated classifications, severity scores, and detailed feedback inspection.

![Feedback Inbox](docs/screenshots/feedback-inbox.png)

### 2. Issue Clusters

Semantically related feedback grouped into recurring product problems using vector embeddings.

![Issue Clusters](docs/screenshots/issue-clusters.png)

### 3. Product Prioritization

Transparent, evidence-based issue rankings with a deterministic scoring model.

![Prioritization](docs/screenshots/prioritization.png)

### 4. AI Product Intelligence Copilot

Ask questions about customer problems, product metrics, and priorities. Feedback-related answers include supporting evidence and citations.

![AI Copilot](docs/screenshots/ai-copilot.png)

### 5. Feedback Import

Manual feedback submission and bulk CSV ingestion with validation, preview, and duplicate detection.

![Feedback Import](docs/screenshots/feedback-import.png)

### 6. Processing Logs

Monitor AI processing failures, API rate limits, historical errors, and recovery states.

![Processing Logs](docs/screenshots/processing-logs.png)

### 7. Workspace Settings

Workspace configuration, backend connectivity checks, and product information.

![Settings](docs/screenshots/settings.png)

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

### End-to-End Data Flow

1. Customer feedback is submitted manually or through CSV import.
2. Input validation and duplicate detection are performed.
3. Valid feedback is stored in PostgreSQL with a pending status.
4. The master processing pipeline triggers AI classification.
5. Feedback is categorized, summarized, and assigned sentiment and severity.
6. Vector embeddings are generated.
7. Related feedback is assigned to semantic clusters.
8. Database views calculate product metrics and priority scores.
9. The dashboard displays structured product intelligence.
10. The AI Copilot retrieves relevant evidence to answer product questions.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Backend Orchestration | n8n |
| Database | Supabase, PostgreSQL |
| Vector Search | pgvector |
| AI Classification and Generation | Google Gemini |
| Embeddings | Gemini Embeddings |
| CSV Processing | Papa Parse |
| Conversation Storage | Browser Local Storage |
| Version Control | Git and GitHub |
| Public Hosting | Vercel (static frontend and snapshot API) |

## Backend Automation Workflows

The backend consists of 11 production workflow definitions, covering feedback ingestion, AI processing, semantic clustering, analytics, and product intelligence APIs.

All workflow definitions are available in the [workflows directory](workflows/).

### Master Processing Pipeline

Orchestrates classification, embedding generation, and semantic clustering.

![Master Pipeline](docs/screenshots/workflow-master.png)

### AI Feedback Classification

Processes feedback in batches, validates AI-generated output, updates records, and handles processing errors.

![Classification](docs/screenshots/workflow-classification.png)

### Embedding Generation

Generates and validates 768-dimensional vector embeddings for semantic analysis.

![Embedding Pipeline](docs/screenshots/workflow-embedding.png)

### Semantic Clustering

Identifies related feedback, assigns existing clusters or creates new clusters, and refreshes cluster metrics.

![Clustering](docs/screenshots/workflow-clustering.png)

### RAG-Powered Product Intelligence Copilot

Routes product questions, retrieves relevant evidence, generates grounded answers, and validates citations.

![Copilot Workflow](docs/screenshots/workflow-copilot.png)

### Bulk Feedback Ingestion

Validates CSV feedback, identifies duplicates, stores valid records, and triggers asynchronous processing.

![Bulk Ingestion](docs/screenshots/workflow-bulk-ingestion.png)

### Complete Workflow Inventory

| Workflow | Responsibility |
| --- | --- |
| Feedback Processing | AI classification and validation |
| Embedding Pipeline | Vector embedding generation |
| Feedback Clustering | Semantic grouping |
| Master Processing Pipeline | End-to-end orchestration |
| Feedback Ingestion API | Single feedback submission |
| Bulk Feedback Ingestion API | Bulk feedback submission |
| Product Dashboard API | Dashboard metrics and clusters |
| Feedback Inbox API | Structured feedback retrieval |
| Product Intelligence Copilot | Product questions and grounded answers |
| Processing Logs API | Error and recovery visibility |
| Dashboard Analytics API | Historical and segmented analytics |

The JSON files can be imported into n8n to inspect and reproduce the visual workflows.

## Product Prioritization Model

SignalStack AI uses a transparent, deterministic scoring model instead of relying on an LLM to decide product priorities.

| Factor | Weight |
| --- | ---: |
| Average Severity | 50% |
| Relative Feedback Frequency | 30% |
| Negative Sentiment Ratio | 20% |

### Scoring Formula

```
Priority Score =
    (Average Severity / 5 × 50)
  + (Feedback Count / Maximum Actionable Cluster Frequency × 30)
  + (Negative Sentiment Ratio × 20)
```

The resulting score ranges from 0 to 100.

Praise and uncategorized feedback are excluded from actionable issue rankings.

### Why This Approach?

- Severity captures the impact of customer problems.
- Frequency identifies recurring issues.
- Negative sentiment reflects customer dissatisfaction.
- Deterministic scoring improves transparency and reproducibility.

The model supports product manager judgment rather than replacing it. Business value, implementation effort, strategic alignment, and customer context remain important considerations.

## AI Copilot and Guardrails

The AI Copilot routes questions through three different paths:

| Route | Purpose |
| --- | --- |
| Semantic Retrieval | Customer problems and feedback-related questions |
| Product Metrics | Deterministic database queries |
| Prioritization | Deterministic issue rankings |

### Example Questions

- What problems are customers reporting about password reset?
- Why are customers experiencing document upload issues?
- What are the top three product priorities?
- Give me an overview of customer feedback metrics.
- What improvements should the product team investigate?

### AI Reliability Guardrails

- Evidence-based answer generation.
- Feedback citation validation.
- Similarity-based retrieval filtering.
- Insufficient-evidence responses.
- Input and AI output schema validation.
- Instructions to treat customer feedback as untrusted data.
- Instructions to avoid unsupported metrics and technical root causes.
- Separation of observed customer problems from proposed recommendations.
- Rate-limit handling and retryable processing states.

Citation validation verifies referenced feedback IDs. It does not independently guarantee that every generated claim is factually entailed by the cited evidence.

## Key Product and Technical Decisions

| Decision | Rationale |
| --- | --- |
| Batch AI classification | Reduce classification API requests |
| Semantic clustering | Identify related problems beyond exact keyword matching |
| Deterministic prioritization | Make rankings transparent and reproducible |
| RAG-based Copilot | Ground answers in available customer evidence |
| Retrieval threshold tuning | Reduce irrelevant retrieved context |
| Separate metrics and semantic routes | Avoid using an LLM for deterministic calculations |
| Event-driven processing | Process feedback when submitted without unnecessary scheduled polling |
| Error logging | Improve visibility into failures and recovery |
| Local conversation history | Enable conversation persistence without additional infrastructure |
| Free-tier infrastructure | Build a functional MVP without paid infrastructure |

Detailed decisions, alternatives, and trade-offs are available in [Product Decisions and Roadmap](docs/PRODUCT_DECISIONS.md).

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

The public deployment serves only synthetic snapshot data through allowlisted read-only API endpoints. Non-GET requests are rejected. Live n8n, database credentials and AI generation are not exposed through the public demo. The local prototype uses header-authenticated webhooks; this is not end-user authentication. Production-grade user authentication, multi-tenant isolation and further deployment hardening remain outside the current implementation.

## Repository Structure

```text
signalstack-ai/
├── frontend/
│   ├── api/
│   │   ├── [endpoint].js
│   │   └── demo-data/
│   ├── vercel.json
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── .env.example
├── gateway/
│   ├── server.cjs
│   └── export-demo.cjs
├── workflows/
├── database/
│   ├── reference/
│   ├── schema.sql
│   ├── functions.sql
│   ├── views.sql
│   ├── security.sql
│   └── INSTALL.md
├── evaluation/
│   ├── classification_test_cases.csv
│   ├── classification_evaluation_results.json
│   └── classification-evaluation-workflow.json
├── docs/
│   ├── screenshots/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── SETUP.md
│   ├── EVALUATION.md
│   └── PRODUCT_DECISIONS.md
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

### 1. Clone the Repository

```bash
git clone https://github.com/PrashantSharmaIt/signalstack-ai.git
cd signalstack-ai
```

### 2. Configure the Database

Create a Supabase project and follow the SQL installation instructions in the [Database Installation Guide](database/INSTALL.md).

### 3. Configure the Backend

```bash
npx n8n@2.50.20
```

Open:

```
http://localhost:5678
```

Import the exported workflows, configure credentials, update Supabase project URLs, reconnect sub-workflow references, and publish the required workflows.

### 4. Configure the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file using `.env.example` as a reference.

```env
SIGNALSTACK_API_KEY=your_generated_api_key
```

Configure the key to match the n8n webhook authentication credential.

Never commit actual credentials or API keys.

### 5. Run the Application

```bash
npm run dev
```

Open:

```
http://localhost:5173
```

The local frontend uses a Vite proxy to communicate with n8n. Production builds use public demo mode.

## Public Deployment

The Vercel project uses `frontend` as its root, Vite as its framework, `npm run build` as its build command and `dist` as its output directory. The committed `frontend/api/demo-data/` JSON files provide the dashboard, analytics and feedback inbox responses. `frontend/vercel.json` supports client-side routing. No live gateway credentials are needed for this deployment.

To refresh the snapshot, start the local backend and restricted gateway, then run `node --env-file=gateway/.env.local gateway/export-demo.cjs` from the repository root. The gateway requires `SIGNALSTACK_API_KEY` and `SIGNALSTACK_GATEWAY_KEY` in its private environment file. Start it with `node --env-file=gateway/.env.local gateway/server.cjs`. Export only synthetic data, inspect every exported JSON file for personal information and secrets, then commit the reviewed snapshots. Never commit the environment file. The export script does not automatically redact sensitive content.

The public Copilot examples do not invoke an LLM or live vector retrieval. Public API checks measure snapshot availability, not backend health. The public demo was tested by the author with local services stopped; hosting availability is subject to Vercel service limits.

A fresh installation of the complete exported system has not yet been independently verified.

For detailed configuration instructions, refer to the [Setup Guide](docs/SETUP.md).

## Documentation

| Document | Description |
| --- | --- |
| [Product Requirements Document](docs/PRD.md) | Problem definition, user personas, requirements, scope, and success metrics |
| [System Architecture](docs/ARCHITECTURE.md) | Architecture, data flow, workflows, and technical design |
| [Setup Guide](docs/SETUP.md) | Installation, configuration, and troubleshooting |
| [Evaluation Report](docs/EVALUATION.md) | Evaluation methodology, results, and limitations |
| [Product Decisions and Roadmap](docs/PRODUCT_DECISIONS.md) | Product decisions, trade-offs, and future roadmap |
| [Database Installation](database/INSTALL.md) | Database schema, functions, views, and security configuration |
| [Evaluation Files](evaluation/) | Classification test cases, workflow, and evaluation results |

## Proposed Product Success Metrics

| Metric | Purpose |
| --- | --- |
| Evidence-backed product decisions per week | Proposed North Star Metric |
| Feedback processing success rate | Monitor pipeline reliability |
| Classification accuracy | Evaluate AI analysis quality |
| Retrieval precision | Evaluate evidence relevance |
| Citation validity | Monitor answer grounding |
| Feedback-to-insight time | Measure processing efficiency |
| Weekly active product teams | Measure product adoption |

These are proposed product success metrics. Customer adoption, time savings, and business impact have not yet been validated with real product teams.

## Current Limitations and Future Roadmap

### AI and Evaluation

- Expand evaluation using larger, independently labeled datasets.
- Improve clustering quality and detect overly broad clusters.
- Introduce human review and correction workflows.
- Strengthen factual grounding and claim-level evaluation.

### Product Expansion

- Add user authentication and multi-tenant workspaces.
- Support additional customer feedback integrations.
- Introduce effort and business-impact-based prioritization.
- Add collaborative product decision workflows.

### Infrastructure and Reliability

- Improve concurrent processing reliability.
- Optimize frontend bundle size.
- Verify installation in a fresh environment.
- Enable authenticated, live production deployment.

## Project Status

**Functional local MVP + deployed read-only public demo**

The project supports end-to-end feedback ingestion, AI classification, semantic clustering, product analytics, deterministic prioritization, and an evidence-backed AI Copilot.

The full AI pipeline runs locally; the deployed public demo showcases synthetic results and selected interactions without a live backend. Both are intended for portfolio evaluation rather than production customer use.

## Author

**Prashant Sharma**

Integrated B.Tech (Information Technology) + MBA  
ABV-IIITM Gwalior

Built independently as an AI Product Management portfolio project, demonstrating:

- Product discovery and problem definition
- Product requirements and prioritization
- AI product design and evaluation
- Workflow automation and system architecture
- Data-driven product decision-making
- Technical implementation and documentation

[GitHub Profile](https://github.com/PrashantSharmaIt)

## License

This project is licensed under the [MIT License](LICENSE).

---

**SignalStack AI — Built for better product decisions.**
