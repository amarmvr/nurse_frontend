"""Seed initial DB-driven configuration.

Idempotent: re-running won't duplicate rows.
Creates:
- Default missed visit policy
- Default clinical rule set
- Default checklist + documentation templates
- Default consent text versions
- A starter service catalogue + care package
- A starter training module
- Default data retention schedules
- Default system_configuration keys
- Demo admin + worker + consumer accounts (dev only)
"""
import asyncio
import logging
from datetime import date
from decimal import Decimal

from sqlalchemy import select

from app.core.database import AsyncSessionLocal, Base, engine
from app.models.enums import (
    BillingTrigger,
    ChecklistPhase,
    DrugAllergyEscalation,
    GenderRestriction,
    RetentionAction,
    ServiceCategory,
    UserRole,
    UserStatus,
    VisitFrequency,
    WorkerOnboardingStatus,
    WorkerTier,
)
from app.models.models import (
    CarePackage,
    ChecklistTemplate,
    ClinicalRuleSet,
    ConsentTextVersion,
    ConsumerProfile,
    DataRetentionSchedule,
    DocumentationTemplate,
    FeatureFlag,
    MissedVisitPolicy,
    Patient,
    ServiceCatalogue,
    SubsidyEligibility,
    SystemConfiguration,
    TrainingModule,
    User,
    WorkerKitItem,
    WorkerProfile,
)

logger = logging.getLogger(__name__)


async def ensure_tables() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def _ensure_unique(db, model, lookup: dict, defaults: dict):
    stmt = select(model)
    for k, v in lookup.items():
        stmt = stmt.where(getattr(model, k) == v)
    res = await db.execute(stmt)
    inst = res.scalar_one_or_none()
    if inst:
        return inst, False
    inst = model(**{**lookup, **defaults})
    db.add(inst)
    await db.flush()
    return inst, True


async def seed() -> dict:
    await ensure_tables()
    counts = {}
    async with AsyncSessionLocal() as db:
        # 1. Missed visit policy
        policy, _ = await _ensure_unique(
            db, MissedVisitPolicy,
            {"policy_code": "default_v1"},
            {"name": "Default Missed Visit Policy", "grace_period_minutes": 30, "auto_rematch": True, "rematch_attempts_max": 3, "consumer_refund_pct": Decimal("100"), "worker_penalty_pct": Decimal("0")},
        )

        # 2. Clinical rule set
        rule_set, _ = await _ensure_unique(
            db, ClinicalRuleSet,
            {"rule_set_code": "default_clinical_v1"},
            {
                "name": "Default Clinical Rule Set v1",
                "vital_thresholds": {
                    "bp_systolic": {"warning_high": 160, "critical_high": 180, "warning_low": 90, "critical_low": 70},
                    "bp_diastolic": {"warning_high": 100, "critical_high": 120, "warning_low": 50, "critical_low": 40},
                    "pulse": {"warning_high": 120, "critical_high": 140, "warning_low": 50, "critical_low": 40},
                    "spo2": {"critical_low": 94, "warning_low": 95},
                    "temperature_f": {"warning_high": 101, "critical_high": 103.5},
                    "respiratory_rate": {"warning_high": 24, "critical_high": 30, "warning_low": 10, "critical_low": 8},
                },
                "red_flag_symptoms": [
                    {"symptom": "chest_pain", "escalation_level": "emergency", "notify": ["worker", "family", "ops", "emergency_desk"]},
                    {"symptom": "severe_bleeding", "escalation_level": "emergency", "notify": ["worker", "family", "ops", "emergency_desk"]},
                    {"symptom": "loss_of_consciousness", "escalation_level": "emergency", "notify": ["worker", "family", "ops", "emergency_desk"]},
                    {"symptom": "severe_breathlessness", "escalation_level": "contact_doctor", "notify": ["worker", "family", "ops"]},
                    {"symptom": "high_fever", "escalation_level": "inform_family", "notify": ["worker", "family"]},
                ],
                "allergy_check_required": True,
                "drug_allergy_escalation": DrugAllergyEscalation.block,
                "escalation_levels": {
                    "watch": {"notify": ["worker"], "sla_minutes": 60},
                    "inform_family": {"notify": ["worker", "family"], "sla_minutes": 30},
                    "contact_doctor": {"notify": ["worker", "family", "ops", "doctor"], "sla_minutes": 15},
                    "emergency": {"notify": ["worker", "family", "ops", "emergency_desk"], "sla_minutes": 5, "auto_call_112": True},
                },
                "refusal_of_care_protocol": {"document_required": True, "family_notification": True, "admin_notification": True, "allowed_to_leave": True, "escalation_level": "inform_family"},
                "insurance_coverage_rules": {"covered_when": "all_checks_passed", "not_covered_when": "consent_missing OR checklist_incomplete"},
            },
        )

        # 3. Checklist template
        checklist, _ = await _ensure_unique(
            db, ChecklistTemplate,
            {"code": "generic_visit_v1"},
            {
                "name": "Generic Home Visit Checklist",
                "phase": ChecklistPhase.all,
                "service_codes": ["GENERAL_NURSING", "IV_INFUSION", "WOUND_DRESSING"],
                "questions": [
                    {"id": "vitals_recorded", "text": "Have you recorded baseline vitals?", "type": "boolean", "required": True, "mandatory_for_insurance": True},
                    {"id": "patient_consent", "text": "Has verbal consent been obtained?", "type": "boolean", "required": True, "consent_required": True},
                    {"id": "patient_allergies_confirmed", "text": "Have allergies been confirmed?", "type": "boolean", "required": True},
                    {"id": "patient_complaints", "text": "Any new symptoms or complaints?", "type": "text", "required": False},
                    {"id": "intervention_performed", "text": "Describe the intervention performed.", "type": "text", "required": True},
                    {"id": "patient_response", "text": "Patient response to intervention", "type": "select", "options": ["stable", "improved", "deteriorated"], "required": True, "escalation_trigger": True},
                ],
            },
        )

        # 4. Documentation template
        doc_tpl, _ = await _ensure_unique(
            db, DocumentationTemplate,
            {"template_code": "generic_documentation_v1"},
            {
                "name": "Generic Visit Documentation",
                "mandatory_fields": [
                    {"field_id": "vitals_recorded", "type": "vitals_entry", "required_when": "always", "blocks_checkout": True},
                    {"field_id": "family_summary", "type": "text", "required_when": "checkout", "blocks_checkout": True},
                ],
                "photo_consent_required": True,
                "wound_image_mandatory": False,
            },
        )

        # 5. Service catalogue
        svc_general, _ = await _ensure_unique(
            db, ServiceCatalogue,
            {"service_code": "GENERAL_NURSING"},
            {
                "name": "General Home Nursing Visit",
                "description": "Routine home nursing visit including vitals, medication administration, basic care.",
                "category": ServiceCategory.micro_visit,
                "min_tier": WorkerTier.tier2,
                "duration_minutes": 60,
                "base_price": Decimal("499.00"),
                "max_price": Decimal("899.00"),
                "commission_pct": Decimal("20.00"),
                "urgent_surge_pct": 25,
                "requires_prescription": False,
                "checklist_template_id": checklist.id,
                "escalation_rule_set_id": rule_set.id,
                "documentation_template_id": doc_tpl.id,
                "billing_trigger": BillingTrigger.on_completion,
                "missed_visit_policy_id": policy.id,
                "family_summary_template": "Visit completed for {{patient_name}}. Vitals: BP {{bp_systolic}}/{{bp_diastolic}}, Pulse {{pulse}}, SpO₂ {{spo2}}%. Next visit: {{next_visit_date}}.",
                "insurance_covered": True,
                "icon": "stethoscope",
            },
        )
        svc_iv, _ = await _ensure_unique(
            db, ServiceCatalogue,
            {"service_code": "IV_INFUSION"},
            {
                "name": "IV Infusion at Home",
                "description": "Administered IV fluids / medications under clinical supervision.",
                "category": ServiceCategory.micro_visit,
                "min_tier": WorkerTier.tier3,
                "duration_minutes": 90,
                "base_price": Decimal("799.00"),
                "max_price": Decimal("1499.00"),
                "commission_pct": Decimal("20.00"),
                "requires_prescription": True,
                "prescription_drug_classes": ["antibiotic", "analgesic", "iv_fluid"],
                "checklist_template_id": checklist.id,
                "escalation_rule_set_id": rule_set.id,
                "documentation_template_id": doc_tpl.id,
                "billing_trigger": BillingTrigger.on_completion,
                "missed_visit_policy_id": policy.id,
                "insurance_covered": True,
                "icon": "iv-bag",
            },
        )
        svc_wound, _ = await _ensure_unique(
            db, ServiceCatalogue,
            {"service_code": "WOUND_DRESSING"},
            {
                "name": "Wound Dressing & Care",
                "description": "Clean, dress and document wound condition.",
                "category": ServiceCategory.micro_visit,
                "min_tier": WorkerTier.tier2,
                "duration_minutes": 45,
                "base_price": Decimal("399.00"),
                "commission_pct": Decimal("20.00"),
                "checklist_template_id": checklist.id,
                "escalation_rule_set_id": rule_set.id,
                "documentation_template_id": doc_tpl.id,
                "billing_trigger": BillingTrigger.on_completion,
                "missed_visit_policy_id": policy.id,
                "insurance_covered": True,
                "icon": "bandage",
            },
        )

        # 6. Care package
        await _ensure_unique(
            db, CarePackage,
            {"package_code": "POST_OP_CARE_7D"},
            {
                "name": "Post-Operative Care – 7 Days",
                "tagline": "Daily nursing visits after surgery",
                "description": "Daily wound care, vitals monitoring, and recovery support for 7 days post-surgery.",
                "target_condition": "Post-operative recovery",
                "min_tier": WorkerTier.tier3,
                "gender_restriction": GenderRestriction.any,
                "primary_service_id": svc_general.id,
                "included_service_ids": [svc_general.id, svc_wound.id],
                "visit_frequency": VisitFrequency.daily,
                "visits_per_cycle": 7,
                "cycle_duration_days": 7,
                "package_price": Decimal("3499.00"),
                "per_visit_price": Decimal("499.00"),
                "subsidy_eligible": True,
                "commission_pct": Decimal("18.00"),
                "checklist_template_id": checklist.id,
                "escalation_rule_set_id": rule_set.id,
                "documentation_template_id": doc_tpl.id,
                "missed_visit_policy_id": policy.id,
                "family_report_frequency": "daily",
                "insurance_covered": True,
                "available_cities": ["Mumbai", "Delhi", "Bangalore", "Pune", "Chennai"],
            },
        )

        # 7. Consent text versions
        for ctype, body in [
            ("service", "I consent to receive the requested nursing service from the assigned worker."),
            ("photo", "I consent to clinical photographs of wounds being taken for documentation."),
            ("medication", "I consent to administration of medications per attached prescription."),
            ("data_retention", "I consent to my health data being retained per platform policy."),
        ]:
            await _ensure_unique(
                db, ConsentTextVersion,
                {"consent_type": ctype, "version": "v1", "language": "en"},
                {"text_content": body, "is_active": True},
            )

        # 8. Data retention schedules
        for dt, days, action in [
            ("audit_log", 2555, RetentionAction.archive),  # 7 years
            ("worker_location_log", 90, RetentionAction.delete),
            ("notification_log", 365, RetentionAction.delete),
            ("offline_sync_queue", 30, RetentionAction.delete),
        ]:
            await _ensure_unique(
                db, DataRetentionSchedule,
                {"data_type": dt},
                {"retention_days": days, "action_after": action, "is_active": True},
            )

        # 9. System config
        for k, v, desc in [
            ("default_urgent_surge_pct", "25", "Default surge percentage for urgent bookings"),
            ("min_app_version_ios", "1.0.0", "Minimum required iOS app version"),
            ("min_app_version_android", "1.0.0", "Minimum required Android app version"),
            ("maintenance_mode", "false", "Set to true to enable maintenance mode"),
            ("platform_tds_pct", "1.0", "TDS percentage on worker payouts"),
        ]:
            await _ensure_unique(db, SystemConfiguration, {"key": k}, {"value": v, "description": desc})

        # 10. Feature flags
        for code, name in [
            ("abha_integration_enabled", "ABHA Integration"),
            ("offline_mode_enabled", "Offline-first Nurse Mode"),
            ("subsidy_visibility_enabled", "Subsidy Visibility for Consumers"),
        ]:
            await _ensure_unique(db, FeatureFlag, {"flag_code": code}, {"name": name, "is_enabled": True, "rollout_percent": 100})

        # 11. Training module
        await _ensure_unique(
            db, TrainingModule,
            {"code": "BASIC_LIFE_SUPPORT_V1"},
            {
                "title": "Basic Life Support (BLS) – Fundamentals",
                "description": "Cardiopulmonary resuscitation and emergency response fundamentals.",
                "category": "Emergency",
                "duration_minutes": 60,
                "required_for_tiers": ["tier2", "tier3", "tier4", "tier5"],
                "video_url": "https://example.com/videos/bls.mp4",
                "assessment": [
                    {"question": "What is the recommended CPR compression rate?", "options": ["60-80/min", "100-120/min", "140-160/min"], "correct_index": 1},
                    {"question": "Adult CPR compression depth?", "options": ["1 inch", "2 inches", "4 inches"], "correct_index": 1},
                ],
                "pass_percent": 70,
                "is_mandatory": True,
            },
        )

        # 12. Demo users (dev convenience)
        from app.core.security import hash_password
        demo = [
            ("+919999000001", "Aanya Sharma", UserRole.consumer),
            ("+919999000002", "Nurse Riya Kapoor", UserRole.worker),
            ("+919999000003", "Admin Ops", UserRole.admin_ops),
            ("+919999000004", "Admin Super", UserRole.admin_super),
            ("+919999000005", "Admin Finance", UserRole.admin_finance),
            ("+919999000006", "Admin Clinical", UserRole.admin_clinical),
        ]
        for phone, name, role in demo:
            u_res = await db.execute(select(User).where(User.phone_e164 == phone))
            u = u_res.scalar_one_or_none()
            if not u:
                u = User(phone_e164=phone, full_name=name, role=role, status=UserStatus.active, password_hash=hash_password("Test@1234"))
                db.add(u)
                await db.flush()
                if role == UserRole.consumer:
                    cp = ConsumerProfile(user_id=u.id, city="Mumbai", state="Maharashtra", pincode="400001", address_line1="42 Marine Drive")
                    db.add(cp)
                    await db.flush()
                    p = Patient(consumer_id=cp.id, full_name="Mr. Rohit Sharma", relationship_to_consumer="Father", blood_group="O+", allergies=["penicillin"], is_minor=False)
                    db.add(p)
                    db.add(SubsidyEligibility(consumer_id=cp.id, subsidy_type="none", subsidy_percent=Decimal("0")))
                elif role == UserRole.worker:
                    wp = WorkerProfile(
                        user_id=u.id,
                        tier=WorkerTier.tier3,
                        gender="female",
                        onboarding_status=WorkerOnboardingStatus.approved,
                        availability="online",
                        years_of_experience=5,
                        languages_spoken=["English", "Hindi", "Marathi"],
                        specialisations=["Wound care", "Geriatric care"],
                        registration_no="MNC-2020-12345",
                        registration_authority="Maharashtra Nursing Council",
                        registration_valid_until=date(2027, 12, 31),
                        base_city="Mumbai",
                        service_radius_km=15,
                    )
                    db.add(wp)
                    await db.flush()
                    for code, name in [("BP_MONITOR", "BP Monitor"), ("GLUCOMETER", "Glucometer"), ("PULSE_OXIMETER", "Pulse Oximeter"), ("THERMOMETER", "Thermometer"), ("GLOVES", "Disposable Gloves"), ("MASKS", "Surgical Masks")]:
                        db.add(WorkerKitItem(worker_id=wp.id, item_code=code, item_name=name, is_present=True))
                counts[role.value] = counts.get(role.value, 0) + 1

        await db.commit()
    counts["status"] = "ok"
    return counts


def main():
    asyncio.run(seed())


if __name__ == "__main__":
    main()
