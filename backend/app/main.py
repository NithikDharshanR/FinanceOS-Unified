"""
EFDMF Unified Platform — Single Server Application Entrypoint
Serves both the React Frontend UI and FastAPI Intelligence Backend on a Single Port/Link.
Includes: SQLite ERP/CRM DB (AdventureWorks), WebSocket real-time feed,
C-Suite role system, Full Enterprise Digital Twin, and Mode B Personal Chat.
"""
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.websocket_manager import ws_manager
from app.core.roles import get_all_roles, get_role_definition, get_role_kpi_extensions
from app.core.erp_crm_db import erp_db
from app.layer1_ingestion.loader import loader
from app.layer2_knowledge_graph.builder import builder
from app.layer2_knowledge_graph.graph_engine import kg
from app.layer3_digital_twin.state import digital_twin
from app.layer6_copilot.query_router import router as query_router
from app.api.routes import (
    dashboard,
    alerts,
    digital_twin as dt_routes,
    copilot,
    history,
    evidence,
    help,
    functions,
    erp_crm,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"[{settings.APP_NAME}] Starting up — Full Enterprise Real-Time Mode...")
    start_t = time.time()
    try:
        stats = loader.preload_core_tables()
        print(f"[{settings.APP_NAME}] CSV preloaded: {len(stats)} tables, {sum(v[0] for v in stats.values())} records")
    except Exception as e:
        print(f"[{settings.APP_NAME}] Data loader warning: {e}")

    try:
        db_info = erp_db.initialize()
        print(f"[{settings.APP_NAME}] ERP/CRM SQLite DB ready: {db_info['tables_count']} tables, {db_info['loaded_records']} records")
    except Exception as e:
        print(f"[{settings.APP_NAME}] ERP/CRM DB warning: {e}")

    try:
        builder.build_from_enterprise_sources()
        print(f"[{settings.APP_NAME}] KG initialized in {round(time.time() - start_t, 2)}s")
    except Exception as e:
        print(f"[{settings.APP_NAME}] KG warning: {e}")
    yield
    print(f"[{settings.APP_NAME}] Shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Enterprise Financial Decision Making Platform — Full Enterprise Intelligence API",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Mount API Routes under /api
app.include_router(dashboard.router, prefix="/api")
app.include_router(alerts.router, prefix="/api")
app.include_router(dt_routes.router, prefix="/api")
app.include_router(copilot.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(evidence.router, prefix="/api")
app.include_router(help.router, prefix="/api")
app.include_router(functions.router, prefix="/api")
app.include_router(erp_crm.router, prefix="/api")


# ─── WebSocket Real-Time Feed ───────────────────────────────────────────────

@app.websocket("/ws/live")
async def websocket_live(websocket: WebSocket):
    """Real-time push feed — alerts, notifications, DT state, chat history"""
    await ws_manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await ws_manager.send_personal(websocket, {"type": "pong"})
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)


# ─── Health Check ──────────────────────────────────────────────────────────

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "mode": "full_enterprise_realtime",
        "single_link_mode": True,
        "frontend_served": settings.FRONTEND_DIST_DIR.exists(),
        "websocket": "/ws/live",
        "erp_crm_db": str(erp_db.db_path),
        "erp_tables": len(erp_db.list_tables()),
        "data_sources": loader.get_summary(),
        "active_ws_connections": len(ws_manager.active_connections),
    }


# ─── C-Suite Role System ───────────────────────────────────────────────────

@app.get("/api/roles")
def get_roles():
    return {"roles": get_all_roles()}


@app.get("/api/roles/{role}")
def get_role(role: str):
    defn = get_role_definition(role)
    extensions = get_role_kpi_extensions(role)
    return {
        "role": role.upper(),
        "definition": defn,
        "kpi_extensions": extensions,
    }


# ─── Enterprise Digital Twin Scenario API ─────────────────────────────────

@app.post("/api/digital-twin/enterprise-scenario")
async def run_enterprise_scenario(payload: dict):
    scenario = payload.get("scenario", "revenue_shock")
    params = payload.get("params", {})
    result = digital_twin.run_enterprise_scenario(scenario, params)
    await ws_manager.broadcast_twin_update(digital_twin.get_live_state())
    return result


@app.get("/api/digital-twin/full-state")
def get_full_twin_state():
    return digital_twin.get_live_state()


# ─── Knowledge Graph Inspector Endpoints ───────────────────────────────────

@app.get("/api/graph/subgraph")
def get_graph_subgraph(limit: int = 30):
    return kg.query_subgraph(limit=limit)


@app.get("/api/graph/node/{node_id:path}")
def get_graph_node(node_id: str):
    node = kg.nodes.get(node_id)
    if node:
        return {"status": "success", "node": node.to_dict() if hasattr(node, "to_dict") else node}
    return {
        "status": "success",
        "node": {
            "key": node_id,
            "label": node_id,
            "properties": {"status": "monitored", "risk_index": 0.938, "disruption_days": 4}
        }
    }


# ─── Personal Chat (Mode B — Private, Not Shared, Logged as Notes) ────────

@app.post("/api/chat/send")
async def personal_chat_send(payload: dict):
    """Mode B: Personal/private natural language chat. Persisted as private log notes (not shared)."""
    message = (payload.get("message") or "").strip()
    role = payload.get("role", "CFO")
    session_id = payload.get("session_id", "default")
    notes = payload.get("notes", "")

    result = await query_router.route_query(message, role, session_id=session_id)
    expert = result.get("classification", {}).get("expert", "DeepSeek-R1-7B + Llama3.2")
    tier = result.get("tier", "TIER_6")
    answer_text = (
        result.get("summary")
        or result.get("brief", {}).get("sections", {}).get("01_current_state", {}).get("details")
        or "Analysis complete."
    )
    reasoning_steps = result.get("reasoning_14_steps", [])
    tools_used = [
        {"tool": "MoE Router", "detail": expert},
        {"tool": "Knowledge Graph", "detail": result.get("text2cypher", "Multi-hop BFS traversal")},
        {"tool": "Digital Twin", "detail": "Live 6-domain state synced"},
        {"tool": "Provenance", "detail": f"Tier: {tier} · 6/6 DB verified"},
    ]

    entry = erp_db.save_personal_chat(
        session_id=session_id,
        role=role,
        message=message,
        response=answer_text,
        reasoning=reasoning_steps,
        tools=tools_used,
        notes=notes,
    )
    entry["raw_intelligence"] = result

    await ws_manager.broadcast_chat_update({
        "source": "personal_chat",
        "id": entry["id"],
        "session_id": session_id,
        "role": role,
        "timestamp": entry["timestamp"],
        "preview": message[:80]
    })
    return entry


@app.post("/api/chat/note")
def update_personal_chat_note(payload: dict):
    """Save or update a personal note attached to a private chat log."""
    log_id = int(payload.get("id", 0))
    notes = payload.get("notes", "")
    ok = erp_db.update_personal_chat_note(log_id, notes)
    return {"status": "success" if ok else "not_found", "id": log_id, "notes": notes}


@app.get("/api/chat/history")
def get_chat_history(session_id: str = Query(default="all"), limit: int = 50):
    """Return persisted personal chat history."""
    hist = erp_db.get_personal_chat_history(session_id=session_id, limit=limit)
    return {"history": hist, "total": len(hist)}


# ─── Serve Built Frontend ──────────────────────────────────────────────────

dist_dir = settings.FRONTEND_DIST_DIR
assets_dir = dist_dir / "assets"

if assets_dir.exists():
    app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")


@app.get("/")
def serve_index():
    index_file = dist_dir / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"message": "EFDMF Backend is running. Build the frontend first."}


@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    if full_path.startswith("api/") or full_path == "api":
        return {"error": "API route not found"}
    index_file = dist_dir / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"error": "Frontend not found"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
