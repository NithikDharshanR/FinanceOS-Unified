"""
API Route — Live Open-Source ERP & CRM Integration (AdventureWorks SQLite + SQLAlchemy)
Supports live reads, transactional writes, and real-time WebSocket broadcasts.
"""
from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import Optional
from app.core.erp_crm_db import erp_db
from app.core.websocket_manager import ws_manager
from app.layer3_digital_twin.state import digital_twin

router = APIRouter(tags=["ERP & CRM"])


class PurchaseOrderCreate(BaseModel):
    vendor_id: int = 1492
    subtotal: float = 18500.0
    notes: str = "Expedited frame replenishment"


class OpportunityCreate(BaseModel):
    account_name: str
    territory: str = "Europe"
    stage: str = "Negotiation"
    value_usd: float = 75000.0
    owner: str = "EU Enterprise Sales"


@router.get("/erp/summary")
def get_erp_summary():
    """Live AdventureWorks ERP & CRM database metrics"""
    return {
        "summary": erp_db.get_live_erp_summary(),
        "tables": erp_db.list_tables(),
        "audit_events": erp_db.get_recent_audit_events(10),
        "datasette_ready": True,
    }


@router.get("/erp/table/{table_name}")
def query_erp_table(table_name: str, limit: int = Query(25, le=200), search: str = Query("")):
    """Inspect rows of any AdventureWorks ERP/CRM SQLite table"""
    return erp_db.query_table(table_name, limit=limit, search=search)


@router.post("/erp/purchase-order")
async def create_erp_po(req: PurchaseOrderCreate):
    """Create a live Purchase Order in SQLite ERP DB and push real-time WebSocket updates"""
    created = erp_db.create_purchase_order(req.vendor_id, req.subtotal, req.notes)
    await ws_manager.broadcast_twin_update(digital_twin.get_live_state())
    await ws_manager.broadcast_notification(
        f"ERP PO-{created['purchase_order_id']} created for Vendor {req.vendor_id} (${created['total_due']:,.0f})",
        "success"
    )
    return {"status": "success", "purchase_order": created}


@router.get("/crm/opportunities")
def list_crm_opportunities():
    """Live CRM pipeline opportunities backed by AdventureWorks Customers & Stores"""
    opps = erp_db.get_crm_opportunities()
    total_pipeline = sum(o["value_usd"] for o in opps)
    at_risk = sum(o["value_usd"] for o in opps if o["stage"] == "At Risk")
    return {
        "total_opportunities": len(opps),
        "total_pipeline_usd": round(total_pipeline, 2),
        "at_risk_usd": round(at_risk, 2),
        "opportunities": opps,
    }


@router.post("/crm/opportunities")
async def create_crm_opp(req: OpportunityCreate):
    """Create a live CRM Opportunity and notify connected executives"""
    opp = erp_db.create_crm_opportunity(req.account_name, req.territory, req.stage, req.value_usd, req.owner)
    await ws_manager.broadcast_notification(
        f"New CRM Opportunity: {req.account_name} (${req.value_usd:,.0f})",
        "info"
    )
    return {"status": "success", "opportunity": opp}


@router.get("/erp/audit")
def get_erp_audit(limit: int = 25):
    return {"events": erp_db.get_recent_audit_events(limit)}
