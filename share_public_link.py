"""
FinanceOS Unified — Share Public Link Utility
Creates an instant public HTTPS tunnel so you can share the platform with anyone outside your network.
"""
import subprocess
import time
import sys


def start_localtunnel(port=8000):
    print(f"[*] Creating public HTTPS shareable link for port {port} via localtunnel...")
    print("[*] Please wait a few seconds...\n")
    try:
        proc = subprocess.Popen(
            ["npx", "localtunnel", "--port", str(port)],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True
        )
        for line in proc.stdout:
            if "your url is:" in line.lower() or "https://" in line:
                print("=" * 65)
                print("  PUBLIC SHAREABLE LINK (Send this to anyone):")
                print(" ", line.strip())
                print("=" * 65)
                print("\n  This link connects directly to your live FinanceOS platform.")
                print("  Keep this window open while sharing. Press Ctrl+C to close.")
                break
        proc.wait()
    except KeyboardInterrupt:
        print("\n[*] Tunnel closed.")
    except Exception as e:
        print(f"[!] Error creating tunnel: {e}")


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    start_localtunnel(port)
