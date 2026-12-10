"""
API Route — Digital Twin State & What-If Simulations
"""
from fastapi import APIRouter
from app.layer3_digital_twin.state import digital_twin
from app.layer3_digital_twin.simulator import simulator, SimulationRequest

router = APIRouter(prefix="/digital-twin", tags=["Digital Twin"])


@router.get("/state")
def get_state():
    return digital_twin.get_live_state()


@router.post("/simulate")
def run_simulation(req: SimulationRequest):
    return simulator.run_simulation(req)
