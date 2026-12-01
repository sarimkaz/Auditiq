# AuditIQ — AI-Driven Financial Audit & Anomaly Detection Platform

**AuditIQ** is an end-to-end financial auditing and forensic analytics application combining a **FastAPI** Python backend with a **React** Single Page Application (SPA) frontend. It ingests tabular general ledgers (`.csv` and `.xlsx`), runs deterministic statistical and rule-based fraud checks, grounds compliance answers and executive audit memos in statutory standards via a **ChromaDB** RAG pipeline, caches reports in **SQLite**, and exports audit reports as **PDF** documents.

---

## System Architecture Overview

```text
+-------------------------------------------------------------------+
|                        React Frontend (:3000)                     |
|  UploadPanel | OverviewDashboard | BenfordsChart | FraudHeatmap   |
|  ExceptionQueue | VendorProfiles | AuditCopilot | AuditMemo       |
+---------------------------------+---------------------------------+
                                  | HTTP / REST (Axios)
                                  v
+-------------------------------------------------------------------+
|                      FastAPI Backend (:8000)                      |
|                                                                   |
|  [Ingestion] ---> utils/excel_parser.py (CSV/XLSX + Normalization)  |
|       |                                                           |
|       +---> utils/benfords_law.py (Leading-Digit Distribution)    |
|       +---> agents/anomaly_detector.py (Smurfing, Off-Hours, Dupes) |
|       +---> agents/risk_scorer.py (0-100 Score, Tiers, Exposure)   |
|       +---> rag/ + agents/memo_writer.py (ChromaDB + LLM Memo)    |
|       |                                                           |
|       +---> utils/db.py (Sanitization + SQLite Upsert: auditiq.db) |
|       +---> utils/pdf_generator.py (ReportLab Binary PDF Stream)  |
+-------------------------------------------------------------------+

```

---

## Repository Structure

```text
auditiq/
├── backend/
│   ├── agents/
│   │   ├── anomaly_detector.py     # Rule-based fraud & anomaly checks
│   │   ├── risk_scorer.py          # Weighted risk scoring, risk tiers & financial exposure
│   │   └── memo_writer.py          # LLM-generated audit exception memo writer
│   ├── rag/
│   │   ├── standards/              # Regulatory reference documents (e.g., ISA 240, ISA 315, CARO 2020)
│   │   ├── chroma_db/              # Persisted local ChromaDB vector embeddings
│   │   ├── load_standards.py       # Document chunking & vector indexing script
│   │   └── query_standards.py      # Vector similarity retrieval over standards
│   ├── utils/
│   │   ├── excel_parser.py         # Ledger loading, header cleanup & column heuristics
│   │   ├── benfords_law.py         # Expected vs. observed leading-digit analysis
│   │   ├── db.py                   # JSON sanitization & SQLite persistence helpers
│   │   └── pdf_generator.py        # ReportLab PDF compilation
│   ├── uploads/                    # Staged ledger files
│   ├── main.py                     # FastAPI routes & orchestration
│   ├── requirements.txt            # Backend Python dependencies
│   └── .env                        # Environment variables & API keys
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadPanel.jsx
│   │   │   ├── OverviewDashboard.jsx
│   │   │   ├── BenfordsChart.jsx
│   │   │   ├── FraudHeatmap.jsx
│   │   │   ├── ExceptionQueue.jsx
│   │   │   ├── VendorProfiles.jsx
│   │   │   ├── AuditCopilot.jsx
│   │   │   └── AuditMemo.jsx
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
└── README.md

```

---

## Key Capabilities

* **Ledger Ingestion & Data Quality:** Parses `.csv` and `.xlsx` ledgers, normalizes column headers, parses dates, auto-detects key ledger fields (amount, date, vendor), and calculates data completeness metrics.
* **Forensic & Rule-Based Detection:** Evaluates leading-digit distributions against **Benford's Law** and flags patterns such as split transactions (smurfing), weekend or off-hours activity, and duplicate references.
* **Risk Scoring & Triage:** Computes a `0–100` risk score, classifies exceptions into `HIGH`, `MEDIUM`, and `LOW` tiers, quantifies financial exposure, and lets reviewers filter and triage items in the `ExceptionQueue`.
* **RAG Compliance Copilot & Audit Memos:** Indexes statutory audit standards in **ChromaDB** to ground Copilot queries and generate structured exception memos referencing frameworks such as **ISA 240**, **ISA 315**, and **CARO 2020**.
* **Audit History & PDF Export:** Persists sanitized JSON reports in **SQLite** (`auditiq.db`) keyed by filename so past audits can be reloaded without re-running analysis, and exports downloadable **PDF** reports via **ReportLab**.

---

## Quick Start (Local Development)

### Prerequisites

* **Python** 3.10+ and `pip`
* **Node.js** and `npm`
* LLM API credentials configured in `backend/.env` (`OPENAI_API_KEY` and/or `GEMINI_API_KEY`)

### 1. Start the Backend (Terminal 1)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

```

Add your API keys to `backend/.env`, build the ChromaDB index once (or whenever standard documents change), and start Uvicorn:

```bash
python rag/load_standards.py
uvicorn main:app --reload --host 127.0.0.1 --port 8000

```

* API docs: `[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)`

### 2. Start the Frontend (Terminal 2)

```bash
cd frontend
npm install
npm start

```

* Web UI: `http://localhost:3000`

---

## Core API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/analyze` | Uploads a `.csv` or `.xlsx` ledger, runs analysis, saves to SQLite, and returns the audit report JSON |
| `GET` | `/history` | Returns saved audit summaries from SQLite |
| `GET` | `/history/{filename}` | Loads the full cached audit report for a specific filename |
| `POST` | `/copilot/query` | Queries regulatory standards (RAG) or active ledger context |
| `GET` | `/export/pdf/{filename}` | Streams a compiled ReportLab PDF report for download |

---

## Operational Notes

* **Keep Both Services Running for History:** Past audits are stored in SQLite on the backend (`auditiq.db`) and fetched via API, so the frontend requires the FastAPI backend to list or reload saved audits.
* **Single Virtual Environment:** Use one consistent Python virtual environment (`venv` or `.venv`) for installing packages, indexing RAG standards, and running Uvicorn so `ModuleNotFoundError` issues do not occur across commands.