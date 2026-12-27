# Product Decisions, Trade-offs and Roadmap

## SignalStack AI

**Product Owner:** Prashant Sharma  
**Product Stage:** Functional MVP

## 1. Product Philosophy

SignalStack AI was built around three principles:

- Customer evidence should drive product decisions.
- AI should assist product managers rather than replace their judgment.
- Product intelligence should be transparent, measurable, and reliable.

The objective was not simply to build an AI chatbot, but to create a complete feedback-to-decision product workflow.

## 2. Key Product Decisions

### Decision 01 — Build a Product Intelligence Platform Instead of a Standalone Chatbot

**Problem:** A chatbot alone does not solve fragmented feedback, repetitive analysis, or inconsistent prioritization.

**Alternatives considered:**

- Standalone feedback chatbot.
- Traditional analytics dashboard.
- End-to-end product intelligence platform.

**Decision:** Combine feedback ingestion, classification, clustering, analytics, prioritization, and AI assistance in one workspace.

**Rationale:** Product managers need both structured insights and access to supporting customer evidence.

**Trade-off:** Greater implementation complexity compared with a standalone chatbot.

### Decision 02 — Focus on SaaS Product Teams

**Problem:** Building for every type of business would create broad and inconsistent requirements.

**Decision:** Focus the MVP on product managers and analysts working in startups and SaaS companies.

**Rationale:** These users frequently need to consolidate feedback, identify recurring issues, and justify roadmap decisions.

**Trade-off:** Industry-specific workflows and enterprise requirements remain outside the initial scope.

The target segment is a product hypothesis that requires customer discovery and validation.

### Decision 03 — Use n8n Instead of a Custom Backend

**Alternatives considered:**

- Custom Node.js backend.
- Python-based AI orchestration.
- Visual workflow orchestration using n8n.

**Decision:** Use self-hosted n8n for backend orchestration.

**Rationale:**

- Faster MVP development.
- Visual debugging and workflow inspection.
- Independent testing of processing stages.
- Reduced infrastructure development effort.
- Compatibility with a zero-budget constraint.

**Trade-off:** Complex concurrency management, automated testing, and production deployment require additional work.

### Decision 04 — Use PostgreSQL and pgvector

**Alternatives considered:**

- Separate relational and vector databases.
- Dedicated vector database.
- PostgreSQL with pgvector.

**Decision:** Use Supabase PostgreSQL with pgvector.

**Rationale:** Structured feedback, embeddings, cluster relationships, and analytics can be maintained within one database.

**Trade-off:** Larger datasets may require specialized vector indexes, query optimization, and infrastructure scaling.

### Decision 05 — Use Structured AI Classification

**Problem:** Free-form AI responses are difficult to validate and use in downstream workflows.

**Decision:** Require structured classification outputs with preserved feedback identifiers, predefined categories, sentiment labels, severity scores, and summaries.

**Rationale:** Structured outputs enable reliable storage, filtering, analytics, and automated validation.

**Observed result:** All 20 predefined classification cases passed the evaluated criteria.

**Trade-off:** Fixed categories may not capture every nuanced customer problem.

### Decision 06 — Batch AI Classification Requests

**Problem:** Individual classification requests consume request-based API quotas quickly.

**Alternatives considered:**

- One request per feedback record.
- Large batches.
- Small controlled batches.

**Decision:** Process up to five feedback records per classification request.

**Rationale:** Balance request efficiency, response size, validation complexity, and failure isolation.

**Observed result:** Five feedback records were classified using one API request instead of five, reducing classification request count by 80% for a full batch.

**Trade-off:** A malformed batch response can affect multiple records, requiring individual result validation.

### Decision 07 — Use Semantic Clustering Instead of Keyword Matching

**Problem:** Customers often describe the same issue using different words.

**Decision:** Generate vector embeddings and group feedback using semantic similarity.

**Rationale:** Semantic representations can identify related customer problems beyond exact keyword matches.

**Observed result:** Paraphrased PDF upload complaints, password reset complaints, and dark mode requests were grouped successfully.

**Trade-off:** Related but distinct problems can be overgrouped. Human review and better clustering evaluation are required.

### Decision 08 — Increase the Retrieval Similarity Threshold

**Problem:** The initial threshold of 0.60 retrieved unrelated feedback alongside relevant evidence.

**Decision:** Increase the threshold to 0.80.

**Observed results on three tuning queries:**

| Metric | Before | After |
|---|---:|---:|
| Relevant retrieved records | 4 | 4 |
| Irrelevant retrieved records | 11 | 0 |
| Retrieval precision | 26.7% | 100% |

**Rationale:** Reduce irrelevant context and enable appropriate insufficient-evidence responses.

**Trade-off:** A stricter threshold may exclude valid but less similar feedback.

The selected threshold requires independent validation before production use.

### Decision 09 — Use RAG Instead of Fine-Tuning

**Problem:** Product insights must reflect changing customer feedback and remain traceable to original evidence.

**Alternatives considered:**

- Direct LLM prompting without retrieval.
- Model fine-tuning.
- Retrieval-augmented generation.

**Decision:** Use retrieval-augmented generation for feedback-related questions.

**Rationale:**

- Retrieve current customer feedback.
- Preserve source traceability.
- Avoid model retraining when feedback changes.
- Enable insufficient-evidence handling.

**Trade-off:** Answer quality depends on retrieval quality, prompt design, and model behavior.

### Decision 10 — Route Exact Metrics Away From Generative AI

**Problem:** LLMs may generate inaccurate counts, percentages, and rankings.

**Decision:** Introduce separate semantic, priority, and global metrics routes.

| Question Type | Processing Approach |
|---|---|
| Customer complaints and problems | Semantic retrieval and grounded generation |
| Product priority rankings | Deterministic database queries |
| Global product metrics | Database aggregates |

**Rationale:** Use AI where interpretation is valuable and deterministic logic where numerical correctness matters.

**Trade-off:** Rule-based routing may misclassify ambiguous or multi-intent questions.

### Decision 11 — Use Transparent Product Prioritization

**Alternatives considered:**

- LLM-generated priority rankings.
- RICE scoring.
- Frequency-only ranking.
- Weighted customer feedback scoring.

**Decision:** Use a weighted deterministic model.

| Factor | Weight |
|---|---:|
| Severity | 50% |
| Relative frequency | 30% |
| Negative sentiment | 20% |

**Rationale:** The available feedback data supports these three factors without requiring invented reach, revenue, confidence, or effort estimates.

**Trade-off:** The model does not capture engineering effort, business value, or strategic alignment.

The weights are provisional product assumptions, not empirically optimized values.

### Decision 12 — Exclude Praise and Uncategorized Feedback From Issue Rankings

**Problem:** Positive feedback and unintelligible records can distort actionable issue rankings.

**Decision:** Exclude Praise and Other categories from the prioritization calculation while retaining them in the feedback database.

**Rationale:** Keep issue rankings focused on actionable product problems without deleting customer evidence.

**Trade-off:** Meaningful but uncategorized feedback may be overlooked. A future human review queue should address this limitation.

### Decision 13 — Prefer Insufficient-Evidence Responses Over Unsupported Answers

**Problem:** An AI-generated answer without relevant evidence may mislead product managers.

**Decision:** Return an insufficient-evidence response when retrieval does not produce suitable evidence.

**Rationale:** Product trust is more important than maximizing the number of answered questions.

**Trade-off:** Conservative retrieval and refusal behavior may reduce answer coverage.

### Decision 14 — Preserve Pending Records During Rate-Limit Failures

**Problem:** Free-tier API quotas can interrupt processing.

**Decision:** Log classification rate-limit errors while preserving feedback in a retryable pending state.

**Rationale:** Temporary service limitations should not permanently invalidate otherwise valid customer feedback.

**Observed result:** A pending record affected by quota exhaustion was successfully processed after quota availability returned.

**Trade-off:** Users may experience delayed insights until processing is retried.

### Decision 15 — Trigger Processing After Feedback Ingestion

**Alternatives considered:**

- Frequent scheduled polling.
- Synchronous processing during ingestion.
- Asynchronous event-triggered processing.

**Decision:** Trigger the master processing pipeline asynchronously after accepting feedback.

**Rationale:** Reduce unnecessary scheduled executions and avoid blocking ingestion responses while AI processing completes.

**Trade-off:** Concurrent submissions may trigger overlapping processing executions. A reliable job queue remains a future requirement.

### Decision 16 — Prioritize a Functional Local MVP Over Premature Public Deployment

**Problem:** Secure public deployment requires hosted backend execution, authentication, authorization, and operational monitoring.

**Decision:** Complete and evaluate the core product locally before introducing public deployment infrastructure.

**Rationale:** Avoid compromising security or product reliability merely to obtain a public demo URL.

**Trade-off:** Recruiters and evaluators need a configured local environment or recorded product demonstration until secure hosting is available.

## 3. MVP Scope Management

The MVP focused on completing the customer feedback-to-decision journey.

| Included in MVP | Deferred |
|---|---|
| Manual and CSV feedback ingestion | External feedback integrations |
| AI classification | Custom classification taxonomies |
| Semantic clustering | Human cluster merge and split |
| Product analytics | Advanced trend forecasting |
| Deterministic prioritization | Business impact and effort scoring |
| Evidence-backed Copilot | Multi-turn conversational reasoning |
| Processing logs | Automated operational alerting |
| Local conversation history | Cloud-synchronized conversations |
| Shared webhook authentication | Individual user authentication |
| Single workspace | Multi-tenant workspaces |

Features were deferred when they did not directly contribute to the core MVP outcome or required additional infrastructure.

## 4. Product Roadmap

### Phase 1 — Functional MVP

Status: Implemented locally.

- Feedback ingestion and validation.
- AI classification and embeddings.
- Semantic clustering.
- Product analytics and prioritization.
- Evidence-backed Copilot.
- Error monitoring and recovery handling.

### Phase 2 — Product and AI Validation

Goal: Establish whether the product delivers useful and trustworthy insights.

- Conduct customer discovery interviews.
- Run usability tests with product managers.
- Expand independent evaluation datasets.
- Introduce human feedback and correction mechanisms.
- Measure retrieval quality and answer usefulness.
- Instrument product adoption metrics.

### Phase 3 — Production Readiness

Goal: Make the platform securely accessible to multiple users.

- User authentication and authorization.
- Multi-tenant workspace isolation.
- Secure hosted backend and API proxy.
- Queue-based processing.
- Automated retries and idempotency.
- Monitoring and operational alerting.
- Pagination and frontend performance optimization.

### Phase 4 — Product Expansion

Goal: Extend product intelligence into existing product management workflows.

- Jira and Linear integrations.
- Customer support platform integrations.
- Configurable prioritization models.
- Customer segment and revenue-based analysis.
- Automated weekly product insight reports.
- Feedback closure and roadmap tracking.

## 5. Proposed Product Experiments

| Experiment | Hypothesis | Success Metric |
|---|---|---|
| Guided onboarding | Sample feedback helps users understand product value faster | Time to first actionable insight |
| Human cluster review | Manual corrections improve issue grouping quality | Cluster correction rate and purity |
| Configurable priority weights | Different teams require different prioritization models | Ranking usefulness |
| Copilot source visibility | Accessible citations improve trust | Answer usefulness and citation engagement |
| Weekly insight reports | Proactive insights encourage repeat usage | Weekly active teams |
| External integrations | Automated feedback ingestion reduces manual effort | Feedback ingestion frequency |

These experiments are proposed and have not yet been conducted.

## 6. Key Learnings

- Building an AI product requires more than integrating an LLM.
- Evaluation should influence product and architecture decisions.
- Deterministic systems remain important within AI-powered products.
- AI quality must be measured using clearly defined metrics.
- Evidence traceability improves the ability to inspect AI-generated insights.
- Operational constraints such as quotas and processing failures influence user experience.
- Product scope should prioritize customer outcomes over feature quantity.
- Technical feasibility does not establish product-market fit.

## 7. Product Success Criteria

Future product validation should establish whether SignalStack AI helps product teams:

- Reduce manual feedback analysis time.
- Identify recurring customer problems faster.
- Improve confidence in prioritization decisions.
- Increase the proportion of decisions supported by customer evidence.
- Revisit the product consistently as new feedback arrives.

These outcomes require real users, appropriate instrumentation, and controlled measurement.

## 8. Final Product Positioning

SignalStack AI is an independent AI Product Management portfolio project demonstrating the complete journey from product problem definition to functional implementation and controlled evaluation.

It combines product strategy, user experience, AI orchestration, database architecture, reliability, and measurable technical experimentation.

The current product is a functional local MVP, not a commercially validated or production-ready SaaS platform.

---

**Product Owner:** Prashant Sharma  
**Project:** SignalStack AI

Built for better product decisions.