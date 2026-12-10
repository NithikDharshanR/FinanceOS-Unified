"""
API Route — Executive Copilot (Mode A: Decision Platform)
Persists every query into live Decision History and broadcasts real-time WebSocket updates.
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.layer6_copilot.query_router import router as query_router
from app.layer6_copilot.brief_generator import brief_store, BriefApprovalAction
from app.core.erp_crm_db import erp_db
from app.core.websocket_manager import ws_manager

router = APIRouter(prefix="/copilot", tags=["Copilot"])


class CopilotQueryRequest(BaseModel):
    query: str
    role: str = "CFO"
    context: Optional[dict] = None


@router.post("/query")
async def execute_copilot_query(req: CopilotQueryRequest):
    result = await query_router.route_query(req.query, req.role, session_id="copilot", context=req.context)
    # Persist new query to live Decision History (if not already exact duplicate at top)
    summary_text = result.get("summary") or result.get("recommended_action") or "Decision brief generated across 6 layers."
    expert = result.get("classification", {}).get("expert", "EFDMF 6-Layer MoE")
    existing = erp_db.get_briefs_history(search=req.query[:40])
    if not existing or existing[0]["title"].lower() != req.query.strip().lower():
        new_brief = erp_db.add_decision_brief(
            title=req.query.strip(),
            decision=summary_text[:200],
            role=req.role,
            model=expert,
            impact="Live Reasoning Complete",
            status="pending"
        )
        await ws_manager.broadcast_chat_update({
            "source": "copilot",
            "brief": new_brief,
            "preview": req.query[:80]
        })
    result["role"] = req.role
    return result


@router.post("/action")
async def update_decision_action(action_req: BriefApprovalAction):
    updated = brief_store.update_approval(
        action=action_req.action,
        terms=action_req.terms,
        notes=action_req.notes,
    )
    status_map = {"approve": "approved", "modify": "approved", "reject": "rejected"}
    new_status = status_map.get(action_req.action, "pending")
    target_id = action_req.brief_id if action_req.brief_id is not None else 1
    erp_db.update_brief_status(target_id, new_status)
    erp_db.log_audit_event(
        system="COPILOT",
        action=f"DECISION_{action_req.action.upper()}",
        entity=str(target_id),
        actor_role="CFO",
        details=action_req.notes or f"Decision {action_req.action} executed"
    )
    await ws_manager.broadcast_chat_update({"source": "decision_action", "status": new_status})
    await ws_manager.broadcast_notification(f"Executive decision '{action_req.action}' recorded and logged", "success")
    return {
        "status": "success",
        "action": action_req.action,
        "brief": updated
    }
