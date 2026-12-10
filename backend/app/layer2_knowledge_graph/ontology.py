"""
Layer 2 — FIBO-Aligned Enterprise Domain Ontology
"""
from enum import Enum
from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field


class EntityType(str, Enum):
    VENDOR = "Vendor"
    COMPONENT = "Component"
    PRODUCT = "Product"
    WORK_ORDER = "WorkOrder"
    PURCHASE_ORDER = "PurchaseOrder"
    SALES_ORDER = "SalesOrder"
    CUSTOMER = "Customer"
    TERRITORY = "Territory"
    EMPLOYEE = "Employee"
    DEPARTMENT = "Department"
    CASH_POSITION = "CashPosition"
    RISK_EVENT = "RiskEvent"


class RelationType(str, Enum):
    SUPPLIES = "SUPPLIES"
    PART_OF = "PART_OF"
    PRODUCES = "PRODUCES"
    IN_WORK_ORDER = "IN_WORK_ORDER"
    SOLD_IN = "SOLD_IN"
    DELIVERED_TO = "DELIVERED_TO"
    PURCHASED_FROM = "PURCHASED_FROM"
    EMPLOYED_IN = "EMPLOYED_IN"
    CAUSES_DELAY_IN = "CAUSES_DELAY_IN"
    IMPACTS_CASH = "IMPACTS_CASH"
    HAS_ALERT = "HAS_ALERT"


class GraphNode(BaseModel):
    id: str
    entity_type: EntityType
    name: str
    key: str = ""
    properties: Dict[str, Any] = Field(default_factory=dict)

    def model_post_init(self, __context: Any) -> None:
        if not self.key:
            self.key = f"{self.entity_type.value}:{self.id}"


class GraphEdge(BaseModel):
    source_key: str
    relation: RelationType
    target_key: str
    weight: float = 1.0
    properties: Dict[str, Any] = Field(default_factory=dict)
