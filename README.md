# AuditIQ — AI-Driven Financial Audit, Forensic Analytics & Regulatory RAG Platform

**AuditIQ** is a full-stack financial auditing and forensic anomaly detection application built with a **FastAPI** Python backend and a **React** Single Page Application (SPA) frontend. It ingests tabular general ledgers (`.csv` and `.xlsx`), runs deterministic statistical and rule-based fraud checks, grounds compliance Q&A and executive audit memos in statutory standards via a **ChromaDB** Retrieval-Augmented Generation (RAG) pipeline, persists audit history in **SQLite**, and compiles downloadable **PDF** reports via **ReportLab**.

---

## Table of Contents

* [Purpose & Problem Statement](https://www.google.com/search?q=%23purpose--problem-statement)
* [Detailed Tech Stack](https://www.google.com/search?q=%23detailed-tech-stack)
* [System Architecture & Data Flow](https://www.google.com/search?q=%23system-architecture--data-flow)
* [Repository Structure](https://www.google.com/search?q=%23repository-structure)
* [Core Engines, Agents & Modules](https://www.google.com/search?q=%23core-engines-agents--modules)
* [Frontend Dashboard & Component Guide](https://www.google.com/search?q=%23frontend-dashboard--component-guide)
* [REST API Reference](https://www.google.com/search?q=%23rest-api-reference)
* [Local Setup & Execution Guide](https://www.google.com/search?q=%23local-setup--execution-guide)
* [Production Scaling & Enterprise Trade-Offs](https://www.google.com/search?q=%23production-scaling--enterprise-trade-offs)
* [Security, Environment & Git Hygiene](https://www.google.com/search?q=%23security-environment--git-hygiene)

---

## Purpose & Problem Statement

Manual ledger reviews and ad-hoc spreadsheet checks struggle to scale across high-volume financial ledgers and often miss subtle behavioral or statistical anomalies—such as round-number or leading-digit distortion, split transactions just below approval thresholds ("smurfing"), off-hours/weekend postings, or duplicate invoice entries. At the same time, generic LLMs used for audit commentary risk fabricating clause numbers or misstating regulatory obligations if not anchored to verified reference texts.

**AuditIQ** addresses these gaps by combining:

1. **Deterministic Forensic & Statistical Checks:** Objective rule-based detection and Benford's Law first-digit analysis that do not rely on guesswork.
2. **Risk Quantification & Triage:** Weighted risk scoring (`0–100`), severity tiering (`HIGH`, `MEDIUM`, `LOW`), financial exposure calculation, and stateful reviewer workflows.
3. **Standards-Grounded AI (RAG + LLM):** Semantic retrieval over statutory audit frameworks (such as **ISA 240**, **ISA 315**, and **CARO 2020**) stored in ChromaDB to ground Copilot responses and executive audit memos.
4. **Fast Local Persistence & Reporting:** SQLite caching (`auditiq.db`) keyed by filename to avoid redundant recomputation on repeat views, paired with on-demand binary PDF report generation.

---

## Detailed Tech Stack

### Backend & Forensic Pipeline

* **API Framework:** FastAPI with Uvicorn (`--reload` for local development) for asynchronous request handling, file uploads (`UploadFile`), and binary PDF streaming.
* **Tabular Data & Math:** Pandas, NumPy, and OpenPyXL for `.csv`/`.xlsx` ingestion, header normalization, date parsing, null/completeness scoring, and numerical array operations.
* **Vector Database & RAG:** ChromaDB for local vector persistence, paired with LangChain document loaders/splitters/vector stores and embeddings (`text-embedding-3-small`) over statutory reference documents.
* **LLM Integrations:** OpenAI and Google Gemini SDKs for generating structured executive audit memos and assisting with Copilot queries.
* **Persistence Layer:** Embedded SQLite (`auditiq.db`) storing sanitized JSON audit payloads and summary metadata.
* **Document Export:** ReportLab for programmatic server-side PDF report generation.

### Frontend Dashboard

* **UI Framework:** React (`react-scripts` / Create React App) with functional components and React Hooks (`useState`, `useEffect`, `useRef`).
* **Styling:** Tailwind CSS for utility-first layout, responsive grids, and status badges.
* **Data Visualizations:** Recharts (`BarChart`, `PieChart`, `ResponsiveContainer`) for interactive charts and responsive sizing.
* **Networking:** Axios for multipart ledger uploads, history retrieval, Copilot queries, and binary PDF blob downloads.

---

## System Architecture & Data Flow

```text
+-----------------------------------------------------------------------------+
|                        React Frontend (:3000)                               |
|  App.jsx (Global auditData & activeTab State, Persistent Risk Header)       |
|  ├── UploadPanel.jsx         ──▶ POST /analyze, GET /history, GET /history/{f}|
|  ├── OverviewDashboard.jsx   ──▶ KPIs, Completeness & Risk Tier PieChart    |
|  ├── BenfordsChart.jsx       ──▶ Expected vs. Observed Digit BarChart       |
|  ├── FraudHeatmap.jsx        ──▶ Temporal & Behavioral Anomaly Breakdown     |
|  ├── ExceptionQueue.jsx      ──▶ Severity Filtering & Reviewer State/Notes    |
|  ├── VendorProfiles.jsx      ──▶ Vendor Risk Concentration & Split Activity   |
|  ├── AuditCopilot.jsx        ──▶ Dual-Mode Chat (RAG Standards / Ledger)    |
|  └── AuditMemo.jsx           ──▶ Audit Memo View & GET /export/pdf/{f} Blob  |
+--------------------------------------+--------------------------------------+
                                       | HTTP / JSON / Blob (Axios)
                                       v
+-----------------------------------------------------------------------------+
|                        FastAPI Backend (:8000)                              |
|                                                                             |
|  1. Ingestion & Staging: main.py + utils/excel_parser.py (uploads/)         |
|  2. Statistical & Rule Engines:                                             |
|     ├── utils/benfords_law.py       (Leading-digit distribution & deviation)  |
|     ├── agents/anomaly_detector.py  (Smurfing, off-hours/weekends, dupes)   |
|     └── agents/risk_scorer.py       (0-100 score, tiers, exposure, top flags)|
|  3. Regulatory RAG & Memo Generation:                                       |
|     ├── rag/load_standards.py + rag/chroma_db/ (ISA 240, ISA 315, CARO 2020)|
|     ├── rag/query_standards.py      (Semantic similarity retrieval)           |
|     └── agents/memo_writer.py       (Grounded executive audit memo)         |
|  4. Sanitization & Persistence:                                             |
|     ├── sanitize_data() + utils/db.py (NaN/Inf/NumPy/Timestamp -> SQLite)   |
|     └── utils/pdf_generator.py      (ReportLab PDF byte stream)             |
+-----------------------------------------------------------------------------+

```

### End-to-End Upload Execution Flow

1. **Client Upload (`UploadPanel.jsx`):** User selects or drops a `.csv` or `.xlsx` file; the client wraps it in `FormData` and sends an HTTP `POST` request to `/analyze`.
2. **Staging & Parsing (`main.py`, `utils/excel_parser.py`):** FastAPI receives the `UploadFile`, stages it in `uploads/`, loads it into a Pandas DataFrame via `pd.read_csv()` or `pd.read_excel()`, normalizes column names, parses dates, computes data completeness, and auto-detects key ledger fields (amount, date, vendor).
3. **Forensic & Risk Execution (`utils/benfords_law.py`, `agents/`):** Computes Benford's Law leading-digit frequencies and deviations, runs rule-based anomaly checks (smurfing/threshold splitting, weekend/off-hours postings, duplicate invoices), calculates risk scores and financial exposure, and generates an executive audit memo using retrieved standards context.
4. **Sanitization & SQLite Upsert (`sanitize_data`, `utils/db.py`):** Recursively converts `NaN`/`Inf` floats, `pd.Timestamp` values, and NumPy scalars into JSON-safe primitives, then persists the report in `auditiq.db` using an `INSERT OR REPLACE` upsert keyed by filename.
5. **UI Hydration (`App.jsx`):** The sanitized JSON payload returns to the frontend, updates root `auditData` state, and re-renders all active analytics tabs and risk counters.

---

## Repository Structure

```text
auditiq/
├── .gitignore                      # Excludes venvs, .env, SQLite DB, Chroma store, build/node_modules
├── README.md                       # Root repository documentation
├── backend/
│   ├── agents/
│   │   ├── anomaly_detector.py     # Deterministic fraud & anomaly checks (smurfing, timing, dupes)
│   │   ├── risk_scorer.py          # Weighted 0-100 risk score, severity tiers & financial exposure
│   │   └── memo_writer.py          # LLM-backed executive audit memo generator
│   ├── rag/
│   │   ├── standards/              # Statutory reference texts (ISA 240, ISA 315, CARO 2020)
│   │   ├── chroma_db/              # Persisted local ChromaDB vector store (git-ignored)
│   │   ├── load_standards.py       # Chunks & embeds reference documents into ChromaDB
│   │   └── query_standards.py      # Retrieves relevant regulatory chunks for grounded prompts
│   ├── utils/
│   │   ├── excel_parser.py         # CSV/XLSX loading, header normalization & column heuristics
│   │   ├── benfords_law.py         # Expected vs. observed first-digit distribution & flags
│   │   ├── db.py                   # SQLite schema/init, history summary & full report upsert/fetch
│   │   └── pdf_generator.py        # ReportLab executive PDF report builder
│   ├── uploads/                    # Temporary uploaded ledger staging folder
│   ├── main.py                     # FastAPI app, CORS/routes, sanitize_data & orchestration
│   ├── requirements.txt            # Backend Python dependencies
│   └── .env.example                # Template for required environment variables
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── UploadPanel.jsx         # Ledger dropzone & saved SQLite history selector
    │   │   ├── OverviewDashboard.jsx   # Executive summary cards, data quality & risk pie chart
    │   │   ├── BenfordsChart.jsx       # Benford's Law expected vs. observed digit bar chart
    │   │   ├── FraudHeatmap.jsx        # Temporal/behavioral anomaly view (weekends/off-hours)
    │   │   ├── ExceptionQueue.jsx      # Filterable exception triage table with local actions/notes
    │   │   ├── VendorProfiles.jsx      # Vendor-level anomaly & exposure breakdown
    │   │   ├── AuditCopilot.jsx        # Dual-mode chat (RAG Compliance Standards + Ledger Q&A)
    │   │   └── AuditMemo.jsx           # Formatted audit memo viewer & PDF binary export trigger
    │   ├── App.jsx                     # Root state (auditData, activeTab), nav & header badges
    │   ├── index.js                    # React root entry point
    │   └── index.css                   # Tailwind imports & custom styling
    ├── package.json
    └── tailwind.config.js

```

---

## Core Engines, Agents & Modules

### 1. Ledger Ingestion & Normalization (`utils/excel_parser.py`)

* Reads `.csv` and `.xlsx` files into Pandas DataFrames.
* Standardizes column names (lowercase, trimmed whitespace, underscores) and parses date fields safely.
* Calculates a data quality/completeness score based on missing (`NaN`) values and uses column-name heuristics to identify transaction amounts, timestamps/dates, and vendor identifiers.

### 2. Benford's Law Engine (`utils/benfords_law.py`)

* Extracts the first significant digit (`1`–`9`) from valid transaction amounts.
* Compares observed digit proportions against Benford's logarithmic expectation, $\log_{10}(1 + 1/d)$, and highlights digits with notable deviations.

### 3. Anomaly Detection Agent (`agents/anomaly_detector.py`)

* Applies deterministic business and forensic rules across ledger rows, targeting patterns such as:
* **Threshold Splitting ("Smurfing"):** Multiple transactions clustered just below approval or reporting thresholds.
* **Off-Hours & Weekend Activity:** Postings occurring outside standard business hours or on weekends.
* **Duplicate Invoices / References:** Repeated invoice identifiers or matching transaction attributes warranting review.



### 4. Risk Scoring Agent (`agents/risk_scorer.py`)

* Aggregates detected anomalies and statistical signals into a normalized `0–100` risk score.
* Classifies exceptions into `HIGH`, `MEDIUM`, and `LOW` tiers, sums financial exposure across flagged items, and surfaces top priority findings.

### 5. Regulatory RAG & Memo Writer (`rag/load_standards.py`, `rag/query_standards.py`, `agents/memo_writer.py`)

* **Indexing (`load_standards.py`):** Loads statutory audit documents (covering standards such as **ISA 240**, **ISA 315**, and **CARO 2020**), splits them into text chunks, generates embeddings (`text-embedding-3-small`), and persists them in `rag/chroma_db`.
* **Retrieval (`query_standards.py`):** Performs semantic similarity search against ChromaDB to fetch relevant clauses for a given query or finding.
* **Memo Generation (`memo_writer.py`):** Combines structured audit metrics, flagged anomalies, and retrieved regulatory context into a prompt to produce an executive audit memo.

### 6. Data Sanitization, SQLite Cache & PDF Generator (`main.py`, `utils/db.py`, `utils/pdf_generator.py`)

* **`sanitize_data`:** Walks nested dictionaries and lists to replace `NaN`/`Inf` floats with `None` (`null` in JSON) and convert `pd.Timestamp` or NumPy scalars into native Python types before serialization.
* **SQLite Persistence (`utils/db.py`):** Stores full sanitized JSON reports in `auditiq.db` via `INSERT OR REPLACE` keyed by filename. `GET /history` returns lightweight metadata summaries for fast dropdown loading, while `GET /history/{filename}` returns the complete cached payload.
* **PDF Export (`utils/pdf_generator.py`):** Reads a saved report and builds a structured PDF in memory using ReportLab, streamed back to the client as `application/pdf`.

---

## Frontend Dashboard & Component Guide

* **`App.jsx`:** Centralizes `auditData` and `activeTab` state, renders top-level navigation and persistent `HIGH` / `MEDIUM` / `LOW` risk counters, and passes data down to feature tabs.
* **`UploadPanel.jsx`:** Handles `.csv`/`.xlsx` file selection and upload (`POST /analyze`) as well as loading prior audits from SQLite history (`GET /history` and `GET /history/{filename}`).
* **`OverviewDashboard.jsx`:** Summarizes key audit metrics, total financial exposure, risk score, data completeness, and a Recharts `PieChart` of risk tiers.
* **`BenfordsChart.jsx`:** Renders a Recharts `BarChart` comparing expected Benford digit distributions against actual ledger distributions.
* **`FraudHeatmap.jsx`:** Displays temporal and behavioral anomaly patterns such as off-hours and weekend activity.
* **`ExceptionQueue.jsx`:** Provides severity filtering (`ALL`, `HIGH`, `MEDIUM`, `LOW`) and local reviewer state (`actions`, `notes`) to mark items as reviewed, escalated, or dismissed while updating progress indicators.
* **`VendorProfiles.jsx`:** Highlights vendor-level transaction patterns, exposure, and anomaly concentration.
* **`AuditCopilot.jsx`:** Supports switching between **RAG Standards Search** (querying ChromaDB regulatory chunks) and **Ledger Data Query** (asking about active ledger findings), complete with auto-scroll (`useRef` + `useEffect`), loading states, and quick prompts.
* **`AuditMemo.jsx`:** Displays the generated executive audit memo and downloads the compiled PDF via `GET /export/pdf/{filename}` using a temporary object URL (`window.URL.createObjectURL`).

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/analyze` | Accepts a `.csv` or `.xlsx` file (`multipart/form-data`), runs parsing, Benford analysis, anomaly detection, risk scoring, memo generation, and sanitization, upserts into SQLite, and returns the audit JSON. |
| `GET` | `/history` | Returns lightweight summary metadata for saved audits stored in `auditiq.db`. |
| `GET` | `/history/{filename}` | Returns the full cached JSON report for the specified filename. |
| `POST` | `/copilot/query` | Processes a user question in either standards (RAG) or ledger mode and returns a grounded response. |
| `GET` | `/export/pdf/{filename}` | Generates and streams a ReportLab PDF report (`application/pdf`) for the specified audit. |

---

## Local Setup & Execution Guide

### Prerequisites

* **Python** 3.10+ and `pip`
* **Node.js** (v16+) and `npm`
* API keys configured in `backend/.env` (`OPENAI_API_KEY` and/or `GEMINI_API_KEY`)

### 1. Backend Setup & Run (Terminal 1)

```bash
cd backend
python -m venv venv
# Windows PowerShell:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt

```

Create `backend/.env` from `backend/.env.example` and add your API keys. Then index the compliance documents into ChromaDB (run once or whenever `rag/standards/` changes):

```bash
python rag/load_standards.py
uvicorn main:app --reload --host 127.0.0.1 --port 8000

```

* API & Swagger docs: `[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)`

### 2. Frontend Setup & Run (Terminal 2)

```bash
cd frontend
npm install
npm start

```

* Web dashboard: `http://localhost:3000`

> **Note:** Keep the FastAPI backend running alongside the frontend whenever you want to view or reload saved past audits from SQLite history.

---

## Production Scaling & Enterprise Trade-Offs

While the current architecture is designed for fast local execution and clear end-to-end modularity, scaling to high-volume multi-user enterprise workloads involves a few clear upgrades:

* **Asynchronous Job Queue & Object Storage:** Move large ledger parsing and LLM/RAG tasks off the synchronous request path into background workers (e.g., **Celery** + **Redis**) returning a `202 Accepted` job status, and store uploaded ledgers in cloud object storage (**AWS S3** / **GCS**) instead of local `uploads/` disk staging.
* **Transactional Database Upgrade:** Transition from embedded **SQLite** (`auditiq.db`) to **PostgreSQL** with connection pooling and `JSONB` indexing to support concurrent writes, multi-tenant isolation, and horizontal scaling.
* **Distributed Vector Search:** Scale local **ChromaDB** to a managed or cluster-backed vector store (such as **pgvector**, **Pinecone**, or **Milvus**) when indexing large volumes of enterprise policies and regulatory corpora under high concurrency.

---

## Security, Environment & Git Hygiene

* **Never commit secrets:** Keep `.env` files out of Git; use `backend/.env.example` as a template.
* **Keep local state ignored:** Ensure virtual environments (`venv/`, `.venv/`), `node_modules/`, `backend/auditiq.db`, and `backend/rag/chroma_db/` remain in `.gitignore` so local artifacts and generated indexes do not bloat the repository.

<img width="1600" height="789" alt="image" src="https://github.com/user-attachments/assets/7e2ea6dd-a99e-46dd-bfb5-79c628512f1a" />
<img width="1600" height="796" alt="image" src="https://github.com/user-attachments/assets/72f35532-1508-4752-9095-e9e373001d9c" />
<img width="1600" height="795" alt="image" src="https://github.com/user-attachments/assets/b8c5ced6-dfbf-4e20-9b83-faa51e43ac69" />
<img width="1600" height="792" alt="image" src="https://github.com/user-attachments/assets/76d2a8a5-27a2-475a-9e13-ee87f09848d3" />
<img width="1600" height="787" alt="image" src="https://github.com/user-attachments/assets/4b3667a3-6d2b-4746-8a9e-ce19a1ff9e71" />
<img width="1600" height="793" alt="image" src="https://github.com/user-attachments/assets/55a534ca-4eda-4869-afde-a3c96d25bfd3" />
<img width="1600" height="796" alt="image" src="https://github.com/user-attachments/assets/e8f6135a-9d22-4aaa-8f15-bf18cf85d02f" />
<img width="1600" height="800" alt="image" src="https://github.com/user-attachments/assets/0dc350b1-a641-4296-867d-30fb27c96b6d" />
<img width="1600" height="799" alt="image" src="https://github.com/user-attachments/assets/43070901-ca01-4c3e-8dbc-2db1d1729de5" />
<img width="1600" height="794" alt="image" src="https://github.com/user-attachments/assets/a75e4702-33c1-4ff5-b5bc-3988600e5845" />
<img width="1600" height="792" alt="image" src="https://github.com/user-attachments/assets/f1050ce3-8b56-4067-879f-60357db0b283" />
<img width="1600" height="795" alt="image" src="https://github.com/user-attachments/assets/788cfbfe-fc95-4fcb-a306-560fe86fafe2" />








