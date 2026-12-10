"""
API Route — Help, FAQs, and Support Tickets
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/help", tags=["Help & Support"])

FAQS_LIST = [
    {
        "id": 1,
        "q": "How does EFDMF generate its recommendations?",
        "a": "EFDMF uses a Mixture-of-Experts (MoE) architecture combining Temporal Fusion Transformer (TFT) for time-series forecasting, PyG Graph Attention Networks for fraud and risk detection, and Neural-Symbolic reasoning for causal explanations. Every recommendation is grounded in verified records from your connected data sources."
    },
    {
        "id": 2,
        "q": "What data sources does EFDMF connect to?",
        "a": "EFDMF connects to your ERP (e.g., SAP, Oracle), accounting systems (GL, AR, AP), procurement platforms, and HR/payroll systems. All data is read-only — the system never writes back to your sources without your explicit approval."
    },
    {
        "id": 3,
        "q": "Can EFDMF take actions automatically?",
        "a": "No. Every recommended action requires explicit CFO or executive approval before anything is executed. The system is designed on the principle of 'Human in the Loop' — you stay in complete control at all times."
    },
    {
        "id": 4,
        "q": "How is my data secured?",
        "a": "All data is encrypted at rest (AES-256) and in transit (TLS 1.3). The system operates within your enterprise network boundary. No data is shared with external AI providers. All model inference runs on-premise."
    },
    {
        "id": 5,
        "q": "What does the confidence score represent?",
        "a": "The confidence score is a composite metric combining source verification completeness, model prediction certainty (TFT calibration), and reasoning chain consistency. A score above 90% indicates all source records are verified and the forecast aligns closely with historical patterns."
    },
    {
        "id": 6,
        "q": "How do I export a decision brief?",
        "a": "From any brief — in the Executive Copilot or Reports & History — click the 'Export PDF' button. The PDF includes the full reasoning chain, evidence trail, and your decision record for compliance and audit purposes."
    }
]

SUBMITTED_TICKETS = []


class SupportTicketRequest(BaseModel):
    category: str = "Technical issue"
    priority: str = "Normal"
    subject: str
    description: str
    submitted_by: Optional[str] = "John Smith, CFO"


@router.get("/faqs")
def get_faqs():
    return FAQS_LIST


@router.post("/ticket")
def submit_ticket(req: SupportTicketRequest):
    ticket_id = f"TKT-20261125-{len(SUBMITTED_TICKETS) + 4:03d}"
    record = {
        "ticket_id": ticket_id,
        "category": req.category,
        "priority": req.priority,
        "subject": req.subject,
        "description": req.description,
        "submitted_by": req.submitted_by,
        "status": "Received",
        "created_at": datetime.utcnow().isoformat() + "Z"
    }
    SUBMITTED_TICKETS.append(record)
    return {
        "status": "success",
        "ticket_id": ticket_id,
        "message": "Ticket submitted successfully. Response within 4 business hours.",
        "record": record
    }
