"""
Layer 2 — Knowledge Graph Builder
Builds the connected enterprise semantic graph from AdventureWorks records.
"""
from app.layer1_ingestion.loader import loader
from app.layer2_knowledge_graph.ontology import EntityType, RelationType
from app.layer2_knowledge_graph.graph_engine import kg


class KnowledgeGraphBuilder:
    def __init__(self):
        self.is_built = False

    def build_from_enterprise_sources(self) -> dict:
        """Populate the knowledge graph with real enterprise tables."""
        if self.is_built:
            return kg.query_subgraph(limit=10)

        # 1. Load Vendors
        vendor_df = loader.load_table("Vendor")
        for _, row in vendor_df.head(40).iterrows():
            vid = str(row.get("BusinessEntityID", ""))
            vname = str(row.get("Name", f"Vendor {vid}"))
            credit = int(row.get("CreditRating", 1))
            kg.add_node(
                EntityType.VENDOR,
                vid,
                vname,
                credit_rating=credit,
                account=row.get("AccountNumber", "")
            )

        # 2. Add Primary Causal Incident Anchor: Vendor V-200
        v200 = kg.add_node(
            EntityType.VENDOR,
            "V-200",
            "Vendor V-200 (Precision Parts Inc.)",
            credit_rating=3,
            account="V-200-EU",
            fraud_risk_score=0.938,
            status="High Risk - 3 Overbilling Patterns"
        )

        # 3. Load Products & Components
        prod_df = loader.load_table("Product")
        for _, row in prod_df.head(50).iterrows():
            pid = str(row.get("ProductID", ""))
            pname = str(row.get("Name", f"Product {pid}"))
            cost = float(row.get("StandardCost", 0.0) or 0.0)
            price = float(row.get("ListPrice", 0.0) or 0.0)
            is_assembly = int(row.get("FinishedGoodsFlag", 1) or 1) == 1

            etype = EntityType.PRODUCT if is_assembly else EntityType.COMPONENT
            kg.add_node(
                etype,
                pid,
                pname,
                standard_cost=cost,
                list_price=price,
                product_number=row.get("ProductNumber", "")
            )

        # 4. Anchor Product & Component for the Bicycle causal chain
        comp_frame = kg.add_node(
            EntityType.COMPONENT,
            "COMP-775",
            "Bicycle High-Tension Frame Assembly",
            standard_cost=210.0,
            vendor_lead_time_days=18
        )

        prod_bike = kg.add_node(
            EntityType.PRODUCT,
            "PROD-980",
            "Touring-3000 Performance Bicycle",
            standard_cost=740.0,
            list_price=1250.0
        )

        # Link Vendor V-200 -> Component COMP-775
        kg.add_edge(
            EntityType.VENDOR, "V-200",
            RelationType.SUPPLIES,
            EntityType.COMPONENT, "COMP-775",
            delay_days=4,
            lead_time_status="Late"
        )

        # Link Component COMP-775 -> Product PROD-980
        kg.add_edge(
            EntityType.COMPONENT, "COMP-775",
            RelationType.PART_OF,
            EntityType.PRODUCT, "PROD-980",
            assembly_qty=1.0
        )

        # 5. Work Order WO-1234
        wo1234 = kg.add_node(
            EntityType.WORK_ORDER,
            "WO-1234",
            "Work Order WO-1234 (Bicycle Assembly)",
            order_qty=200,
            scrapped_qty=12,
            delay_days=4,
            status="Production Held by Component Delay"
        )

        kg.add_edge(
            EntityType.COMPONENT, "COMP-775",
            RelationType.CAUSES_DELAY_IN,
            EntityType.WORK_ORDER, "WO-1234",
            bottleneck="Component stockout"
        )

        kg.add_edge(
            EntityType.WORK_ORDER, "WO-1234",
            RelationType.PRODUCES,
            EntityType.PRODUCT, "PROD-980"
        )

        # 6. Sales Orders (EU Segment X)
        so_eu = kg.add_node(
            EntityType.SALES_ORDER,
            "SO-4421-4430",
            "EU Segment X Bicycle Deliveries",
            total_due=48000.0,
            region="Europe",
            payment_terms="Net 60",
            delivery_status="Delayed by WO-1234 hold"
        )

        kg.add_edge(
            EntityType.WORK_ORDER, "WO-1234",
            RelationType.CAUSES_DELAY_IN,
            EntityType.SALES_ORDER, "SO-4421-4430",
            affected_shipment_val=48000.0
        )

        # 7. Cash Position
        cash_node = kg.add_node(
            EntityType.CASH_POSITION,
            "CASH-Q3",
            "Executive Cash Position",
            current_balance=2300000.0,
            delta_q2_pct=-11.2,
            dso_days=61,
            baseline_dso=42,
            projected_shortfall_days=23
        )

        kg.add_edge(
            EntityType.SALES_ORDER, "SO-4421-4430",
            RelationType.IMPACTS_CASH,
            EntityType.CASH_POSITION, "CASH-Q3",
            mechanism="Collection lag extension from 42 to 61 days"
        )

        # 8. Purchase Order PO-8871
        po8871 = kg.add_node(
            EntityType.PURCHASE_ORDER,
            "PO-8871",
            "Purchase Order PO-8871",
            vendor_id="V-200",
            total_due=14800.0,
            status="Delayed (4 days late)"
        )

        kg.add_edge(
            EntityType.VENDOR, "V-200",
            RelationType.PURCHASED_FROM,
            EntityType.PURCHASE_ORDER, "PO-8871"
        )

        self.is_built = True
        return kg.query_subgraph(limit=10)


builder = KnowledgeGraphBuilder()
