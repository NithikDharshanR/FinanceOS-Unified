"""
API Route — 30-Function Master Registry & Operational Verification
Exposes the complete function manifest from the PDF and runs end-to-end self-tests.
"""
from fastapi import APIRouter
from app.core.all_functions import function_registry

router = APIRouter(prefix="/functions", tags=["30 Functions Registry"])


@router.get("")
def list_all_functions():
    """List all 30 functions defined in the PDF specification with layer, tool, and role."""
    manifest = function_registry.get_functions_manifest()
    return {
        "total_functions": len(manifest),
        "manifest": manifest
    }


@router.get("/verify-all")
@router.post("/verify-all")
def verify_all_30_functions():
    """Execute live operational verification across all 30 functions."""
    return function_registry.verify_all_30_functions()
