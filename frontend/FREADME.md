# AuditIQ — Frontend Dashboard

The React-based Single Page Application (SPA) for **AuditIQ**, an AI-driven financial audit and anomaly detection platform. The frontend provides interactive data visualizations, stateful exception triage workflows, dual-mode RAG compliance querying, and automated PDF audit report exports.

---

## Tech Stack

* **Framework:** React (Create React App / `react-scripts`)
* **Styling:** Tailwind CSS
* **Data Visualization:** Recharts (`BarChart`, `PieChart`, `ResponsiveContainer`)
* **HTTP Client:** Axios
* **State Management:** React Hooks (`useState`, `useEffect`, `useRef`) with centralized prop drilling

---

## Project Structure

```text
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── UploadPanel.jsx         # File dropzone (.csv/.xlsx) & SQLite history loader
│   │   ├── OverviewDashboard.jsx   # Executive KPIs, data quality score & risk breakdown
│   │   ├── BenfordsChart.jsx       # Benford's Law expected vs. observed digit analysis
│   │   ├── FraudHeatmap.jsx        # Temporal & behavioral anomaly heatmap (off-hours/weekends)
│   │   ├── ExceptionQueue.jsx      # Filterable, stateful audit flag triage table
│   │   ├── VendorProfiles.jsx      # Vendor-level risk concentration & split-payment tracking
│   │   ├── AuditCopilot.jsx        # Dual-mode AI chat (RAG Standards + Ledger Query)
│   │   └── AuditMemo.jsx           # LLM-generated audit memo viewer & PDF binary downloader
│   ├── App.jsx                     # Root layout, navigation tabs, header badges & global state
│   ├── index.js                    # Application entry point
│   └── index.css                   # Tailwind base imports & custom scrollbars
├── package.json
└── tailwind.config.js

```

---

## Core Features & Component Breakdown

### 1. Centralized State Management (`App.jsx`)

* **Single Source of Truth:** `App.jsx` maintains the root `auditData` object and `activeTab` navigation state.
* **Instant Synchronization:** Uploading a new ledger or loading a past report from history updates `auditData` at the root level, immediately re-rendering all sibling analytics tabs without page reloads.
* **Persistent Risk Header:** Displays the active ledger filename alongside live `HIGH`, `MEDIUM`, and `LOW` risk counter badges across all views.

### 2. Ledger Ingestion & History (`UploadPanel.jsx`)

* Packages `.csv` or `.xlsx` files into `multipart/form-data` payloads and posts them to `POST /analyze`.
* Fetches lightweight metadata summaries from `GET /history` to populate previously saved audits from SQLite (`auditiq.db`) and loads full cached JSON payloads via `GET /history/{filename}`.

### 3. Forensic Visualizations (`OverviewDashboard.jsx`, `BenfordsChart.jsx`, `FraudHeatmap.jsx`)

* **Overview Analytics:** Displays total financial exposure, overall risk score (0–100), data completeness metrics, and a Recharts `PieChart` of exception tiers.
* **Benford's Law Distribution:** Renders a side-by-side `BarChart` comparing expected logarithmic leading-digit frequencies ($1$–$9$) against observed ledger frequencies to highlight statistical manipulation.
* **Behavioral Heatmap:** Visualizes weekend transactions, off-hours postings, and threshold-splitting patterns.

### 4. Stateful Exception Triage (`ExceptionQueue.jsx`)

* Supports real-time severity filtering (`ALL`, `HIGH`, `MEDIUM`, `LOW`).
* Maintains local tracking dictionaries (`actions`, `notes`) so auditors can mark exceptions as **Reviewed**, **Escalated**, or **Dismissed**, dynamically updating resolution progress bars.

### 5. Dual-Mode AI Copilot (`AuditCopilot.jsx`)

* **Standards Mode (RAG):** Queries vector embeddings in ChromaDB grounded in statutory frameworks (**ISA 240**, **ISA 315**, **CARO 2020**).
* **Ledger Mode:** Answers natural-language questions against the active dataset's anomalies and vendor metrics.
* Includes auto-scrolling chat containers (`useRef` + `useEffect`) and quick-prompt presets.

### 6. Executive Memo & PDF Export (`AuditMemo.jsx`)

* Renders the structured AI-generated audit exception memo.
* Requests binary PDF streams from `GET /export/pdf/{filename}`, converts the response into a temporary local object URL (`window.URL.createObjectURL`), triggers a browser download, and revokes the memory blob.

---

## Getting Started

### Prerequisites

* **Node.js** (v16 or higher) and **npm**
* **AuditIQ FastAPI Backend** running locally on `[http://127.0.0.1:8000](http://127.0.0.1:8000)`

### Installation & Local Development

1. Navigate to the frontend directory:
```bash
cd frontend

```


2. Install dependencies:
```bash
npm install

```


3. Start the development server:
```bash
npm start

```


4. Open **`http://localhost:3000`** in your browser.

---

## Backend API Endpoints Consumed

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/analyze` | Uploads `.csv`/`.xlsx` ledger and receives full sanitized audit JSON |
| `GET` | `/history` | Fetches metadata list of past audits stored in SQLite |
| `GET` | `/history/{filename}` | Retrieves cached JSON payload for a previously analyzed file |
| `POST` | `/copilot/query` | Sends user prompt + mode toggle to RAG/LLM backend |
| `GET` | `/export/pdf/{filename}` | Streams compiled ReportLab PDF report as a downloadable blob |

---

## Production Build

To generate an optimized static bundle for deployment:

```bash
npm run build

```