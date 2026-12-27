# Installation and Setup Guide

## SignalStack AI

This guide explains how to configure and run SignalStack AI in a local development environment.

The project was developed using free-tier services and locally hosted workflow orchestration.

## 1. Prerequisites

| Requirement | Development Environment |
|---|---|
| Operating System | Windows |
| Node.js | v24.24.0 |
| npm | v10.2.5 |
| n8n | v2.50.20 |
| Git | Required |
| Supabase | Free-tier project |
| Google Gemini | API access with available quota |
| Code Editor | Visual Studio Code recommended |
| API Testing | Postman optional |

## 2. Clone the Repository

```bash
git clone https://github.com/PrashantSharmaIt/signalstack-ai.git
cd signalstack-ai
```

## 3. Configure Supabase

1. Visit https://supabase.com.
2. Create an account and a new project.
3. Open the SQL Editor.
4. Follow the installation instructions in `database/INSTALL.md`.

The database directory contains:

```text
database/
├── schema.sql
├── functions.sql
├── views.sql
├── security.sql
├── INSTALL.md
└── reference/
```

The SQL files configure the database schema, vector support, database functions, analytics views, and security permissions.

The reference directory contains exported database metadata for inspection and comparison.

### Database Verification

After installation, verify the primary tables:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN (
    'feedback',
    'feedback_clusters',
    'error_logs'
);
```

Verify that the pgvector extension is installed:

```sql
SELECT extname, extversion
FROM pg_extension
WHERE extname = 'vector';
```

Verify the application views:

```sql
SELECT table_name
FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;
```

Expected application views:

- cluster_prioritization
- daily_feedback_activity
- feedback_category_breakdown
- feedback_source_breakdown
- product_area_breakdown
- product_overview

### Supabase Credentials

Obtain the project URL and server-side secret key from the Supabase project settings.

The secret key must only be used in trusted backend workflows.

Never place it in frontend source code, public environment files, screenshots, or GitHub commits.

## 4. Configure Google Gemini

1. Visit https://aistudio.google.com.
2. Sign in with a Google account.
3. Create a Gemini API key.
4. Verify model availability and free-tier quota.

The original development environment used:

- Classification and grounded answer generation: `gemini-3-flash-preview`.
- Semantic question embeddings: `gemini-embedding-001`.
- Embedding dimensions: 768.

Verify the embedding configuration in the exported workflow before changing models.

Model availability and free-tier limits may change. Classification and answer generation require a compatible model capable of returning structured JSON.

If the embedding model changes, existing feedback embeddings and cluster centroids may need to be regenerated.

## 5. Start n8n

Open a terminal and run:

```bash
npx n8n@2.50.20
```

Open the local n8n editor:

```text
http://localhost:5678
```

Complete the initial account setup if prompted.

Keep this terminal running while using SignalStack AI.

n8n stores local configuration and workflow data in its user data directory. Back up this directory securely before upgrades or major changes.

Do not commit the n8n data directory to GitHub because it may contain credentials and execution data.

## 6. Configure n8n Credentials

Create the following credentials inside n8n.

### Supabase Header Authentication

| Field | Value |
|---|---|
| Credential Name | SignalStack Supabase |
| Credential Type | Header Auth |
| Header Name | apikey |
| Header Value | Your Supabase server-side secret key |

### Gemini Credentials

Configure Google Gemini credentials using your Gemini API key.

The exported workflows use Gemini model nodes and HTTP requests. Configure the appropriate Gemini credential type for model nodes and header authentication for direct API requests.

For Gemini HTTP requests:

| Field | Value |
|---|---|
| Credential Type | Header Auth |
| Header Name | x-goog-api-key |
| Header Value | Your Gemini API key |

### SignalStack Webhook Authentication

Generate a random shared authentication key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create an n8n credential:

| Field | Value |
|---|---|
| Credential Name | SignalStack API Auth |
| Credential Type | Header Auth |
| Header Name | X-SignalStack-Key |
| Header Value | Your generated random key |

This key must match the frontend local proxy configuration.

Do not reuse your Supabase or Gemini API key as the SignalStack webhook key.

## 7. Import n8n Workflows

Import the JSON files from the `workflows/` directory using the n8n workflow import interface.

Recommended import order:

```text
01-feedback-processing.json
02-embedding-pipeline.json
03-feedback-clustering.json
04-master-processing-pipeline.json
05-feedback-ingestion-api.json
06-bulk-feedback-ingestion-api.json
07-product-dashboard-api.json
08-feedback-inbox-api.json
09-product-intelligence-copilot.json
10-processing-logs-api.json
11-dashboard-analytics-api.json
```

### Required Configuration After Import

For each workflow:

1. Replace the original Supabase project URL with your own project URL.
2. Reconnect the appropriate n8n credentials.
3. Verify Gemini model availability.
4. Inspect HTTP request configurations.
5. Save the workflow.

Imported credential references and workflow identifiers may not match your local n8n installation.

### Reconnect Sub-Workflows

Open the Master Processing Pipeline and reconnect:

| Node | Target Workflow |
|---|---|
| Run Feedback Processing | Feedback Processing |
| Run Embedding Pipeline | Embedding Pipeline |
| Run Semantic Clustering | Feedback Clustering |

Reconnect the master processing trigger inside both ingestion workflows.

Verify that the master pipeline waits for each processing stage to finish before starting the next stage.

The ingestion APIs should trigger the master pipeline asynchronously after returning their ingestion response.

### Publish Workflows

Publish the 11 production workflows after configuration.

The classification evaluation workflow should remain unpublished and be executed manually when needed.

Use production webhook URLs rather than temporary webhook-test URLs for the frontend.

## 8. Configure the Frontend

Open a second terminal from the repository root.

```bash
cd frontend
npm ci
```

Create a local environment file using the provided template.

Windows Command Prompt:

```cmd
copy .env.example .env.local
```

macOS or Linux:

```bash
cp .env.example .env.local
```

Open `.env.local` and configure:

```env
SIGNALSTACK_API_KEY=your_generated_api_key
```

Replace the placeholder with the actual key created for the SignalStack API Auth credential.

The `.env.example` file must retain its placeholder value.

Do not commit `.env.local`.

### Local API Proxy

The Vite development server forwards frontend API requests to:

```text
http://localhost:5678/webhook
```

The proxy attaches the `X-SignalStack-Key` authentication header.

The frontend does not require direct access to Supabase or Gemini credentials.

If n8n runs on a different port or host, update the local proxy target in `frontend/vite.config.js`.

## 9. Run the Application

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

Both the n8n backend and frontend development server must remain running.

### Running Services

| Service | Address |
|---|---|
| React Frontend | http://localhost:5173 |
| n8n Backend | http://localhost:5678 |
| Supabase | Your hosted project URL |
| Gemini | Google AI API |

## 10. API Verification

Use Postman or another HTTP client to test the production webhooks.

Configure the following request header:

```text
X-SignalStack-Key: YOUR_GENERATED_KEY
```

### Dashboard API

```http
GET http://localhost:5678/webhook/product-dashboard
```

Expected result: a successful JSON response containing product metrics, priorities, and clusters.

A newly configured database may return empty metrics and lists until feedback is processed.

### Feedback Ingestion API

```http
POST http://localhost:5678/webhook/feedback-ingestion
Content-Type: application/json
```

Example request:

```json
{
  "customer_name": "Demo Customer",
  "source": "support",
  "raw_feedback": "The application crashes whenever I upload a PDF document."
}
```

Expected result:

- Feedback is accepted.
- A new database record is created.
- The master processing pipeline is triggered.
- AI classification, embedding generation, and clustering run asynchronously.

### AI Copilot API

```http
POST http://localhost:5678/webhook/product-copilot
Content-Type: application/json
```

Example request:

```json
{
  "question": "What problems are customers reporting about PDF uploads?"
}
```

Run this test after relevant feedback has completed processing.

Expected result: an evidence-backed answer with valid feedback citations, or an insufficient-evidence response if relevant feedback is unavailable.

## 11. Import Sample Feedback

Create a CSV file with the following structure:

```csv
customer_name,source,raw_feedback
Demo User 1,support,The application crashes whenever I upload a PDF document.
Demo User 2,email,The password reset email never arrives.
Demo User 3,review,Please introduce dark mode for the dashboard.
Demo User 4,survey,Finding account settings requires too many clicks.
Demo User 5,review,The search feature helps me find information quickly.
```

Open the Import Feedback page and upload the CSV.

Review the validation preview before submitting.

Current bulk import limits:

- Maximum 20 feedback records per request.
- Maximum frontend CSV file size of 1 MB.
- Feedback text between 5 and 5,000 characters.
- Customer name up to 150 characters.

Wait for the processing pipeline to complete and refresh the dashboard.

## 12. Verify End-to-End Processing

Run the following query in the Supabase SQL Editor:

```sql
SELECT
    id,
    category,
    sentiment,
    severity,
    status,
    extensions.vector_dims(embedding) AS embedding_dimensions,
    cluster_id
FROM public.feedback
ORDER BY created_at DESC;
```

Successfully completed feedback should have:

- Status set to processed.
- Valid category and sentiment.
- Severity between 1 and 5.
- Embedding dimensions equal to 768.
- A non-null cluster identifier.

Verify cluster metrics:

```sql
SELECT
    cluster_name,
    feedback_count,
    average_severity
FROM public.feedback_clusters
ORDER BY feedback_count DESC;
```

Verify priority rankings:

```sql
SELECT *
FROM public.cluster_prioritization
ORDER BY priority_score DESC;
```

## 13. Run Classification Evaluation

The evaluation directory contains:

```text
evaluation/
├── classification_test_cases.csv
├── classification_evaluation_results.json
└── classification-evaluation-workflow.json
```

Import the evaluation workflow into n8n.

Reconnect the Gemini credential and verify the model configuration.

Execute the workflow manually.

The dataset contains 20 predefined synthetic classification cases. The workflow evaluates category, sentiment, severity range, output structure, and feedback ID preservation.

A full evaluation uses four batches of five records.

Check available Gemini quota before running the evaluation.

The included evaluation results represent the original development run. New runs may produce different results.

## 14. Build the Frontend

From the frontend directory:

```bash
npm run build
```

The production build is generated in:

```text
frontend/dist/
```

The original development build completed successfully.

A JavaScript chunk-size warning was observed. It is not a compilation failure, but bundle optimization remains a future improvement.

The generated dist directory is excluded from Git.

A successful frontend build does not establish that the full application can be deployed as a static website. The current API proxy is part of the Vite development server.

## 15. Troubleshooting

| Problem | Possible Cause | Recommended Action |
|---|---|---|
| Frontend cannot connect | n8n is not running | Start n8n and verify the proxy target |
| HTTP 403 | Authentication key mismatch | Verify webhook credential and local environment key |
| Webhook not found | Workflow unpublished or incorrect path | Publish workflow and verify production URL |
| Supabase request fails | Invalid credentials, URL, or permissions | Verify database configuration |
| Gemini HTTP 429 | API quota or rate limit exhausted | Wait for quota availability and retry processing |
| Feedback remains pending | Classification did not complete | Inspect processing logs and workflow executions |
| Missing embeddings | Embedding pipeline failure | Inspect model configuration and validation |
| Missing cluster assignment | Clustering workflow failure | Inspect matching function and workflow execution |
| Copilot has insufficient evidence | No sufficiently relevant feedback | Verify processed feedback and retrieval threshold |
| Duplicate feedback rejected | Exact matching record already exists | Inspect existing feedback before resubmitting |

## 16. Security Checklist

Before publishing repository changes:

- Confirm private environment files are ignored.
- Confirm the environment template contains placeholders only.
- Remove credentials and pinned customer data from workflow exports.
- Avoid committing n8n execution databases or backups.
- Review evaluation datasets for sensitive information.
- Verify database permissions and Row-Level Security.
- Keep backend credentials outside frontend source code.
- Avoid publicly exposing the local development proxy.

## 17. Deployment Limitations

SignalStack AI currently operates as a local functional MVP.

Public deployment requires additional infrastructure and security work:

- Hosted n8n execution.
- A secure server-side API proxy.
- User authentication and authorization.
- Appropriate production environment variables.
- Reliable asynchronous processing.
- Monitoring and operational controls.

The original development environment was tested end to end. However, a complete fresh installation using only the exported repository files has not yet been independently verified.

Free-tier service availability, model availability, and API quotas may change.

---

**Maintainer:** Prashant Sharma  
**Project:** SignalStack AI