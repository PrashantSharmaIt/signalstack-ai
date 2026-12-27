# System Architecture — SignalStack AI

## 1. Architecture Overview

SignalStack AI follows a modular architecture that separates the presentation layer, workflow orchestration, AI processing, and persistent data storage.

The architecture is designed around a functional, low-cost MVP with independently testable processing workflows.

```mermaid
flowchart TD
    U[Product Manager] --> UI[React and Tailwind Frontend]
    UI --> P[Vite Local API Proxy]
    P --> API[Authenticated n8n Webhooks]
    API --> ING[Feedback Ingestion]
    API --> DASH[Dashboard and Analytics]
    API --> COP[AI Copilot]
    API --> LOG[Processing Logs]
    ING --> DB[(Supabase PostgreSQL and pgvector)]
    ING --> M[Master Processing Pipeline]
    M --> CL[AI Classification]
    CL --> EM[Embedding Generation]
    EM --> SC[Semantic Clustering]
    CL <--> AI[Google Gemini]
    EM <--> AI
    SC <--> DB
    CL --> DB
    EM --> DB
    DASH --> DB
    LOG --> DB
    COP <--> DB
    COP <--> AI
```

## 2. Technology Selection

| Technology   | Responsibility                       | Selection Rationale                            |
| ------------ | ------------------------------------ | ---------------------------------------------- |
| React        | Frontend interface                   | Modular, reusable UI components                |
| Vite         | Development server and build tooling | Fast development and local API proxy           |
| Tailwind CSS | Styling                              | Consistent and maintainable interface          |
| Recharts     | Data visualization                   | React-compatible analytics charts              |
| n8n          | Backend orchestration                | Visual, modular workflow development           |
| Supabase     | Database infrastructure              | Managed PostgreSQL with free-tier access       |
| pgvector     | Vector storage and retrieval         | Semantic search within the existing database   |
| Gemini       | AI classification and generation     | Structured AI processing with free-tier access |
| Papa Parse   | CSV processing                       | Client-side parsing and validation             |

The stack was selected to balance implementation speed, maintainability, technical depth, and a zero-budget development constraint.

## 3. Frontend Architecture

The frontend uses a component-based React architecture with eight primary product modules.

| Module          | Responsibility                                               |
| --------------- | ------------------------------------------------------------ |
| Overview        | Product metrics, sentiment, analytics, and processing health |
| Feedback Inbox  | Search, filtering, and individual feedback inspection        |
| Issue Clusters  | Semantic groups and supporting feedback                      |
| Prioritization  | Ranked issues and scoring breakdown                          |
| AI Copilot      | Evidence-backed question answering                           |
| Import Feedback | Manual and bulk CSV ingestion                                |
| Processing Logs | Error monitoring and recovery visibility                     |
| Settings        | Workspace configuration and connectivity checks              |

### Frontend Organization

```text
frontend/src/
├── components/layout/
├── pages/
├── services/api.js
├── utils/chatStorage.js
├── App.jsx
├── index.css
└── main.jsx
```

The API service centralizes backend requests and error handling.

Copilot conversation history is stored in browser localStorage. Previous conversations are accessible in the interface, but previous messages are not currently supplied as conversational context to the backend.

## 4. Backend Workflow Architecture

The backend consists of 11 production workflows and a separate classification evaluation workflow.

| Workflow                     | Responsibility                                     |
| ---------------------------- | -------------------------------------------------- |
| Feedback Processing          | AI classification and structured output validation |
| Embedding Pipeline           | Vector generation and dimension validation         |
| Feedback Clustering          | Semantic grouping and cluster metric updates       |
| Master Processing Pipeline   | Sequential orchestration of processing stages      |
| Feedback Ingestion API       | Individual feedback submission                     |
| Bulk Feedback Ingestion API  | Batch validation, deduplication, and insertion     |
| Product Dashboard API        | Product metrics and priority rankings              |
| Feedback Inbox API           | Customer feedback retrieval                        |
| Product Intelligence Copilot | Semantic and deterministic question answering      |
| Processing Logs API          | Error and recovery information                     |
| Dashboard Analytics API      | Time-series and categorical analytics              |

Each workflow has a distinct responsibility to simplify debugging, testing, and maintenance.

## 5. Feedback Processing Pipeline

```mermaid
flowchart TD
    A[Incoming Feedback] --> B[Normalize and Validate]
    B --> C{Valid Input?}
    C -->|No| D[Return Validation Error]
    C -->|Yes| E[Check Exact Duplicates]
    E --> F{Duplicate?}
    F -->|Yes| G[Return Duplicate Result]
    F -->|No| H[Store as Pending]
    H --> I[Trigger Master Pipeline]
    I --> J[AI Classification]
    J --> K[Generate Embeddings]
    K --> L[Semantic Clustering]
    L --> M[Refresh Cluster Metrics]
    M --> N[Available for Product Analysis]
```

The ingestion APIs return their response before asynchronous processing completes.

This avoids requiring users to wait for the entire AI pipeline before receiving confirmation that their feedback has been accepted.

## 6. AI Classification Architecture

Feedback is processed in batches of up to five records.

The classification model produces:

- Cleaned feedback.
- Category.
- Sentiment.
- Severity score from 1 to 5.
- Product area.
- Concise AI summary.
- Original feedback identifier.

Supported categories:

- Bug
- Feature Request
- UX Issue
- Complaint
- Praise
- Other

Supported sentiments:

- Positive
- Negative
- Neutral

### Validation Layer

AI-generated output is validated before database updates.

Validation checks include:

- Valid JSON structure.
- Original feedback ID preservation.
- Missing or duplicate results.
- Allowed category and sentiment values.
- Integer severity between 1 and 5.
- Required text fields.

Invalid outputs are logged instead of being accepted as valid structured feedback.

### Batch Optimization

The original classification approach processed individual records through separate AI requests.

The optimized approach groups up to five records into one request while preserving individual feedback identifiers.

A full five-record batch requires one classification request instead of five, representing an 80% reduction in classification API requests.

This does not represent an 80% reduction in total system cost or processing latency.

## 7. Embedding Architecture

The embedding pipeline converts processed customer feedback into numerical vector representations.

- Embedding provider: Google Gemini.
- Vector dimensions: 768.
- Vector storage: PostgreSQL with pgvector.
- Retrieval method: Cosine similarity.

The pipeline validates generated embeddings before storing them.

Embeddings must contain exactly 768 finite numerical values.

Records with invalid embeddings are logged and prevented from progressing normally into semantic clustering.

## 8. Semantic Clustering

The clustering workflow processes eligible feedback sequentially.

```mermaid
flowchart TD
    A[Processed Feedback with Embedding] --> B[Find Matching Cluster]
    B --> C{Suitable Match?}
    C -->|Yes| D[Assign Existing Cluster]
    C -->|No| E[Create New Cluster]
    E --> F[Assign New Cluster]
    D --> G[Refresh Cluster Metrics]
    F --> G
    G --> H[Process Next Record]
```

Clusters maintain:

- Cluster identifier.
- Cluster name and description.
- Vector centroid.
- Feedback count.
- Average severity.
- Cluster status.
- Creation and update timestamps.

The matching function uses semantic similarity and additional matching logic to determine cluster eligibility.

Cluster metrics are refreshed after feedback assignment.

### Known Limitations

- Semantically related but distinct issues may be grouped together.
- Cluster names may require human refinement.
- Sequential processing reduces some assignment conflicts but does not eliminate concurrency risks across separate executions.
- Similarity scores are not classification accuracy or calibrated confidence probabilities.

## 9. Database Architecture

The database uses three primary tables.

```mermaid
erDiagram
    FEEDBACK_CLUSTERS ||--o{ FEEDBACK : groups
    FEEDBACK ||--o{ ERROR_LOGS : generates

    FEEDBACK {
        uuid id PK
        text customer_name
        text source
        text raw_feedback
        text cleaned_feedback
        text category
        text sentiment
        integer severity
        text product_area
        text ai_summary
        vector embedding
        text status
        uuid cluster_id FK
        float cluster_similarity
        timestamp created_at
        timestamp processed_at
    }

    FEEDBACK_CLUSTERS {
        uuid id PK
        text cluster_name
        text description
        vector centroid
        integer feedback_count
        float average_severity
        text status
        timestamp created_at
        timestamp updated_at
    }

    ERROR_LOGS {
        uuid id PK
        uuid feedback_id FK
        text error_type
        text error_message
        text status
        timestamp failed_at
        boolean resolved
    }
```

Feedback cluster references and error log feedback references can be nullable.

The database schema, functions, views, constraints, indexes, and security configuration are documented in the database directory.

### Database Functions

| Function                 | Responsibility                                     |
| ------------------------ | -------------------------------------------------- |
| insert_bulk_feedback     | Batch insertion and duplicate detection            |
| match_feedback_cluster   | Identify suitable semantic clusters                |
| refresh_cluster_metrics  | Update cluster aggregates and centroid             |
| search_relevant_feedback | Retrieve relevant feedback using vector similarity |
| resolve_feedback_errors  | Resolve eligible historical processing errors      |

### Database Views

| View                        | Responsibility                          |
| --------------------------- | --------------------------------------- |
| product_overview            | Overall feedback and processing metrics |
| cluster_prioritization      | Deterministic issue rankings            |
| daily_feedback_activity     | Daily feedback activity                 |
| feedback_category_breakdown | Feedback category analytics             |
| feedback_source_breakdown   | Feedback source analytics               |
| product_area_breakdown      | Product area analytics                  |

## 10. Deterministic Prioritization

Product priority scores are calculated in PostgreSQL rather than generated by an LLM.

The model uses:

- Average severity: 50%.
- Relative feedback frequency: 30%.
- Negative sentiment ratio: 20%.

```text
Priority Score =
    (Average Severity / 5) × 50
  + (Feedback Count / Maximum Eligible Cluster Count) × 30
  + Negative Sentiment Ratio × 20
```

Only processed feedback belonging to actionable categories contributes to the ranking.

Praise and Other categories are excluded.

This approach makes prioritization reproducible, explainable, and independent of generative AI variability.

## 11. Retrieval-Augmented Generation Architecture

The AI Copilot supports three question routes.

```mermaid
flowchart TD
    A[User Question] --> B[Validate Question]
    B --> C[Question Router]
    C --> D[Semantic Retrieval]
    C --> E[Priority Rankings]
    C --> F[Global Metrics]
    D --> G[Generate Question Embedding]
    G --> H[Vector Similarity Search]
    H --> I{Relevant Evidence?}
    I -->|No| J[Insufficient Evidence Response]
    I -->|Yes| K[Prepare Evidence Context]
    K --> L[Generate Grounded Answer]
    L --> M[Validate Answer and Citations]
    E --> N[Query Prioritization View]
    F --> O[Query Product Overview]
    N --> P[Deterministic Response]
    O --> P
    M --> Q[Return Copilot Response]
    J --> Q
    P --> Q
```

### Semantic Route

Used for questions about specific customer problems and feedback.

1. Validate the question.
2. Generate a 768-dimensional question embedding.
3. Retrieve up to five relevant processed feedback records.
4. Apply a cosine similarity threshold of 0.80.
5. Prepare the evidence context.
6. Generate a structured answer using retrieved evidence.
7. Validate feedback citations.
8. Return the answer and supporting sources.

### Priority Route

Used for questions about top issues and product priorities.

The backend queries the deterministic prioritization view without requiring generative AI.

### Global Metrics Route

Used for overall feedback counts, sentiment distribution, and processing metrics.

The backend retrieves actual database aggregates instead of asking an LLM to estimate numerical values.

### Retrieval Optimization

The retrieval threshold was increased from 0.60 to 0.80 after testing three representative queries.

| Metric              | Before | After |
| ------------------- | -----: | ----: |
| Retrieved records   |     15 |     4 |
| Relevant records    |      4 |     4 |
| Irrelevant records  |     11 |     0 |
| Retrieval precision |  26.7% |  100% |

All four known relevant records were retained across the tuning queries.

The retrieved context record count decreased by 73.3%.

These observations are limited to the tuning dataset and do not establish general retrieval accuracy or token-cost savings.

## 12. AI Guardrails

The Copilot uses multiple safeguards:

- Question validation.
- Similarity-based evidence filtering.
- Insufficient-evidence handling.
- Instructions to treat customer feedback as untrusted data.
- Structured AI response validation.
- Citation identifier validation.
- Restrictions against unsupported numerical claims.
- Distinction between observed symptoms and possible technical causes.

Citation validation confirms that cited identifiers belong to retrieved evidence. It does not independently establish that every generated claim is factually entailed by its cited source.

The current implementation is not a guarantee against all hallucinations or prompt injection attacks.

## 13. API Architecture

All production webhooks use header-based authentication.

| Method | Endpoint                 | Purpose                        |
| ------ | ------------------------ | ------------------------------ |
| GET    | /product-dashboard       | Dashboard overview             |
| GET    | /feedback-inbox          | Feedback records               |
| POST   | /feedback-ingestion      | Individual feedback submission |
| POST   | /bulk-feedback-ingestion | Bulk feedback submission       |
| POST   | /product-copilot         | AI-assisted product questions  |
| GET    | /processing-logs         | Processing error information   |

An additional GET webhook serves dashboard analytics. Its exact endpoint configuration is available in the exported Dashboard Analytics API workflow.

The frontend uses a local Vite proxy to forward requests to n8n and attach the backend authentication header.

The shared authentication key is configured through a local environment file rather than exposed as a frontend VITE-prefixed variable.

## 14. Error Handling and Recovery

```mermaid
flowchart TD
    A[AI Processing] --> B{Result}
    B -->|Valid| C[Save Structured Output]
    B -->|Invalid Output| D[Log Validation Error]
    B -->|API Failure or Rate Limit| E[Log API Error]
    D --> F[Mark Classification Record Failed]
    E --> G[Preserve Pending Classification State]
    G --> H[Retry Processing]
    H --> I[Complete Processing Pipeline]
    I --> J[Resolve Eligible Historical Errors]
```

Classification rate-limit failures preserve pending feedback for retry.

An error-resolution trigger updates eligible historical error logs after feedback has successfully completed processing, embedding, and cluster assignment.

Historical logs are retained for visibility.

## 15. Security Architecture

Security controls include:

- n8n-managed API credentials.
- Header-authenticated production webhooks.
- Local environment-based shared API authentication.
- Restricted PostgreSQL permissions.
- Row-Level Security on primary tables.
- Security-invoker database views.
- Restricted execution permissions on core database functions.
- Sanitized workflow exports.
- Git exclusion of private environment files.

### Security Boundaries

The current application is a local single-workspace prototype.

The shared webhook key is not a substitute for individual user authentication.

The local Vite proxy does not provide production-grade access control, and the application should not be publicly exposed without additional authentication, authorization, and deployment security.

## 16. Scalability and Technical Debt

| Current Limitation           | Proposed Improvement                           |
| ---------------------------- | ---------------------------------------------- |
| Local n8n execution          | Secure hosted orchestration                    |
| Shared API authentication    | Individual user authentication                 |
| Single workspace             | Multi-tenant database isolation                |
| Concurrent workflow risks    | Queue-based processing and idempotency         |
| Limited feedback retrieval   | Pagination and server-side filtering           |
| Fixed prioritization weights | Configurable scoring framework                 |
| Local conversation history   | Secure persistent conversation storage         |
| Limited evaluation dataset   | Independent regression and evaluation datasets |
| Large frontend bundle        | Route-level lazy loading and code splitting    |
| Free-tier AI quotas          | Configurable rate limits and retry scheduling  |

## 17. Deployment Status

The current architecture supports local execution using:

- React development server.
- Self-hosted local n8n.
- Supabase database.
- Google Gemini API.

The frontend production build has been verified successfully.

A public production deployment requires a secure backend proxy, hosted workflow execution, appropriate access controls, and further end-to-end testing.

The exported database and workflow installation process has not yet been independently verified on a fresh environment.

---

**Architecture Owner:** Prashant Sharma  
**Product:** SignalStack AI
