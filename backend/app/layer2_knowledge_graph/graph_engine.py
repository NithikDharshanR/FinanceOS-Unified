"""
Layer 2 — In-Memory Knowledge Graph Engine
High-performance graph traversal, multi-hop causal tracing, and semantic retrieval
"""
from typing import Dict, List, Optional, Any, Set, Tuple
from collections import deque
from app.layer2_knowledge_graph.ontology import EntityType, RelationType, GraphNode, GraphEdge


class EnterpriseKnowledgeGraph:
    """
    In-memory semantic graph with multi-hop causal reasoning capabilities.
    Resolves the L3 computational overhead constraint by providing sub-millisecond
    in-memory graph navigation over the enterprise operational network.
    """
    def __init__(self):
        self.nodes: Dict[str, GraphNode] = {}
        # Adjacency: source_key -> List[GraphEdge]
        self.out_edges: Dict[str, List[GraphEdge]] = {}
        # Inverted adjacency: target_key -> List[GraphEdge]
        self.in_edges: Dict[str, List[GraphEdge]] = {}

    def add_node(self, entity_type: EntityType, node_id: str, name: str, **properties) -> GraphNode:
        node = GraphNode(
            id=str(node_id),
            entity_type=entity_type,
            name=name,
            properties=properties
        )
        self.nodes[node.key] = node
        if node.key not in self.out_edges:
            self.out_edges[node.key] = []
        if node.key not in self.in_edges:
            self.in_edges[node.key] = []
        return node

    def add_edge(
        self,
        source_type: EntityType,
        source_id: str,
        relation: RelationType,
        target_type: EntityType,
        target_id: str,
        weight: float = 1.0,
        **properties
    ) -> Optional[GraphEdge]:
        s_key = f"{source_type.value}:{source_id}"
        t_key = f"{target_type.value}:{target_id}"

        # Ensure both nodes exist or create placeholders
        if s_key not in self.nodes:
            self.add_node(source_type, source_id, f"{source_type.value}_{source_id}")
        if t_key not in self.nodes:
            self.add_node(target_type, target_id, f"{target_type.value}_{target_id}")

        edge = GraphEdge(
            source_key=s_key,
            relation=relation,
            target_key=t_key,
            weight=weight,
            properties=properties
        )
        self.out_edges[s_key].append(edge)
        self.in_edges[t_key].append(edge)
        return edge

    def get_node(self, entity_type: EntityType, node_id: str) -> Optional[GraphNode]:
        return self.nodes.get(f"{entity_type.value}:{node_id}")

    def get_neighbors(self, node_key: str, relation: Optional[RelationType] = None) -> List[Tuple[GraphEdge, GraphNode]]:
        """Return all outbound neighbors, optionally filtered by relation type."""
        results = []
        for edge in self.out_edges.get(node_key, []):
            if relation is None or edge.relation == relation:
                target_node = self.nodes.get(edge.target_key)
                if target_node:
                    results.append((edge, target_node))
        return results

    def find_causal_path(self, start_key: str, end_key: str, max_depth: int = 6) -> Optional[List[Dict[str, Any]]]:
        """
        Multi-hop pathfinding (BFS) connecting an upstream trigger to a downstream effect.
        Directly implements the research architecture:
        Supplier -> Procurement -> Inventory -> Production -> Sales -> Receivables -> Cash.
        """
        if start_key not in self.nodes or end_key not in self.nodes:
            return None

        queue = deque([(start_key, [])])
        visited: Set[str] = {start_key}

        while queue:
            curr_key, path = queue.popleft()
            curr_node = self.nodes[curr_key]

            if curr_key == end_key:
                # Build complete path details
                return path + [{"node": curr_node.dict(), "edge": None}]

            if len(path) >= max_depth:
                continue

            for edge in self.out_edges.get(curr_key, []):
                next_key = edge.target_key
                if next_key not in visited:
                    visited.add(next_key)
                    step = {
                        "node": curr_node.dict(),
                        "edge": edge.dict()
                    }
                    queue.append((next_key, path + [step]))

        return None

    def query_subgraph(self, entity_type: Optional[EntityType] = None, limit: int = 50) -> Dict[str, Any]:
        """Query nodes and edges for visualization or synthesis."""
        matching_nodes = [
            n.dict() for n in self.nodes.values()
            if entity_type is None or n.entity_type == entity_type
        ][:limit]

        node_keys = {n["key"] for n in matching_nodes}
        matching_edges = []
        for edges in self.out_edges.values():
            for e in edges:
                if e.source_key in node_keys or e.target_key in node_keys:
                    matching_edges.append(e.dict())

        return {
            "node_count": len(self.nodes),
            "edge_count": sum(len(e) for e in self.out_edges.values()),
            "sample_nodes": matching_nodes,
            "sample_edges": matching_edges[:limit]
        }


# Global graph instance
kg = EnterpriseKnowledgeGraph()
