"""
API Route — Traceable Evidence Trail
Provides row-level deterministic provenance for all claims.
"""
from fastapi import APIRouter
from app.layer5_agents.neural_symbolic import reasoner

router = APIRouter(prefix="/evidence", tags=["Evidence Trail"])


@router.get("")
def get_evidence_trail():
    return reasoner.evaluate_causal_chain()
