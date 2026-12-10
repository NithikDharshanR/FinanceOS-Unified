"""
Layer 6 — Decision Brief Generator
Synthesizes graph facts, agent audits, and predictive forecasts into executive briefs.
"""
from typing import Dict, Any, List, Optional
from pydantic import BaseModel


class BriefApprovalAction(BaseModel):
    action: str  # "approve", "reject", "modify"
    brief_id: Optional[Any] = None
    notes: Optional[str] = None
    terms: Optional[Dict[str, Any]] = None


class DecisionBriefStore:
    """
    Manages decision briefs, approval state machines, and historical records.
    """
    def __init__(self):
        # Current active brief (matches Copilot & Full Brief views)
        self.active_brief: Dict[str, Any] = {
            "id": "brief-2026-11-21-001",
            "query": "Why is our cash position expected to deteriorate over the next two quarters?",
            "title": "Why is our cash position expected to deteriorate?",
            "short_title": "CFO decision brief",
            "created_at": "21 Nov 2026 · 10:23 AM",
            "status": "Awaiting approval",
            "approval_state": None,  # None = awaiting, True = approved, False = rejected, 'modified'
            "confidence": "91.4%",
            "model": "TFT + Neural-Symbolic",
            "decided_by": None,
            "decision_timestamp": None,
            "sections": {
                "01_current_state": {
                    "num": "01",
                    "title": "Current state",
                    "summary": "Cash is down 11.2% vs Q2. Collections take 61 days.",
                    "details": "Cash is down 11.2% vs Q2, sitting at $2.3M as of Q3 close. Days sales outstanding has risen from 42 to 61 days, significantly extending the cash conversion cycle.",
                    "stats": [
                        {"label": "Current cash", "value": "$2.3M", "note": "Q3 closing balance"},
                        {"label": "DSO", "value": "61 days", "note": "Up from 42 days in Q2"},
                        {"label": "Revenue MTD", "value": "$148K", "note": "8.3% below plan"},
                        {"label": "Gross margin", "value": "39.9%", "note": "Down 4.2 pp"}
                    ]
                },
                "02_root_cause": {
                    "num": "02",
                    "title": "Root cause analysis",
                    "summary": "Vendor V-200 delayed 4 EU work orders. Late bicycle shipments pushed days sales outstanding from 42 to 61 days.",
                    "details": "The primary driver is Vendor V-200, who delayed 4 EU work orders (WO-1234 through WO-1237). This caused bicycle shipments worth $48K to be delayed, reducing EU segment cash collections and pushing DSO from 42 to 61 days.",
                    "causal_chain_str": "Vendor V-200 (High risk · 93.8% fraud confidence) → 4-day delivery delay → Bicycle WO-1234 stalled → EU sales order $48K affected → DSO rises → Cash collections slow → Projected cash $1.89M by December"
                },
                "03_forecast": {
                    "num": "03",
                    "title": "Forecast · If nothing changes",
                    "projected_cash": "$1.89M",
                    "projected_cash_note": "Cash by December · 11.2% decline from today",
                    "projected_revenue": "$312K",
                    "projected_revenue_note": "Revenue · 8.3% below Q3",
                    "projected_dso": "68 days",
                    "risk_warning": "⚠️ Liquidity risk classified as High if DSO exceeds 65 days (threshold: 60 days)"
                },
                "04_options": {
                    "num": "04",
                    "title": "Strategic options",
                    "items": [
                        {
                            "opt": "A",
                            "title": "Factor receivables at 1.5%",
                            "impact": "+$1.2M",
                            "note": "Immediate cash injection via AR factoring. Removes 90-day collection lag for EU segment.",
                            "risk": "Low"
                        },
                        {
                            "opt": "B",
                            "title": "Renegotiate EU payment terms",
                            "impact": "+$0.8M",
                            "note": "Revise Segment X from net-90 to net-45. Reduces DSO structurally over 2 quarters.",
                            "risk": "Medium"
                        },
                        {
                            "opt": "C",
                            "title": "Activate secondary vendor",
                            "impact": "Operational",
                            "note": "Reduce V-200 dependency by onboarding a qualified secondary supplier for bicycle components.",
                            "risk": "Low"
                        }
                    ]
                },
                "05_recommended_action": {
                    "num": "05",
                    "label": "RECOMMENDED ACTION",
                    "title": "Renegotiate EU Segment X payment terms now, and activate a secondary vendor for Bike.",
                    "explanation": "Combining options B and C provides structural DSO improvement while reducing supply-chain concentration risk. This is the highest-impact, lowest-risk combination.",
                    "mandate": "Your approval is required before any action is executed. No changes have been made to your systems."
                },
                "06_decision_record": {
                    "num": "06",
                    "title": "Decision record",
                    "decided_by": "John Smith, CFO",
                    "decision": "Pending",
                    "timestamp": "21 Nov 2026 · 10:23 AM",
                    "action_taken": "Awaiting CFO decision",
                    "follow_up": "Review DSO in 30 days",
                    "outcome": "Pending — scheduled review 21 Dec 2026"
                }
            }
        }

        # Historical briefs
        self.history: List[Dict[str, Any]] = [
            {
                "id": 1,
                "brief_id": "brief-2026-11-21-001",
                "date": "21 Nov 2026 · 10:23 AM",
                "status": "pending",
                "title": "Why is our cash position expected to deteriorate?",
                "decision": "Renegotiate EU payment terms to Net-45 & activate secondary frame supplier",
                "confidence": "91.4%",
                "model": "Darts TFT + Neural-Symbolic",
                "impact": "+$1.2M Working Capital Restored",
                "author": "John (CFO)"
            },
            {
                "id": 2,
                "brief_id": "brief-2026-11-20-002",
                "date": "20 Nov 2026 · 2:15 PM",
                "status": "rejected",
                "title": "What is the fraud risk in Q2 procurement for Vendor V-200?",
                "decision": "Vendor V-200 flagged for over-billing; referral to internal audit",
                "confidence": "93.8%",
                "model": "PyG Graph Attention Network (GAT)",
                "impact": "$34K Disputed Invoices Held",
                "author": "Internal Audit"
            },
            {
                "id": 3,
                "brief_id": "brief-2026-11-19-003",
                "date": "19 Nov 2026 · 9:00 AM",
                "status": "noted",
                "title": "Forecast revenue for Q4 under baseline sales pipeline",
                "decision": "Maintain current production schedules; monitor supply chain delay",
                "confidence": "91.4%",
                "model": "Darts TFT Forecasting",
                "impact": "$312K Q4 Baseline Target",
                "author": "FP&A Team"
            },
            {
                "id": 4,
                "brief_id": "brief-2026-11-18-004",
                "date": "18 Nov 2026 · 4:30 PM",
                "status": "approved",
                "title": "Automated GL reconciliation of July clearing accounts",
                "decision": "Cleared 48 matched accounts; flagged 2 unreconciled entries ($3,200)",
                "confidence": "99.1%",
                "model": "Symbolic Accounting Engine",
                "impact": "$3,200 Queued for Manual Review",
                "author": "Accounting Agent"
            },
            {
                "id": 5,
                "brief_id": "brief-2026-11-17-005",
                "date": "17 Nov 2026 · 11:10 AM",
                "status": "pending",
                "title": "Texas economic nexus and sales tax liability assessment",
                "decision": "Approaching $500K nexus threshold ($492K current); register in Texas within 30 days",
                "confidence": "96.5%",
                "model": "Cross-Border Tax Agent",
                "impact": "Compliance Protected",
                "author": "Tax Agent"
            }
        ]

    def get_active_brief(self) -> Dict[str, Any]:
        return self.active_brief

    def update_approval(self, action: str, terms: Optional[Dict[str, Any]] = None, notes: Optional[str] = None) -> Dict[str, Any]:
        """Update approval state: approve / reject / modify."""
        if action == "approve":
            self.active_brief["approval_state"] = True
            self.active_brief["status"] = "Approved"
            self.active_brief["sections"]["06_decision_record"]["decision"] = "Approved"
            self.active_brief["sections"]["06_decision_record"]["timestamp"] = "21 Nov 2026 · 10:47 AM"
            self.active_brief["sections"]["06_decision_record"]["action_taken"] = "Renegotiate EU payment terms dispatched"
            self.history[0]["status"] = "approved"
        elif action == "modify":
            self.active_brief["approval_state"] = "modified"
            self.active_brief["status"] = "Terms Modified"
            if terms:
                factoring = terms.get("factoring_rate", 1.5)
                payment_terms = terms.get("payment_terms", "net-45")
                sec_vendor = terms.get("secondary_vendor_pct", 25)
                self.active_brief["sections"]["05_recommended_action"]["title"] = (
                    f"Renegotiate EU Segment X terms to {payment_terms} at {factoring}% discount, and allocate {sec_vendor}% volume to secondary vendor."
                )
            self.active_brief["sections"]["06_decision_record"]["decision"] = "Modified & Dispatched"
            self.active_brief["sections"]["06_decision_record"]["timestamp"] = "21 Nov 2026 · 10:48 AM"
            self.history[0]["status"] = "approved"
        elif action == "reject":
            self.active_brief["approval_state"] = False
            self.active_brief["status"] = "Rejected"
            self.active_brief["sections"]["06_decision_record"]["decision"] = "Rejected"
            self.active_brief["sections"]["06_decision_record"]["action_taken"] = notes or "Action rejected by CFO"
            self.history[0]["status"] = "rejected"

        return self.active_brief

    def get_history(self, filter_status: str = "all", search: str = "") -> List[Dict[str, Any]]:
        results = self.history
        if filter_status != "all":
            results = [b for b in results if b["status"] == filter_status]
        if search:
            s = search.lower()
            results = [b for b in results if s in b["title"].lower() or s in b["decision"].lower()]
        return results


brief_store = DecisionBriefStore()
