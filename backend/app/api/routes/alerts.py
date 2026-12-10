"""
API Route — Real-Time Alerts & Risk Notifications
Persisted in SQLite and pushed via WebSocket.
"""
from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.layer4_analytics.risk_engine import risk_engine
from app.core.websocket_manager import ws_manager

router = APIRouter(prefix="/alerts", tags=["Alerts"])


class CreateAlertRequest(BaseModel):
    severity: str = "warning"
    agent: str = "Risk Agent"
    title: str
    sub: str
    category: str = "live"
    role_tags: str = "ALL"
    query: str = ""


@router.get("")
def list_alerts(
    severity: str = Query("all"),
    agent: str = Query("all"),
    sort: str = Query("severity"),
    role: Optional[str] = Query(None)
):
    alerts = risk_engine.get_alerts(severity, role=role)
    if agent != "all":
        alerts = [a for a in alerts if agent.lower() in a.get("agent", "").lower()]
    if sort == "severity":
        order = {"critical": 3, "warning": 2, "info": 1}
        alerts = sorted(alerts, key=lambda a: order.get(a.get("severity", "info"), 0), reverse=True)
    elif sort == "date_asc":
        alerts = list(reversed(alerts))

    summary = risk_engine.get_summary_counts(role=role)
    return {
        "summary": summary,
        "alerts": alerts
    }


@router.post("")
async def create_live_alert(req: CreateAlertRequest):
    alert = risk_engine.create_alert(
        severity=req.severity, agent=req.agent, title=req.title,
        sub=req.sub, category=req.category, role_tags=req.role_tags, query=req.query
    )
    await ws_manager.broadcast_alert(alert)
    return {"status": "success", "alert": alert}


@router.post("/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: int):
    success = risk_engine.acknowledge_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    await ws_manager.broadcast({"type": "alerts_updated", "summary": risk_engine.get_summary_counts()})
    return {"status": "success", "alert_id": alert_id, "acknowledged": True}


@router.post("/{alert_id}/dismiss")
async def dismiss_alert(alert_id: int):
    success = risk_engine.dismiss_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    await ws_manager.broadcast({"type": "alerts_updated", "summary": risk_engine.get_summary_counts()})
    return {"status": "success", "alert_id": alert_id, "dismissed": True}


@router.post("/{alert_id}/restore")
async def restore_alert(alert_id: int):
    success = risk_engine.restore_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    await ws_manager.broadcast({"type": "alerts_updated", "summary": risk_engine.get_summary_counts()})
    return {"status": "success", "alert_id": alert_id, "restored": True}
