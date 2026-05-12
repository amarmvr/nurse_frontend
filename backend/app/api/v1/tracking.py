"""Tracking: live location updates + WebSocket subscription."""
from datetime import datetime, timezone
from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, get_worker_profile
from app.core.security import decode_token
from app.models.models import Booking, ConsumerProfile, User, WorkerLocationLog, WorkerProfile
from app.schemas.schemas import LocationUpdate
from app.websockets.manager import booking_topic, manager, user_topic

router = APIRouter(tags=["tracking"])


@router.post("/tracking/location")
async def post_location(
    payload: LocationUpdate,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    log = WorkerLocationLog(
        worker_id=profile.id,
        booking_id=payload.booking_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        accuracy_metres=payload.accuracy_metres,
        is_offline=payload.is_offline,
        synced_at=None if payload.is_offline else datetime.now(timezone.utc),
    )
    db.add(log)
    await db.commit()
    if payload.booking_id:
        await manager.broadcast(
            booking_topic(payload.booking_id),
            {
                "type": "location.update",
                "worker_id": str(profile.id),
                "latitude": float(payload.latitude),
                "longitude": float(payload.longitude),
                "ts": datetime.now(timezone.utc).isoformat(),
            },
        )
    return {"ok": True}


@router.get("/tracking/booking/{booking_id}/latest")
async def latest_location(booking_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    res = await db.execute(
        select(WorkerLocationLog)
        .where(WorkerLocationLog.booking_id == booking_id)
        .order_by(WorkerLocationLog.recorded_at.desc())
        .limit(1)
    )
    last = res.scalar_one_or_none()
    if not last:
        return None
    return {
        "worker_id": str(last.worker_id),
        "latitude": float(last.latitude),
        "longitude": float(last.longitude),
        "accuracy_metres": last.accuracy_metres,
        "recorded_at": last.recorded_at.isoformat(),
    }


# ----- WebSocket: live tracking + escalation feed -----
@router.websocket("/ws/booking/{booking_id}")
async def ws_booking(websocket: WebSocket, booking_id: UUID, token: str | None = None, db: AsyncSession = Depends(get_db)):
    # Auth via query token
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    try:
        claims = decode_token(token)
    except ValueError:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    user_id = UUID(claims["sub"])
    # Verify user has access
    bres = await db.execute(select(Booking).where(Booking.id == booking_id))
    b = bres.scalar_one_or_none()
    if not b:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    cres = await db.execute(select(ConsumerProfile).where(ConsumerProfile.id == b.consumer_id))
    cp = cres.scalar_one_or_none()
    wres = await db.execute(select(WorkerProfile).where(WorkerProfile.id == b.worker_id)) if b.worker_id else None
    wp = wres.scalar_one_or_none() if wres else None
    allowed = (cp and cp.user_id == user_id) or (wp and wp.user_id == user_id) or claims.get("role", "").startswith("admin")
    if not allowed:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    topic = booking_topic(booking_id)
    await manager.connect(websocket, topic)
    try:
        while True:
            # keep-alive; client may send pings
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        await manager.disconnect(websocket, topic)


@router.websocket("/ws/user")
async def ws_user(websocket: WebSocket, token: str | None = None):
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    try:
        claims = decode_token(token)
    except ValueError:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    user_id = UUID(claims["sub"])
    topic = user_topic(user_id)
    await manager.connect(websocket, topic)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        await manager.disconnect(websocket, topic)
