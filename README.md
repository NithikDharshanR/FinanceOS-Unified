# FinanceOS Unified Platform (EFDMF)

> **Enterprise Financial Decision Making Platform**  
> Unified Single-Link Distribution: Frontend UI + 6-Layer Intelligence Backend in One Self-Contained Project.

---

## 📁 Unified Folder Structure

```
FinanceOS_Unified/
├── frontend/                     # React + Vite Enterprise UI
│   ├── src/
│   │   ├── components/Layout.jsx # Executive sidebar & header navigation
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx       # Overview & Company Health
│   │   │   ├── Copilot.jsx         # 14-Step Reasoning & CFO Decision Brief
│   │   │   ├── Alerts.jsx          # Proactive Risk Monitoring
│   │   │   ├── DigitalTwin.jsx     # Enterprise Digital Twin & What-If Simulator
│   │   │   ├── ErpCrmConsole.jsx   # Live AdventureWorks ERP & CRM Console
│   │   │   ├── History.jsx         # Reports & Decision History
│   │   │   ├── EvidenceView.jsx    # Full Traceable Evidence Trail (6/6 Verified)
│   │   │   ├── FullBrief.jsx       # Dedicated 6-Section CFO Decision Brief
│   │   │   ├── HelpSupport.jsx     # Help Center, FAQs & Support Ticket System
│   │   │   ├── PersonalChat.jsx    # Personal Intelligence Chat (Mode B)
│   │   │   └── ChatHistoryPage.jsx # Personal Chat Notes & Log
│   │   ├── api.js                # Dynamic single-link API client
│   │   ├── icons.jsx             # Clean SVG icons
│   │   └── index.css             # Pixel-matched design token styling
│   ├── dist/                     # Production compiled bundle (ready to serve)
│   └── package.json
│
├── backend/                      # 6-Layer Intelligence Backend (FastAPI + Python)
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py         # Unified configuration & data directory auto-resolver
│   │   │   ├── erp_crm_db.py     # SQLite + SQLAlchemy AdventureWorks ERP/CRM engine
│   │   │   ├── roles.py          # C-Suite role definitions & KPI extensions
│   │   │   ├── websocket_manager.py # Real-time WebSocket feed (/ws/live)
│   │   │   └── all_functions.py  # 30-Function Master Registry & Self-Audit Suite
│   │   ├── layer1_ingestion/     # F1-F3: Ingestion, schema validation & SHA-256 provenance
│   │   ├── layer2_knowledge_graph/ # F4-F7: FIBO ontology & in-memory graph engine
│   │   ├── layer3_digital_twin/  # F12-F13, F25: Digital Twin KPIs & SimPy what-if simulator
│   │   ├── layer4_analytics/     # F21-F24: Forecasting, anomaly/fraud & risk drivers
│   │   ├── layer5_agents/        # F14-F20: 6 Domain Agents (LangGraph pattern)
│   │   ├── layer6_copilot/       # F8-F11, F27-F30: Query router, Text2Cypher, 14-step chain
│   │   ├── api/routes/           # REST endpoints (/overview, /copilot, /digital-twin, /erp-crm, /functions...)
│   │   └── main.py               # Unified server entrypoint serving both UI and API
│   ├── data/
│   │   └── adventureworks_erp_crm.db # Pre-populated AdventureWorks SQLite ERP/CRM database
│   └── requirements.txt
│
├── docs/                         # Canonical design mockups (PNGs) & architecture PDFs
├── run.py                        # Single-command unified launcher
├── start.bat                     # Windows one-click double-clickable launcher
└── share_public_link.py          # Instant worldwide public HTTPS tunnel generator
```

---

## ⚙️ Prerequisites & Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r backend/requirements.txt
   ```
2. *(Optional, for frontend development)* **Install & rebuild React UI:**
   ```bash
   cd frontend
   npm install
   npm run build
   ```
   *(A pre-built production bundle is already included in `frontend/dist/` so you can launch immediately with `python run.py`.)*

---

## 🚀 How to Run (Single Link)

### Option 1: Double-Click (Windows)
Double-click `start.bat`.

### Option 2: Command Line
```bash
python run.py
```

The unified server will start on port `8000`:
- **Local Browser Link:** `http://localhost:8000/`
- **Share With Others on Same Wi-Fi / LAN:** `http://<your-local-ip>:8000/` (e.g. `http://192.168.1.5:8000/`)
- **API Documentation:** `http://localhost:8000/docs`
- **30-Function Self-Audit:** `http://localhost:8000/api/functions/verify-all`

---

## 🌍 How to Share a Public Link (Worldwide Internet Access)

To share with colleagues or clients anywhere in the world on any device:
```bash
python share_public_link.py
```
This generates an instant public HTTPS URL (e.g. `https://calm-emus-yawn.loca.lt`) that connects securely to your live FinanceOS platform.

---

## ✅ Verified Features (100% PDF Compliance)

1. **All 8 Executive Screens:**
   - Overview (Dashboard KPIs & active alerts)
   - Executive Copilot (Natural language queries, 14-step reasoning, Text2Cypher, approval gate)
   - Proactive Alerts (Acknowledging and dismissing risk signals)
   - Digital Twin (Live operational state + what-if discrete simulation: +15d DSO, Top 2 supplier loss)
   - Reports & History (Searchable decision archives)
   - Full Evidence Trail (6 of 6 verified deterministic source records)
   - Dedicated Full Decision Brief (6 numbered executive sections)
   - Help & Support (Interactive FAQ accordion & support ticket submission)

2. **All 30 Master Functions (27 Auto + 2 User + 1 Human-in-Loop):**
   - Verified 100% operational via `/api/functions/verify-all`.
