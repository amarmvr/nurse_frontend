"""Booking lifecycle: create, accept, cancel, list, escalate."""
from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import (
    CurrentUser,
    get_consumer_profile,
    get_current_user,
    get_worker_profile,
    is_admin,
)
from app.models.enums import (
    BookingStatus,
    BookingType,
    EscalationLevel,
    EscalationStatus,
    PackageBookingStatus,
    UserRole,
    VisitStatus,
)
from app.models.models import (
    Booking,
    CarePackage,
    CarePackageBooking,
    ConsumerProfile,
    Escalation,
    Patient,
    ServiceCatalogue,
    SubsidyEligibility,
    VisitRecord,
    WorkerProfile,
)
from app.schemas.schemas import (
    BookingCancelRequest,
    BookingCreate,
    BookingOut,
    EscalationCreateRequest,
)
from app.services.clinical_engine import compute_sla_breach, get_escalation_metadata
from app.services.common_services import audit, notify_parties, send_notification
from app.websockets.manager import booking_topic, manager

router = APIRouter(prefix="/bookings", tags=["bookings"])


def _gen_booking_ref() -> str:
    return f"NC{datetime.now().strftime('%y%m%d')}{uuid4().hex[:6].upper()}"


@router.post("/", response_model=BookingOut)
async def create_booking(
    payload: BookingCreate,
    profile: ConsumerProfile = Depends(get_consumer_profile),
    db: AsyncSession = Depends(get_db),
):
    if not payload.service_id and not payload.package_id:
        raise HTTPException(status_code=400, detail="Either service_id or package_id required")

    # Verify patient belongs to consumer
    pres = await db.execute(select(Patient).where(Patient.id == payload.patient_id, Patient.consumer_id == profile.id))
    patient = pres.scalar_one_or_none()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    service: Optional[ServiceCatalogue] = None
    package: Optional[CarePackage] = None
    base_amount = Decimal("0")
    duration = 60

    if payload.service_id:
        sres = await db.execute(select(ServiceCatalogue).where(ServiceCatalogue.id == payload.service_id, ServiceCatalogue.is_active.is_(True)))
        service = sres.scalar_one_or_none()
        if not service:
            raise HTTPException(status_code=404, detail="Service not found")
        base_amount = service.base_price
        duration = service.duration_minutes

    if payload.package_id:
        kres = await db.execute(select(CarePackage).where(CarePackage.id == payload.package_id, CarePackage.is_active.is_(True)))
        package = kres.scalar_one_or_none()
        if not package:
            raise HTTPException(status_code=404, detail="Care package not found")
        base_amount = package.per_visit_price or package.package_price or Decimal("0")

    surge_amount = Decimal("0")
    if payload.is_urgent and service:
        surge_amount = (base_amount * Decimal(service.urgent_surge_pct) / 100)

    # Subsidy
    sub_res = await db.execute(select(SubsidyEligibility).where(SubsidyEligibility.consumer_id == profile.id, SubsidyEligibility.verified.is_(True)))
    subsidy = sub_res.scalar_one_or_none()
    subsidy_amount = Decimal("0")
    if subsidy and subsidy.subsidy_percent > 0:
        subsidy_amount = (base_amount + surge_amount) * subsidy.subsidy_percent / 100
        if subsidy.max_discount_per_booking:
            subsidy_amount = min(subsidy_amount, subsidy.max_discount_per_booking)

    tax_amount = Decimal("0")  # CGST/SGST – left at 0 unless configured
    total = base_amount + surge_amount - subsidy_amount + tax_amount

    booking = Booking(
        booking_ref=_gen_booking_ref(),
        consumer_id=profile.id,
        patient_id=patient.id,
        booking_type=payload.booking_type,
        service_id=payload.service_id,
        package_id=payload.package_id,
        worker_id=payload.preferred_worker_id,
        status=BookingStatus.pending_payment,
        scheduled_date=payload.scheduled_date,
        scheduled_start_time=payload.scheduled_start_time,
        scheduled_duration_minutes=duration,
        is_urgent=payload.is_urgent,
        address_snapshot=payload.address.model_dump(),
        latitude=payload.latitude,
        longitude=payload.longitude,
        base_amount=base_amount,
        surge_amount=surge_amount,
        subsidy_amount=subsidy_amount,
        tax_amount=tax_amount,
        total_amount=total,
        special_instructions=payload.special_instructions,
        rule_set_id_snapshot=(service.escalation_rule_set_id if service else (package.escalation_rule_set_id if package else None)),
        checklist_template_id_snapshot=(service.checklist_template_id if service else (package.checklist_template_id if package else None)),
        documentation_template_id_snapshot=(service.documentation_template_id if service else (package.documentation_template_id if package else None)),
    )
    db.add(booking)
    await db.flush()
    await audit(db, profile.user_id, "consumer", "booking.create", "booking", booking.id, {"total": str(total)})
    await db.commit()
    await db.refresh(booking)
    return BookingOut.model_validate(booking)


@router.get("/consumer", response_model=List[BookingOut])
async def my_consumer_bookings(
    status: Optional[BookingStatus] = None,
    profile: ConsumerProfile = Depends(get_consumer_profile),
    db: AsyncSession = Depends(get_db),
):
    conds = [Booking.consumer_id == profile.id]
    if status:
        conds.append(Booking.status == status)
    res = await db.execute(select(Booking).where(and_(*conds)).order_by(Booking.scheduled_date.desc(), Booking.scheduled_start_time.desc()))
    return [BookingOut.model_validate(b) for b in res.scalars().all()]


@router.get("/worker", response_model=List[BookingOut])
async def my_worker_bookings(
    status: Optional[BookingStatus] = None,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    conds = [Booking.worker_id == profile.id]
    if status:
        conds.append(Booking.status == status)
    res = await db.execute(select(Booking).where(and_(*conds)).order_by(Booking.scheduled_date.desc()))
    return [BookingOut.model_validate(b) for b in res.scalars().all()]


@router.get("/worker/new-requests", response_model=List[BookingOut])
async def new_requests(profile: WorkerProfile = Depends(get_worker_profile), db: AsyncSession = Depends(get_db)):
    """Unassigned bookings in the worker's city, ready for them to accept."""
    res = await db.execute(
        select(Booking).where(
            Booking.worker_id.is_(None),
            Booking.status.in_([BookingStatus.confirmed, BookingStatus.rematch_pending]),
        ).order_by(Booking.scheduled_date.asc()).limit(20)
    )
    return [BookingOut.model_validate(b) for b in res.scalars().all()]


@router.get("/{booking_id}", response_model=BookingOut)
async def get_booking(booking_id: UUID, current: CurrentUser = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Booking).where(Booking.id == booking_id))
    b = res.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found")
    # access control
    if current.role == UserRole.consumer:
        cres = await db.execute(select(ConsumerProfile).where(ConsumerProfile.user_id == current.id))
        cp = cres.scalar_one()
        if b.consumer_id != cp.id:
            raise HTTPException(status_code=403, detail="Forbidden")
    elif current.role == UserRole.worker:
        wres = await db.execute(select(WorkerProfile).where(WorkerProfile.user_id == current.id))
        wp = wres.scalar_one()
        if b.worker_id != wp.id:
            raise HTTPException(status_code=403, detail="Forbidden")
    elif not is_admin(current.role):
        raise HTTPException(status_code=403, detail="Forbidden")
    return BookingOut.model_validate(b)


@router.post("/{booking_id}/accept", response_model=BookingOut)
async def accept_booking(
    booking_id: UUID,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Booking).where(Booking.id == booking_id))
    b = res.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found")
    if b.status not in (BookingStatus.confirmed, BookingStatus.rematch_pending):
        raise HTTPException(status_code=400, detail=f"Cannot accept booking in {b.status.value}")
    if b.worker_id and b.worker_id != profile.id:
        raise HTTPException(status_code=400, detail="Booking already assigned")
    b.worker_id = profile.id
    b.status = BookingStatus.assigned
    b.accepted_at = datetime.now(timezone.utc)
    # Create visit record
    visit = VisitRecord(booking_id=b.id, worker_id=profile.id, patient_id=b.patient_id, status=VisitStatus.scheduled)
    db.add(visit)
    await audit(db, profile.user_id, "worker", "booking.accept", "booking", b.id)
    await db.commit()
    await db.refresh(b)
    # Notify consumer
    cres = await db.execute(select(ConsumerProfile).where(ConsumerProfile.id == b.consumer_id))
    cp = cres.scalar_one()
    await send_notification(db, cp.user_id, "booking_accepted", "Nurse Confirmed", f"A nurse has accepted your booking {b.booking_ref}.", {"booking_id": str(b.id)})
    await db.commit()
    await manager.broadcast(booking_topic(b.id), {"type": "booking.accepted", "booking_id": str(b.id), "worker_id": str(profile.id)})
    return BookingOut.model_validate(b)


@router.post("/{booking_id}/cancel", response_model=BookingOut)
async def cancel_booking(
    booking_id: UUID,
    payload: BookingCancelRequest,
    current: CurrentUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Booking).where(Booking.id == booking_id))
    b = res.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found")
    if b.status in (BookingStatus.completed, BookingStatus.cancelled, BookingStatus.in_progress):
        raise HTTPException(status_code=400, detail=f"Cannot cancel booking in {b.status.value}")

    # access
    if current.role == UserRole.consumer:
        cres = await db.execute(select(ConsumerProfile).where(ConsumerProfile.user_id == current.id))
        cp = cres.scalar_one()
        if b.consumer_id != cp.id:
            raise HTTPException(status_code=403, detail="Forbidden")
    elif current.role == UserRole.worker:
        wres = await db.execute(select(WorkerProfile).where(WorkerProfile.user_id == current.id))
        wp = wres.scalar_one()
        if b.worker_id != wp.id:
            raise HTTPException(status_code=403, detail="Forbidden")
    elif not is_admin(current.role):
        raise HTTPException(status_code=403, detail="Forbidden")

    b.status = BookingStatus.cancelled
    b.cancelled_by = current.id
    b.cancelled_at = datetime.now(timezone.utc)
    b.cancellation_reason = payload.reason
    await audit(db, current.id, current.role.value, "booking.cancel", "booking", b.id, {"reason": payload.reason})
    await db.commit()
    await db.refresh(b)
    await manager.broadcast(booking_topic(b.id), {"type": "booking.cancelled", "booking_id": str(b.id)})
    return BookingOut.model_validate(b)


@router.post("/{booking_id}/escalate")
async def escalate_booking(
    booking_id: UUID,
    payload: EscalationCreateRequest,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Booking).where(Booking.id == booking_id, Booking.worker_id == profile.id))
    b = res.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found or not assigned to you")

    vres = await db.execute(select(VisitRecord).where(VisitRecord.booking_id == b.id))
    visit = vres.scalar_one_or_none()

    # Resolve rule set
    from app.models.models import ClinicalRuleSet
    rule_set = None
    if b.rule_set_id_snapshot:
        rres = await db.execute(select(ClinicalRuleSet).where(ClinicalRuleSet.id == b.rule_set_id_snapshot))
        rule_set = rres.scalar_one_or_none()
    meta = get_escalation_metadata(rule_set, payload.level.value) if rule_set else {"notify": ["ops"], "sla_minutes": 30, "auto_call_112": payload.level == EscalationLevel.emergency}

    esc = Escalation(
        booking_id=b.id,
        visit_record_id=visit.id if visit else None,
        worker_id=profile.id,
        patient_id=b.patient_id,
        level=payload.level,
        status=EscalationStatus.open,
        trigger_type=payload.trigger_type,
        trigger_details=payload.trigger_details,
        notes=payload.notes,
        notified_parties=meta.get("notify"),
        sla_minutes=meta.get("sla_minutes"),
        sla_breach_at=compute_sla_breach(meta.get("sla_minutes")),
        auto_call_112=bool(meta.get("auto_call_112")),
        rule_set_id=rule_set.id if rule_set else None,
        rule_set_version=rule_set.version if rule_set else None,
    )
    db.add(esc)
    if visit:
        visit.escalation_triggered = True
    await audit(db, profile.user_id, "worker", "escalation.create", "escalation", esc.id, {"level": payload.level.value})
    await db.commit()
    await db.refresh(esc)
    # Notify parties
    await notify_parties(
        db,
        meta.get("notify", []),
        {"booking_id": str(b.id), "escalation_id": str(esc.id)},
        template_code="escalation_alert",
        title=f"Escalation: {payload.level.value}",
        body=payload.notes,
    )
    await db.commit()
    await manager.broadcast(booking_topic(b.id), {"type": "escalation.created", "level": payload.level.value, "escalation_id": str(esc.id)})
    return {"id": str(esc.id), "level": esc.level.value, "status": esc.status.value, "sla_breach_at": esc.sla_breach_at.isoformat() if esc.sla_breach_at else None}
