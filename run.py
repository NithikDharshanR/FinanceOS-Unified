"""
FinanceOS Unified — Single Link Launcher
Runs the complete platform (React Frontend + FastAPI Intelligence Backend) on a Single Port.
"""
import os
import sys
import socket
from pathlib import Path

# Add backend directory to path
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))


def get_local_ip():
    """Get the local network IP so others on LAN can access the platform."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def print_banner(port=8000):
    ip = get_local_ip()
    print("=" * 70)
    print("  EFDMF / FinanceOS — Unified Enterprise Platform")
    print("  Single-Link Runner: Frontend UI + 6-Layer Intelligence Backend")
    print("=" * 70)
    print(f"\n  [Local Link]              http://localhost:{port}/")
    print(f"  [Share With Others (LAN)] http://{ip}:{port}/")
    print(f"  [API Documentation]       http://localhost:{port}/docs")
    print(f"  [30-Function Audit]       http://localhost:{port}/api/functions/verify-all\n")
    print("  Serving all 8 Executive Screens:")
    print("    1. Overview (Home Dashboard)")
    print("    2. Executive Copilot (14-Step Reasoning & Decision Brief)")
    print("    3. Proactive Alerts & Notifications")
    print("    4. Enterprise Digital Twin & What-If Simulator")
    print("    5. Reports & Decision History")
    print("    6. Full Traceable Evidence Trail (6/6 Verified)")
    print("    7. Dedicated Full Decision Brief")
    print("    8. Help & Support Knowledge Center")
    print("=" * 70)
    print("  Press Ctrl+C to stop.\n")


if __name__ == "__main__":
    import uvicorn
    from app.main import app
    port = int(os.environ.get("PORT", 8000))
    print_banner(port)
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=False)
