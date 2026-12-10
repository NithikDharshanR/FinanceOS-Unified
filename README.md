# FinanceOS Unified Platform (EFDMF)

> **Enterprise Financial Decision Making Platform (`v2.4.1`)**  
> Single-link distribution uniting a React + Vite executive workspace with a 6-layer FastAPI intelligence backend, FIBO Knowledge Graph, SimPy 4.1.2 Enterprise Digital Twin, real-time WebSocket feed, and a pre-populated AdventureWorks SQLite ERP/CRM database.

---

## Visual Overview

| Overview & Priority Indicators | Executive Copilot & Decision Brief |
| :---: | :---: |
| ![Overview Dashboard](docs/Home%20dashboard.png) | ![Executive Copilot](docs/Executive%20copilot.png) |

| Enterprise Digital Twin | Full Traceable Evidence Trail |
| :---: | :---: |
| ![Enterprise Digital Twin](docs/Digital%20twin.png) | ![Full Evidence Trail](docs/Full%20evidence%20view.png) |

| Proactive Alerts & Notifications | Reports & Decision History |
| :---: | :---: |
| ![Alerts & Notifications](docs/Alerts%20%26%20notifications.png) | ![Reports & History](docs/Reports%20%26%20history.png) |

---

## Key Capabilities

### 1. Dual Work Modes & Real-Time Sync
- **Decision Hub (Shared Workspace):** Collaborative executive workspace covering Overview, Executive Copilot, Alerts, Enterprise Digital Twin, Live ERP & CRM Console, and Reports & History.
- **Personal Chat (Private Workspace):** Isolated private intelligence thread (`PersonalChat.jsx` + `ChatHistoryPage.jsx`) persisted to `personal_chat_logs` with private notes and optional one-click promotion to a shared Decision Brief.
- **WebSocket Live Feed (`/ws/live`):** Pushes real-time alerts, Digital Twin state updates, and personal chat updates without page reloads.

### 2. 7 Role-Tailored C-Suite Personas
Switching roles dynamically updates priority KPI cards, alert routing, suggested Copilot questions, Decision Brief sections, and Digital Twin scenarios:

| Role | Title | Primary Focus |
| :--- | :--- | :--- |
| **CEO** | Chief Executive Officer | Enterprise performance, EBITDA (`$18.4M`), market share (`12.3%`), headcount (`1,284`) |
| **CFO** | Chief Financial Officer *(Default)* | Cash position (`$2.3M`), DSO (`61 days`), gross margin (`39.9%`), AR aging (`$892K`), vendor risk |
| **COO** | Chief Operating Officer | Inventory (`$1.1M`), production efficiency (`78.4%`), lead time variance, open work orders |
| **CTO** | Chief Technology Officer | System uptime (`99.97%`), security incidents (`2`), p99 API latency (`24ms`), AI/DT fidelity (`91.4%` / `94.2%`) |
| **CPO** | Chief Product Officer | Product revenue mix (`Bikes 62%`), customer satisfaction (`4.2/5`), market share, inventory |
| **CRO** | Chief Risk Officer | Vendor risk (`High`), fraud anomalies (`3 flagged`), SOX compliance (`98.1%`), open audit items (`4`) |
| **BOARD** | Board Member | Governance, strategic oversight, EBITDA, compliance, executive decisions |

### 3. 6-Layer Intelligence Backend & 30-Function Master Registry
The backend (`backend/app/`) implements a 6-layer pipeline with **30 master operations (`F1`–`F30`) + 1 Human-in-the-Loop (`HIL`) safety gate**, auditable live via `GET /api/functions/verify-all`:

1. **Layer 1 — Ingestion & Governance (`layer1_ingestion/`):** Loads AdventureWorks tables, enforces schema integrity checks, and issues SHA-256 provenance badges (`F1`–`F3`).
2. **Layer 2 — Knowledge Graph (`layer2_knowledge_graph/`):** Extracts entities and relations aligned to FIBO ontology into an in-memory graph engine (`F4`–`F7`), inspectable via `/api/graph/subgraph` and `/api/graph/node/{node_id}`.
3. **Layer 3 — Enterprise Digital Twin & SimPy Simulator (`layer3_digital_twin/`):** Mirrors 6 live enterprise domains (Financial, Operational, Supply Chain Causal Topology, HR & Workforce, Customer & CRM, Compliance/Tax/Fraud) and runs SimPy 4.1.2 discrete-event stress tests (`+5/+10/+15` day collection extensions, supplier loss, revenue shock, headcount reduction, pricing, APAC expansion, regulatory breach) (`F12`–`F13`, `F25`).
4. **Layer 4 — Predictive Analytics & Anomaly Detection (`layer4_analytics/`):** 90-day cash forecasting, TreeSHAP feature attribution, multi-hop root cause traversal, and anomaly/fraud risk scoring (`F21`–`F24`).
5. **Layer 5 — Multi-Agent Orchestration (`layer5_agents/`):** Coordinates specialist agents across Procurement, Finance/Treasury, Tax, Forecasting, Accounting, Audit, and Risk (`F14`–`F20`).
6. **Layer 6 — Executive Copilot & Decision Briefs (`layer6_copilot/`):** Routes queries, generates Text2Cypher queries, produces a traceable **14-step reasoning chain**, verifies **6/6 deterministic source records**, and generates a **6-section Decision Brief** guarded by explicit **Human-in-the-Loop approval** (`Approve`, `Modify`, `Reject`) (`F8`–`F11`, `F27`–`F30`, `HIL`). *(Supports optional local Ollama models via `OLLAMA_BASE_URL` with automatic graceful fallback.)*

### 4. Pre-Populated AdventureWorks ERP & CRM Database
Ships ready to run with `backend/data/adventureworks_erp_crm.db` (**27 SQLite tables** via SQLAlchemy, **243,192 preloaded analytical records** across 11 core AdventureWorks tables):

| Table | Rows | Columns |
| :--- | ---: | ---: |
| `SalesOrderDetail` | 121,317 | 11 |
| `WorkOrder` | 72,591 | 10 |
| `SalesOrderHeader` | 31,465 | 26 |
| `PurchaseOrderDetail` | 8,845 | 11 |
| `PurchaseOrderHeader` | 4,012 | 13 |
| `BillOfMaterials` | 2,679 | 9 |
| `ProductInventory` | 1,069 | 7 |
| `Product` | 504 | 25 |
| `EmployeePayHistory` | 316 | 5 |
| `Employee` | 290 | 16 |
| `Vendor` | 104 | 8 |

In the **Live ERP & CRM Console**, executives can inspect all 27 SQLite tables, create live Purchase Orders and CRM Opportunities (persisted to SQLite and broadcast over WebSocket), and monitor the live ERP/CRM audit stream.

---

## Screens Included (11 Views)

1. **Overview (`Dashboard.jsx`)** — C-Suite priority KPIs, ERP/CRM sync banner, Copilot quick prompt, and attention list
2. **Executive Copilot (`Copilot.jsx`)** — Natural language Q&A, 14-step reasoning modal, evidence sidebar, 90-day trajectory chart, and HITL controls
3. **Alerts & Notifications (`Alerts.jsx`)** — Filterable risk monitor (`Critical` / `Warning` / `Info`), agent filter, live alert simulation, acknowledge/dismiss actions
4. **Enterprise Digital Twin (`DigitalTwin.jsx`)** — 6-domain virtual twin + SimPy cash/supply-chain simulator + multi-domain Enterprise DT v2.0 stress tests
5. **Live ERP & CRM Console (`ErpCrmConsole.jsx`)** — SQLite table inspector, live PO & CRM deal creation, pipeline & audit stream
6. **Reports & History (`History.jsx`)** — Searchable brief archive (`Approved`, `Rejected`, `Noted`, `Pending`) with CSV audit export
7. **Full Decision Brief (`FullBrief.jsx`)** — Dedicated 6-section brief with timeline and executive approval panel
8. **Full Evidence View (`EvidenceView.jsx`)** — 6/6 deterministic source record audit + SHA-256 Provenance Certificate modal
9. **Personal Intelligence Chat (`PersonalChat.jsx`)** — Private query mode with Knowledge Graph inspector drawer
10. **Personal Chat Notes & Log (`ChatHistoryPage.jsx`)** — Searchable private chat log with note editing and promotion to shared briefs
11. **Help & Support (`HelpSupport.jsx`)** — Documentation cards, 6-item FAQ accordion, and SLA-tiered support ticket submission

---

## Project Structure

```text
FinanceOS_Unified/
├── backend/
│   ├── app/
│   │   ├── api/routes/            # REST endpoints (dashboard, alerts, digital_twin, copilot, erp_crm, evidence, functions, help, history)
│   │   ├── core/                  # config.py, erp_crm_db.py, roles.py, websocket_manager.py, all_functions.py
│   │   ├── layer1_ingestion/      # Ingestion, schema checks & SHA-256 provenance
│   │   ├── layer2_knowledge_graph/# FIBO ontology & in-memory graph engine
│   │   ├── layer3_digital_twin/   # 6-domain twin state & SimPy discrete-event simulator
│   │   ├── layer4_analytics/      # Forecasting, fraud detection & risk attribution
│   │   ├── layer5_agents/         # Multi-agent orchestration & neural-symbolic checks
│   │   ├── layer6_copilot/        # Query router, Text2Cypher, 14-step chain & brief generator
│   │   └── main.py                # Unified FastAPI + static SPA + WebSocket entrypoint
│   ├── data/
│   │   └── adventureworks_erp_crm.db
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/Layout.jsx
│   │   ├── context/AppContext.jsx
│   │   └── pages/                 # 11 React views
│   ├── dist/                      # Pre-built production bundle served by FastAPI
│   └── package.json
├── docs/                          # UI design mockups (PNG & PDF)
├── run.py                         # Single-command launcher (port 8000)
├── start.bat                      # Windows one-click launcher
└── share_public_link.py           # Public HTTPS tunnel via localtunnel
```

---

## Quick Start

### 1. Install Python Dependencies
```bash
pip install -r backend/requirements.txt
```

### 2. Run the Unified Platform
- **Windows (Double-click):** `start.bat`
- **Command Line:**
  ```bash
  python run.py
  ```

Once running on port `8000` (configurable via `PORT` environment variable):
- **Web Application:** `http://localhost:8000/`
- **Interactive API Docs (Swagger):** `http://localhost:8000/docs`
- **Health & DB Status:** `http://localhost:8000/api/health`
- **30-Function Self-Audit:** `http://localhost:8000/api/functions/verify-all`
- **WebSocket Feed:** `ws://localhost:8000/ws/live`

### 3. Optional: Public HTTPS Sharing & Frontend Development
- **Share externally via Localtunnel:**
  ```bash
  python share_public_link.py
  ```
- **Rebuild the React frontend (optional — `frontend/dist/` is pre-built):**
  ```bash
  cd frontend
  npm install
  npm run build
  ```
- **Optional Ollama Environment Variables:**
  `OLLAMA_BASE_URL` (default `http://localhost:11434`), `OLLAMA_ROUTER_MODEL` (`llama3.2:3b`), `OLLAMA_REASONING_MODEL` (`deepseek-r1:7b`), `OLLAMA_CYPHER_MODEL` (`qwen3:8b`).
