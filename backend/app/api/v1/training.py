"""Training modules, completions, certificates."""
from datetime import datetime, timezone
from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_worker_profile
from app.models.models import TrainingCompletion, TrainingModule, WorkerProfile

router = APIRouter(prefix="/training", tags=["training"])


@router.get("/modules")
async def list_modules(profile: WorkerProfile = Depends(get_worker_profile), db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(TrainingModule).where(TrainingModule.is_active.is_(True)))
    modules = res.scalars().all()
    cres = await db.execute(select(TrainingCompletion).where(TrainingCompletion.worker_id == profile.id))
    comps = {c.module_id: c for c in cres.scalars().all()}
    return [
        {
            "id": str(m.id),
            "code": m.code,
            "title": m.title,
            "description": m.description,
            "category": m.category,
            "duration_minutes": m.duration_minutes,
            "video_url": m.video_url,
            "is_mandatory": m.is_mandatory,
            "completed": m.id in comps and comps[m.id].completed_at is not None,
            "passed": comps[m.id].assessment_passed if m.id in comps else None,
            "certificate_url": comps[m.id].certificate_url if m.id in comps else None,
        }
        for m in modules
    ]


@router.get("/modules/{module_id}")
async def get_module(module_id: UUID, db: AsyncSession = Depends(get_db), _=Depends(get_worker_profile)):
    res = await db.execute(select(TrainingModule).where(TrainingModule.id == module_id))
    m = res.scalar_one_or_none()
    if not m:
        raise HTTPException(status_code=404, detail="Module not found")
    return {
        "id": str(m.id),
        "code": m.code,
        "title": m.title,
        "description": m.description,
        "content_url": m.content_url,
        "video_url": m.video_url,
        "duration_minutes": m.duration_minutes,
        "assessment": [{"question": q.get("question"), "options": q.get("options")} for q in (m.assessment or [])],
        "pass_percent": m.pass_percent,
    }


@router.post("/modules/{module_id}/assessment/submit")
async def submit_assessment(
    module_id: UUID,
    answers: List[int],
    profile: WorkerProfile = Depends(get_worker_profile),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(TrainingModule).where(TrainingModule.id == module_id))
    m = res.scalar_one_or_none()
    if not m or not m.assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    correct = 0
    for idx, q in enumerate(m.assessment):
        if idx < len(answers) and answers[idx] == q.get("correct_index"):
            correct += 1
    score = int((correct / len(m.assessment)) * 100) if m.assessment else 0
    passed = score >= m.pass_percent
    cres = await db.execute(select(TrainingCompletion).where(TrainingCompletion.worker_id == profile.id, TrainingCompletion.module_id == module_id))
    comp = cres.scalar_one_or_none()
    if not comp:
        comp = TrainingCompletion(worker_id=profile.id, module_id=module_id)
        db.add(comp)
        await db.flush()
    comp.attempts = (comp.attempts or 0) + 1
    comp.assessment_score = score
    comp.assessment_passed = passed
    if passed:
        comp.completed_at = datetime.now(timezone.utc)
        comp.certificate_url = f"https://certs.nurseconnect.example/{comp.id}.pdf"
    await db.commit()
    return {"score": score, "passed": passed, "certificate_url": comp.certificate_url, "attempts": comp.attempts}
