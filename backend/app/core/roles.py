"""
C-Suite Role System — Role definitions, KPI configs, alert filters, and permissions
Supports: CEO, CFO, COO, CTO, CPO, CRO, Board Member
"""
from typing import Dict, Any, List


ROLE_DEFINITIONS = {
    "CEO": {
        "name": "Chief Executive Officer",
        "icon": "👑",
        "color": "#1a2e25",
        "focus": "Enterprise performance, strategic direction, stakeholder value",
        "kpi_cards": [
            {"label": "Revenue", "key": "revenue", "priority": 1},
            {"label": "EBITDA", "key": "ebitda", "priority": 2},
            {"label": "Cash position", "key": "cash", "priority": 3},
            {"label": "Gross margin", "key": "margin", "priority": 4},
            {"label": "Market share", "key": "market_share", "priority": 5},
            {"label": "Headcount", "key": "headcount", "priority": 6},
        ],
        "alert_agents": ["all"],
        "suggested_queries": [
            "What is our overall enterprise performance vs targets?",
            "Show me the top 3 strategic risks this quarter",
            "How is our market position trending vs competitors?",
            "What decisions require my approval today?",
        ],
        "brief_sections": ["executive_summary", "options", "risk", "recommendation"],
        "dt_scenarios": ["revenue_shock", "market_expansion", "headcount_reduction"],
    },
    "CFO": {
        "name": "Chief Financial Officer",
        "icon": "💰",
        "color": "#2d6a4f",
        "focus": "Cash flow, liquidity, financial reporting, capital allocation",
        "kpi_cards": [
            {"label": "Cash position", "key": "cash", "priority": 1},
            {"label": "DSO", "key": "dso", "priority": 2},
            {"label": "Revenue", "key": "revenue", "priority": 3},
            {"label": "Gross margin", "key": "margin", "priority": 4},
            {"label": "AR aging", "key": "ar_aging", "priority": 5},
            {"label": "Vendor risk", "key": "vendor_risk", "priority": 6},
        ],
        "alert_agents": ["TreasuryAgent", "AccountingAgent", "TaxAgent"],
        "suggested_queries": [
            "Why is our cash position expected to deteriorate over the next two quarters?",
            "What is our AR factoring recommendation?",
            "Show EU VAT liability exposure",
            "What is the EBITDA margin trend vs plan?",
        ],
        "brief_sections": ["all"],
        "dt_scenarios": ["collection_extension", "factoring_impact", "supplier_loss"],
    },
    "COO": {
        "name": "Chief Operating Officer",
        "icon": "⚙️",
        "color": "#365314",
        "focus": "Operations, supply chain, production, efficiency",
        "kpi_cards": [
            {"label": "Inventory", "key": "inventory", "priority": 1},
            {"label": "Vendor risk", "key": "vendor_risk", "priority": 2},
            {"label": "DSO", "key": "dso", "priority": 3},
            {"label": "Production efficiency", "key": "production", "priority": 4},
            {"label": "Lead time variance", "key": "lead_time", "priority": 5},
            {"label": "Open work orders", "key": "work_orders", "priority": 6},
        ],
        "alert_agents": ["RiskAgent", "AccountingAgent"],
        "suggested_queries": [
            "What vendor disruptions are affecting our supply chain?",
            "Show production capacity utilization and bottlenecks",
            "Which work orders are at risk of delay?",
            "What is the lead time variance for top suppliers?",
        ],
        "brief_sections": ["executive_summary", "risk", "options", "recommendation"],
        "dt_scenarios": ["supplier_loss", "inventory_shock", "capacity_reduction"],
    },
    "CTO": {
        "name": "Chief Technology Officer",
        "icon": "🔧",
        "color": "#1e40af",
        "focus": "Technology infrastructure, security, innovation, digital transformation",
        "kpi_cards": [
            {"label": "System uptime", "key": "uptime", "priority": 1},
            {"label": "Security incidents", "key": "security", "priority": 2},
            {"label": "Tech debt ratio", "key": "tech_debt", "priority": 3},
            {"label": "API latency", "key": "api_latency", "priority": 4},
            {"label": "AI/ML model accuracy", "key": "model_accuracy", "priority": 5},
            {"label": "Digital twin fidelity", "key": "dt_fidelity", "priority": 6},
        ],
        "alert_agents": ["AuditAgent"],
        "suggested_queries": [
            "What are the current technology security risks?",
            "How accurate is the digital twin simulation model?",
            "Show the AI/ML model performance metrics",
            "What technology investments have the highest ROI?",
        ],
        "brief_sections": ["executive_summary", "risk", "recommendation"],
        "dt_scenarios": ["system_failure", "data_breach_impact", "ai_model_drift"],
    },
    "CPO": {
        "name": "Chief Product Officer",
        "icon": "🎯",
        "color": "#7c3aed",
        "focus": "Product strategy, customer experience, roadmap, revenue from products",
        "kpi_cards": [
            {"label": "Revenue", "key": "revenue", "priority": 1},
            {"label": "Gross margin", "key": "margin", "priority": 2},
            {"label": "Customer satisfaction", "key": "csat", "priority": 3},
            {"label": "Product revenue mix", "key": "product_mix", "priority": 4},
            {"label": "Market share", "key": "market_share", "priority": 5},
            {"label": "Inventory", "key": "inventory", "priority": 6},
        ],
        "alert_agents": ["FPAAgent"],
        "suggested_queries": [
            "Which product lines have the highest margin contribution?",
            "What is our customer concentration risk by product?",
            "Show the revenue mix vs budget by product category",
            "What products are driving DSO increase?",
        ],
        "brief_sections": ["executive_summary", "options", "recommendation"],
        "dt_scenarios": ["price_increase", "new_product_launch", "market_expansion"],
    },
    "CRO": {
        "name": "Chief Risk Officer",
        "icon": "🛡️",
        "color": "#c0392b",
        "focus": "Enterprise risk, compliance, regulatory, fraud detection",
        "kpi_cards": [
            {"label": "Vendor risk", "key": "vendor_risk", "priority": 1},
            {"label": "Fraud detection", "key": "fraud", "priority": 2},
            {"label": "Compliance score", "key": "compliance", "priority": 3},
            {"label": "DSO", "key": "dso", "priority": 4},
            {"label": "Cash position", "key": "cash", "priority": 5},
            {"label": "Audit findings", "key": "audit", "priority": 6},
        ],
        "alert_agents": ["RiskAgent", "AuditAgent"],
        "suggested_queries": [
            "What are the highest risk vendors in our supply chain?",
            "Show fraud detection anomalies from the past 30 days",
            "What is our SOX compliance status?",
            "Show all high-severity risk events requiring attention",
        ],
        "brief_sections": ["executive_summary", "risk", "evidence", "recommendation"],
        "dt_scenarios": ["vendor_fraud", "compliance_breach", "liquidity_crisis"],
    },
    "BOARD": {
        "name": "Board Member",
        "icon": "🏛️",
        "color": "#374151",
        "focus": "Governance, strategic oversight, executive performance, shareholder value",
        "kpi_cards": [
            {"label": "Revenue", "key": "revenue", "priority": 1},
            {"label": "EBITDA", "key": "ebitda", "priority": 2},
            {"label": "Cash position", "key": "cash", "priority": 3},
            {"label": "Gross margin", "key": "margin", "priority": 4},
            {"label": "Compliance score", "key": "compliance", "priority": 5},
            {"label": "Market share", "key": "market_share", "priority": 6},
        ],
        "alert_agents": ["all"],
        "suggested_queries": [
            "Show me the quarterly executive summary",
            "What decisions were approved or rejected this month?",
            "How is the enterprise performing vs annual targets?",
            "What are the top strategic risks for the board agenda?",
        ],
        "brief_sections": ["executive_summary", "recommendation"],
        "dt_scenarios": ["enterprise_stress_test", "strategic_scenarios"],
    },
}


# Role-specific KPI data (extends base overview with role-specific metrics)
ROLE_KPI_EXTENSIONS = {
    "CTO": {
        "uptime": {"label": "System uptime", "value": "99.97%", "delta": "↑ SLA met", "deltaType": "up", "tag": "OK", "tagColor": "ok"},
        "security": {"label": "Security incidents", "value": "2", "delta": "↓ From 7 last month", "deltaType": "up", "tag": "Watch", "tagColor": "warning"},
        "tech_debt": {"label": "Tech debt ratio", "value": "23%", "delta": "→ Stable vs Q2", "deltaType": "neutral", "tag": "OK", "tagColor": "ok"},
        "api_latency": {"label": "API latency (p99)", "value": "24ms", "delta": "↑ Below 25ms SLA", "deltaType": "up", "tag": "OK", "tagColor": "ok"},
        "model_accuracy": {"label": "AI model accuracy", "value": "91.4%", "delta": "↑ Improved 2.1pp", "deltaType": "up", "tag": "OK", "tagColor": "ok"},
        "dt_fidelity": {"label": "DT fidelity score", "value": "94.2%", "delta": "→ Calibrated Q3", "deltaType": "neutral", "tag": "OK", "tagColor": "ok"},
    },
    "CPO": {
        "csat": {"label": "Customer satisfaction", "value": "4.2/5", "delta": "↓ 0.3 pts vs Q2", "deltaType": "down", "tag": "Watch", "tagColor": "warning"},
        "product_mix": {"label": "Top product revenue", "value": "Bikes 62%", "delta": "→ Stable mix", "deltaType": "neutral", "tag": "OK", "tagColor": "ok"},
        "market_share": {"label": "Market share est.", "value": "12.3%", "delta": "↑ 0.8pp YoY", "deltaType": "up", "tag": "OK", "tagColor": "ok"},
    },
    "CRO": {
        "fraud": {"label": "Fraud anomalies", "value": "3 flagged", "delta": "↑ Needs review", "deltaType": "down", "tag": "Risk", "tagColor": "critical"},
        "compliance": {"label": "SOX compliance", "value": "98.1%", "delta": "→ Audit ready", "deltaType": "neutral", "tag": "OK", "tagColor": "ok"},
        "audit": {"label": "Open audit items", "value": "4", "delta": "↓ From 11 last Qtr", "deltaType": "up", "tag": "Watch", "tagColor": "warning"},
    },
    "CEO": {
        "ebitda": {"label": "EBITDA", "value": "$18.4M", "delta": "↓ 6.2% vs budget", "deltaType": "down", "tag": "Watch", "tagColor": "warning"},
        "market_share": {"label": "Market share", "value": "12.3%", "delta": "↑ 0.8pp YoY", "deltaType": "up", "tag": "OK", "tagColor": "ok"},
        "headcount": {"label": "Total headcount", "value": "1,284", "delta": "→ Plan: 1,290", "deltaType": "neutral", "tag": "OK", "tagColor": "ok"},
    },
    "BOARD": {
        "ebitda": {"label": "EBITDA", "value": "$18.4M", "delta": "↓ 6.2% vs budget", "deltaType": "down", "tag": "Watch", "tagColor": "warning"},
        "market_share": {"label": "Market share", "value": "12.3%", "delta": "↑ 0.8pp YoY", "deltaType": "up", "tag": "OK", "tagColor": "ok"},
        "compliance": {"label": "SOX compliance", "value": "98.1%", "delta": "→ Audit ready", "deltaType": "neutral", "tag": "OK", "tagColor": "ok"},
    },
}


def get_role_definition(role: str) -> Dict[str, Any]:
    return ROLE_DEFINITIONS.get(role.upper(), ROLE_DEFINITIONS["CFO"])


def get_role_kpi_extensions(role: str) -> Dict[str, Any]:
    return ROLE_KPI_EXTENSIONS.get(role.upper(), {})


def get_all_roles() -> List[Dict[str, Any]]:
    return [
        {"id": k, **{"name": v["name"], "icon": v["icon"], "color": v["color"], "focus": v["focus"]}}
        for k, v in ROLE_DEFINITIONS.items()
    ]
