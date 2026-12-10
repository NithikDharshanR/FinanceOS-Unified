"""
WebSocket Connection Manager — Real-Time Push Events
Broadcasts alerts, notifications, chat history updates, and DT state changes.
"""
import json
import asyncio
from typing import List, Dict, Any
from fastapi import WebSocket
from datetime import datetime


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        # Send welcome handshake
        await self.send_personal(websocket, {
            "type": "connected",
            "timestamp": datetime.now().isoformat(),
            "message": "Real-time feed connected"
        })

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def send_personal(self, websocket: WebSocket, data: Dict[str, Any]):
        try:
            await websocket.send_text(json.dumps(data))
        except Exception:
            self.disconnect(websocket)

    async def broadcast(self, data: Dict[str, Any]):
        """Broadcast to all connected clients"""
        dead = []
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(data))
            except Exception:
                dead.append(connection)
        for d in dead:
            self.disconnect(d)

    async def broadcast_alert(self, alert: Dict[str, Any]):
        await self.broadcast({
            "type": "new_alert",
            "timestamp": datetime.now().isoformat(),
            "payload": alert
        })

    async def broadcast_chat_update(self, brief: Dict[str, Any]):
        await self.broadcast({
            "type": "chat_history_update",
            "timestamp": datetime.now().isoformat(),
            "payload": brief
        })

    async def broadcast_twin_update(self, state: Dict[str, Any]):
        await self.broadcast({
            "type": "twin_state_update",
            "timestamp": datetime.now().isoformat(),
            "payload": state
        })

    async def broadcast_notification(self, message: str, level: str = "info"):
        await self.broadcast({
            "type": "notification",
            "timestamp": datetime.now().isoformat(),
            "payload": {"message": message, "level": level}
        })


# Global singleton
ws_manager = ConnectionManager()
