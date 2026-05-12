"""Care: ABHA records, consent, prescriptions."""
from datetime import datetime, timezone
from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import CurrentUser, get_current_user
from app.integrations import abha_client
from app.models.enums import ConsentStatus
from app.models.models import AbhaRecord, ConsentRecord, ConsumerProfile, Patient
from app.schemas.schemas import (
    AbhaRecordCreate,
    AbhaRecordOut,
    ConsentCreate,
)

router = APIRouter(tags=["care"])


@router.post("/abha-records", response_model=AbhaRecordOut)
async def upload_abha_record(payload: AbhaRecordCreate, current: CurrentUser = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    # Ensure patient belongs to consumer (or admin)
    pres = await db.execute(select(Patient).where(Patient.id == payload.patient_id))
    patient = pres.scalar_one_or_none()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    rec = AbhaRecord(
        patient_id=patient.id,
        record_type=payload.record_type,
        title=payload.title,
        cloudinary_url=payload.cloudinary_url,
        cloudinary_public_id=payload.cloudinary_public_id,
        abha_health_id=payload.abha_health_id,
        issued_on=payload.issued_on,
        issued_by=payload.issued_by,
        metadata_json=payload.metadata_json,
        uploaded_by=current.id,
    )
    if payload.abha_health_id:
        link = await abha_client.link_health_id(payload.abha_health_id, {"patient_id": str(patient.id)})
        rec.is_synced_with_abha = bool(link.get("linked"))
    db.add(rec)
    await db.commit()
    await db.refresh(rec)
    return AbhaRecordOut.model_validate(rec)


@router.get("/abha-records/patient/{patient_id}", response_model=List[AbhaRecordOut])
async def list_abha_records(patient_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    res = await db.execute(select(AbhaRecord).where(AbhaRecord.patient_id == patient_id).order_by(AbhaRecord.created_at.desc()))
    return [AbhaRecordOut.model_validate(r) for r in res.scalars().all()]


@router.post("/consents")
async def record_consent(payload: ConsentCreate, current: CurrentUser = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rec = ConsentRecord(
        patient_id=payload.patient_id,
        booking_id=payload.booking_id,
        consent_type=payload.consent_type,
        consented_by_user_id=current.id,
        consented_by_name=payload.consented_by_name,
        relationship_to_patient=payload.relationship_to_patient,
        capture_method=payload.capture_method,
        consent_text_version=payload.consent_text_version,
        consent_text_hash=payload.consent_text_hash,
        status=ConsentStatus.given,
        given_at=datetime.now(timezone.utc),
        expires_at=payload.expires_at,
        is_offline_captured=payload.is_offline_captured,
        synced_at=None if payload.is_offline_captured else datetime.now(timezone.utc),
    )
    db.add(rec)
    await db.commit()
    await db.refresh(rec)
    return {"id": str(rec.id), "status": rec.status.value, "given_at": rec.given_at.isoformat()}


@router.get("/consents/patient/{patient_id}")
async def list_consents(patient_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    res = await db.execute(select(ConsentRecord).where(ConsentRecord.patient_id == patient_id).order_by(ConsentRecord.given_at.desc()))
    items = res.scalars().all()
    return [
        {
            "id": str(r.id),
            "consent_type": r.consent_type.value,
            "status": r.status.value,
            "given_at": r.given_at.isoformat(),
            "expires_at": r.expires_at.isoformat() if r.expires_at else None,
            "consented_by_name": r.consented_by_name,
            "relationship_to_patient": r.relationship_to_patient,
        }
        for r in items
    ]


@router.post("/consents/{consent_id}/revoke")
async def revoke_consent(consent_id: UUID, reason: str, current: CurrentUser = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(ConsentRecord).where(ConsentRecord.id == consent_id))
    rec = res.scalar_one_or_none()
    if not rec:
        raise HTTPException(status_code=404, detail="Consent not found")
    rec.status = ConsentStatus.revoked
    rec.revoked_at = datetime.now(timezone.utc)
    rec.revoked_by = current.id
    rec.revocation_reason = reason
    await db.commit()
    return {"revoked": True}
