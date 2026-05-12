"""Worker endpoints: profile, search, public, availability, bank, kit, documents."""
from datetime import datetime, timezone
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import (
    CurrentUser,
    get_current_user,
    get_worker_profile,
    require_roles,
)
from app.models.enums import UserRole, WorkerAvailability, WorkerOnboardingStatus
from app.models.models import (
    User,
    WorkerCertificate,
    WorkerDocument,
    WorkerKitItem,
    WorkerProfile,
)
from app.schemas.schemas import (
    AvailabilityToggleRequest,
    BankDetailsUpdate,
    WorkerProfileOut,
    WorkerProfileUpdate,
    WorkerPublicOut,
    WorkerSearchQuery,
)

router = APIRouter(prefix="/workers", tags=["workers"])


@router.get("/me", response_model=WorkerProfileOut)
async def my_worker_profile(profile: WorkerProfile = Depends(get_worker_profile)):
    return WorkerProfileOut.model_validate(profile)


@router.put("/me", response_model=WorkerProfileOut)
async def update_my_worker_profile(
    payload: WorkerProfileUpdate,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    await db.commit()
    await db.refresh(profile)
    return WorkerProfileOut.model_validate(profile)


@router.put("/me/availability", response_model=WorkerProfileOut)
async def toggle_availability(
    payload: AvailabilityToggleRequest,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    profile.availability = payload.availability
    await db.commit()
    await db.refresh(profile)
    return WorkerProfileOut.model_validate(profile)


@router.put("/me/bank-details", response_model=WorkerProfileOut)
async def update_bank_details(
    payload: BankDetailsUpdate,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    profile.bank_account_holder = payload.bank_account_holder
    profile.bank_account_number = payload.bank_account_number
    profile.bank_ifsc = payload.bank_ifsc
    await db.commit()
    await db.refresh(profile)
    return WorkerProfileOut.model_validate(profile)


@router.get("/search", response_model=List[WorkerPublicOut])
async def search_workers(
    city: Optional[str] = None,
    min_tier: Optional[str] = None,
    gender: Optional[str] = None,
    available_only: bool = False,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current: CurrentUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Search workers — accessible by consumers and admins."""
    if current.role not in (UserRole.consumer, UserRole.admin_ops, UserRole.admin_super):
        raise HTTPException(status_code=403, detail="Not authorised")

    conds = [WorkerProfile.onboarding_status == WorkerOnboardingStatus.approved]
    if city:
        conds.append(WorkerProfile.base_city == city)
    if gender:
        conds.append(WorkerProfile.gender == gender)
    if available_only:
        conds.append(WorkerProfile.availability == WorkerAvailability.online)
    if min_tier:
        conds.append(WorkerProfile.tier == min_tier)

    stmt = (
        select(WorkerProfile, User)
        .join(User, User.id == WorkerProfile.user_id)
        .where(and_(*conds))
        .order_by(WorkerProfile.rating_average.desc(), WorkerProfile.completed_visits_count.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    res = await db.execute(stmt)
    items = []
    for wp, user in res.all():
        items.append(
            WorkerPublicOut(
                id=wp.id,
                full_name=user.full_name,
                avatar_url=user.avatar_url,
                tier=wp.tier,
                gender=wp.gender,
                bio=wp.bio,
                years_of_experience=wp.years_of_experience,
                languages_spoken=wp.languages_spoken,
                specialisations=wp.specialisations,
                rating_average=wp.rating_average,
                rating_count=wp.rating_count,
                completed_visits_count=wp.completed_visits_count,
                availability=wp.availability,
                base_city=wp.base_city,
            )
        )
    return items


@router.get("/{worker_id}/public", response_model=WorkerPublicOut)
async def public_worker_profile(worker_id: UUID, db: AsyncSession = Depends(get_db), current: CurrentUser = Depends(get_current_user)):
    res = await db.execute(
        select(WorkerProfile, User).join(User, User.id == WorkerProfile.user_id).where(WorkerProfile.id == worker_id)
    )
    row = res.first()
    if not row:
        raise HTTPException(status_code=404, detail="Worker not found")
    wp, user = row
    return WorkerPublicOut(
        id=wp.id,
        full_name=user.full_name,
        avatar_url=user.avatar_url,
        tier=wp.tier,
        gender=wp.gender,
        bio=wp.bio,
        years_of_experience=wp.years_of_experience,
        languages_spoken=wp.languages_spoken,
        specialisations=wp.specialisations,
        rating_average=wp.rating_average,
        rating_count=wp.rating_count,
        completed_visits_count=wp.completed_visits_count,
        availability=wp.availability,
        base_city=wp.base_city,
    )


# ----- Documents -----
@router.post("/me/documents")
async def upload_document(
    document_type: str,
    cloudinary_url: str,
    cloudinary_public_id: str,
    document_number: Optional[str] = None,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    doc = WorkerDocument(
        worker_id=profile.id,
        document_type=document_type,
        document_number=document_number,
        cloudinary_url=cloudinary_url,
        cloudinary_public_id=cloudinary_public_id,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return {"id": str(doc.id), "verification_status": doc.verification_status}


@router.get("/me/documents")
async def list_documents(profile: WorkerProfile = Depends(get_worker_profile), db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(WorkerDocument).where(WorkerDocument.worker_id == profile.id))
    docs = res.scalars().all()
    return [
        {
            "id": str(d.id),
            "document_type": d.document_type,
            "document_number": d.document_number,
            "cloudinary_url": d.cloudinary_url,
            "verification_status": d.verification_status,
            "valid_until": d.valid_until.isoformat() if d.valid_until else None,
            "created_at": d.created_at.isoformat(),
        }
        for d in docs
    ]


# ----- Certificates -----
@router.get("/me/certificates")
async def list_certificates(profile: WorkerProfile = Depends(get_worker_profile), db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(WorkerCertificate).where(WorkerCertificate.worker_id == profile.id))
    items = res.scalars().all()
    return [
        {
            "id": str(c.id),
            "name": c.name,
            "issued_by": c.issued_by,
            "issued_on": c.issued_on.isoformat() if c.issued_on else None,
            "valid_until": c.valid_until.isoformat() if c.valid_until else None,
            "cloudinary_url": c.cloudinary_url,
        }
        for c in items
    ]


# ----- Kit -----
@router.get("/me/kit")
async def list_kit(profile: WorkerProfile = Depends(get_worker_profile), db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(WorkerKitItem).where(WorkerKitItem.worker_id == profile.id))
    return [
        {
            "id": str(k.id),
            "item_code": k.item_code,
            "item_name": k.item_name,
            "is_present": k.is_present,
            "last_checked_at": k.last_checked_at.isoformat() if k.last_checked_at else None,
            "notes": k.notes,
        }
        for k in res.scalars().all()
    ]


@router.put("/me/kit/{kit_id}")
async def update_kit_item(
    kit_id: UUID,
    is_present: bool,
    notes: Optional[str] = None,
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(WorkerKitItem).where(WorkerKitItem.id == kit_id, WorkerKitItem.worker_id == profile.id))
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Kit item not found")
    item.is_present = is_present
    item.notes = notes
    item.last_checked_at = datetime.now(timezone.utc)
    # Update kit_complete flag on profile
    all_items_res = await db.execute(select(WorkerKitItem).where(WorkerKitItem.worker_id == profile.id))
    profile.kit_complete = all(i.is_present for i in all_items_res.scalars().all())
    await db.commit()
    return {"ok": True, "kit_complete": profile.kit_complete}


# ----- Earnings -----
@router.get("/me/earnings")
async def my_earnings(profile: WorkerProfile = Depends(get_worker_profile), db: AsyncSession = Depends(get_db)):
    from app.models.models import WorkerPayout
    res = await db.execute(select(WorkerPayout).where(WorkerPayout.worker_id == profile.id).order_by(WorkerPayout.created_at.desc()))
    payouts = res.scalars().all()
    total_paid = sum((p.net_amount for p in payouts if p.status.value == "paid"), 0)
    total_pending = sum((p.net_amount for p in payouts if p.status.value in ("pending", "on_hold", "processing")), 0)
    return {
        "total_paid": float(total_paid),
        "total_pending": float(total_pending),
        "payouts": [
            {
                "id": str(p.id),
                "booking_id": str(p.booking_id),
                "gross_amount": float(p.gross_amount),
                "tds_deducted": float(p.tds_deducted),
                "net_amount": float(p.net_amount),
                "status": p.status.value,
                "paid_at": p.paid_at.isoformat() if p.paid_at else None,
                "created_at": p.created_at.isoformat(),
            }
            for p in payouts
        ],
    }
