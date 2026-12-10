"""
API Route — Role-Aware Executive Overview & Dashboard
Integrates live Digital Twin, Risk Engine, Roles, and SQLite ERP/CRM metrics.
"""
from fastapi import APIRouter, Query
from app.core.roles import get_role_definition, get_role_kpi_extensions
from app.core.erp_crm_db import erp_db
from app.layer3_digital_twin.state import digital_twin
from app.layer4_analytics.risk_engine import risk_engine

router = APIRouter(prefix="/overview", tags=["Overview"])


@router.get("")
def get_dashboard_overview(role: str = Query(default="CFO")):
    twin_state = digital_twin.get_live_state()
    alert_counts = risk_engine.get_summary_counts(role=role)
    role_def = get_role_definition(role)
    extensions = get_role_kpi_extensions(role)
    erp_live = erp_db.get_live_erp_summary()

    base_cards = [
        {
            "label": "Cash position",
            "value": "$2.3M",
            "delta": "↓ 11.2% vs Q2",
            "deltaType": "down",
            "tag": "Risk",
            "tagColor": "critical",
            "key": "cash"
        },
        {
            "label": "Revenue",
            "value": "$148K",
            "delta": "↓ 8.3% vs plan · MTD",
            "deltaType": "down",
            "tag": "Watch",
            "tagColor": "warning",
            "key": "revenue"
        },
        {
            "label": "Gross margin",
            "value": "39.9%",
            "delta": "↓ 4.2 percentage points",
            "deltaType": "down",
            "tag": "Watch",
            "tagColor": "warning",
            "key": "margin"
        },
        {
            "label": "Inventory",
            "value": "$1.1M",
            "delta": f"→ {erp_live.get('inventory_units', 335974):,} ERP units",
            "deltaType": "neutral",
            "tag": "OK",
            "tagColor": "ok",
            "key": "inventory"
        },
        {
            "label": "Days sales outstanding",
            "value": "61 days",
            "delta": "↑ From 42 days",
            "deltaType": "down",
            "tag": "Risk",
            "tagColor": "critical",
            "key": "dso"
        },
        {
            "label": "Vendor risk",
            "value": "High",
            "delta": f"V-200 flagged · {erp_live.get('vendors_total', 104)} ERP vendors",
            "deltaType": "down",
            "tag": "Risk",
            "tagColor": "critical",
            "key": "vendor_risk"
        },
        {
            "label": "AR aging",
            "value": "$892K",
            "delta": "$251K overdue (>60d)",
            "deltaType": "down",
            "tag": "Watch",
            "tagColor": "warning",
            "key": "ar_aging"
        },
        {
            "label": "Production efficiency",
            "value": "78.4%",
            "delta": f"{erp_live.get('work_orders_total', 72591):,} ERP work orders",
            "deltaType": "down",
            "tag": "Watch",
            "tagColor": "warning",
            "key": "production"
        },
        {
            "label": "Lead time variance",
            "value": "+8.4 days",
            "delta": "V-200: +18d bottleneck",
            "deltaType": "down",
            "tag": "Risk",
            "tagColor": "critical",
            "key": "lead_time"
        },
        {
            "label": "Open work orders",
            "value": "47",
            "delta": "12 at risk of delay",
            "deltaType": "down",
            "tag": "Watch",
            "tagColor": "warning",
            "key": "work_orders"
        },
    ]

    role_card_keys = [c["key"] for c in role_def.get("kpi_cards", [])]
    merged_cards = []
    for key in role_card_keys:
        if key in extensions:
            merged_cards.append({**extensions[key], "key": key})
        else:
            match = next((c for c in base_cards if c.get("key") == key), None)
            if match:
                merged_cards.append(match)

    if not merged_cards:
        merged_cards = base_cards[:6]

    return {
        "status": "online",
        "system": "EFDMF FinanceOS",
        "date": "26 November 2026",
        "role": role.upper(),
        "role_name": role_def["name"],
        "role_icon": role_def["icon"],
        "greeting": {
            "title": f"Good morning — {role_def['name']}",
            "subtitle": f"Focus: {role_def['focus']}",
            "active_alerts_count": alert_counts["active"]
        },
        "company_health": merged_cards,
        "needs_attention": risk_engine.get_alerts(role=role)[:3],
        "suggested_queries": role_def.get("suggested_queries", []),
        "erp_live": erp_live,
        "enterprise_state": {
            "financial": twin_state.get("financial", {}),
            "operational": twin_state.get("operational", {}),
        }
    }
