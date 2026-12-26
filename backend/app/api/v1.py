# Versioned API routes.
import json
import hashlib
import logging
import os
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token, get_current_user, require_roles
from app.models.entities import (
    VisitorCredential,
    RegistrationOwner,
    Alert,
    Asset,
    AssetInspection,
    AttendanceRecord,
    Attendee,
    AuditEvent,
    ChecklistSubmission,
    EquipmentLoan,
    EquipmentLoanItem,
    Event,
    EventCheckpoint,
    EventRegistration,
    LoanExtensionRequest,
    MaintenanceTicket,
    SafetyChecklistTemplate,
    User,
    VisitEvent,
    VisitPass,
    VisitRequest,
)
from app.schemas.api import (
    AssetCheckoutRequest,
    AssetOut,
    AssetReturnRequest,
    AttendanceDashboardOut,
    AttendanceRecordOut,
    AttendanceScanRequest,
    AttendanceScanResponse,
    AttendeeCreateRequest,
    AttendeeJourneyOut,
    AttendeeOut,
    ChecklistAckRequest,
    ChecklistItemOut,
    ChecklistSubmissionOut,
    ChecklistSubmitRequest,
    ChecklistTemplateOut,
    CheckpointCountOut,
    CheckpointCreateRequest,
    CheckpointOut,
    EquipmentLoanCreateRequest,
    EquipmentLoanItemOut,
    EquipmentLoanOut,
    EquipmentLoanReturnRequest,
    EventCreateRequest,
    EventOut,
    EventRegistrationCreateRequest,
    EventRegistrationOut,
    EventUpdateRequest,
    LoanExtensionCreateRequest,
    LoanExtensionDecisionRequest,
    LoanExtensionOut,
    LoginRequest,
    LoginResponse,
    PassVerifyRequest,
    PassVerifyResponse,
    RegistrationDecisionRequest,
    UserOut,
    VisitApproveRequest,
    VisitCreateRequest,
    VisitDetailOut,
    VisitOut,
    VisitRejectRequest,
    VisitUpdateRequest,
)
from pydantic import BaseModel, Field
from app.services.ai_service import (
    generate_morning_briefing,
    generate_operational_report,
    run_compliance_copilot,
)
from app.integrations.freellmapi.adapter import freellm_adapter
from app.services.analytics import (
    get_asset_analytics,
    get_campus_twin,
    get_lab_analytics,
    get_overview_analytics,
)
from app.services.seed import reset_demo_data
from app.services.workflow import (
    compute_next_steps,
    create_anomaly_alert,
    generate_id,
    generate_opaque_token,
    record_audit,
)

router = APIRouter(prefix="/api/v1", tags=["v1"])


def _serialize_visit(visit: VisitRequest, visit_pass: VisitPass | None) -> VisitOut:
    return VisitOut(
        id=visit.id,
        visitor_user_id=visit.visitor_user_id,
        visitor_name=visit.visitor_name,
        organization=visit.organization,
        host_user_id=visit.host_user_id,
        host_name=visit.host_name,
        host_department=visit.host_department,
        purpose=visit.purpose,
        language=visit.language,
        zone=visit.zone,
        scheduled_window=visit.scheduled_window,
        status=visit.status,
        rejection_reason=visit.rejection_reason,
        checklist_required=visit.checklist_required,
        checklist_completed=visit.checklist_completed,
        assigned_asset_id=visit.assigned_asset_id,
        pass_token=visit_pass.token if visit_pass else None,
        pass_expires_at=visit_pass.expires_at if visit_pass else None,
        pass_revoked=visit_pass.revoked if visit_pass else None,
        created_at=visit.created_at,
    )


def _latest_pass(db: Session, visit_id: str) -> VisitPass | None:
    return (
        db.query(VisitPass)
        .filter(VisitPass.visit_id == visit_id)
        .order_by(desc(VisitPass.issued_at))
        .first()
    )


def _new_visitor(db: Session, name: str, organization: str) -> tuple[User, str]:
    user_id = "usr-vis-" + secrets.token_hex(16)
    code = secrets.token_urlsafe(32)
    user = User(id=user_id, name=name, email=f"{user_id}@visitor.invalid", role="visitor",
                role_label="Visitor", department=organization, badge_code=user_id)
    db.add(user)
    db.flush()
    db.add(VisitorCredential(user_id=user_id, code_hash=hashlib.sha256(code.encode()).hexdigest()))
    return user, code


def _check_attendee_owner(db: Session, user: User, attendee_id: str) -> None:
    if user.role == "visitor":
        owned = db.query(RegistrationOwner).join(EventRegistration,
            EventRegistration.id == RegistrationOwner.registration_id).filter(
            RegistrationOwner.user_id == user.id, EventRegistration.attendee_id == attendee_id).first()
        if owned is None:
            raise HTTPException(status_code=403, detail="Attendee does not belong to this visitor.")


# --- Auth ---
@router.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    if payload.role == "visitor":
        code = payload.resume_code
        if code:
            credential = db.query(VisitorCredential).filter(
                VisitorCredential.code_hash == hashlib.sha256(code.encode()).hexdigest()
            ).first()
            if credential is None:
                raise HTTPException(status_code=401, detail="Invalid visitor sign-in code.")
            user = db.get(User, credential.user_id)
        else:
            user, code = _new_visitor(db, "Visitor", "")
            db.commit()
        credential = db.get(VisitorCredential, user.id)
        return LoginResponse(access_token=create_access_token(user), user=UserOut.model_validate(user), resume_code=code, visitId=credential.visit_id, registrationId=credential.registration_id)
    user = db.query(User).filter(User.role == payload.role).first()
    if not user:
        raise HTTPException(status_code=404, detail="Demo user for role not found.")
    token = create_access_token(user)
    return LoginResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/auth/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(current_user)


# --- Visits & Approvals ---
@router.get("/visits", response_model=list[VisitOut])
def list_visits(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[VisitOut]:
    query = db.query(VisitRequest).order_by(desc(VisitRequest.created_at))
    if current_user.role == "visitor":
        query = query.filter(VisitRequest.visitor_user_id == current_user.id)
    elif current_user.role == "host":
        query = query.filter(VisitRequest.host_user_id == current_user.id)
    visits = query.all()
    return [_serialize_visit(v, _latest_pass(db, v.id)) for v in visits]


@router.post("/visits", response_model=VisitOut, status_code=status.HTTP_201_CREATED)
def create_visit(
    payload: VisitCreateRequest,
    current_user: User = Depends(require_roles("visitor", "admin", "host")),
    db: Session = Depends(get_db),
) -> VisitOut:
    host = db.get(User, payload.host_user_id) or db.query(User).filter(User.role == "host").first()
    if not host:
        raise HTTPException(status_code=404, detail="Host not found.")

    visit_id = generate_id("VST-2026")
    visit = VisitRequest(
        id=visit_id,
        visitor_user_id=current_user.id,
        visitor_name=payload.visitor_name,
        organization=payload.organization,
        host_user_id=host.id,
        host_name=host.name,
        host_department=host.department,
        purpose=payload.purpose,
        language=payload.language,
        zone=payload.zone,
        scheduled_window=payload.scheduled_window,
        status="Pending",
        checklist_required=payload.checklist_required,
        checklist_completed=False,
    )
    db.add(visit)
    db.flush()
    credential = db.get(VisitorCredential, current_user.id)
    if credential is not None:
        credential.visit_id = visit.id
    db.add(
        VisitEvent(
            visit_id=visit_id,
            event_type="VISIT_CREATED",
            method="system",
            actor_id=current_user.id,
            detail=f"Registration submitted in language '{payload.language}'.",
        )
    )
    record_audit(
        db,
        action="VISIT_CREATED",
        entity_type="visit_request",
        entity_id=visit_id,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Visit created for {payload.visitor_name} ({payload.zone}).",
    )
    db.commit()
    db.refresh(visit)
    return _serialize_visit(visit, None)


@router.post("/visitors/register", status_code=status.HTTP_201_CREATED)
def register_visitor(payload: VisitCreateRequest, db: Session = Depends(get_db)):
    user, code = _new_visitor(db, payload.visitor_name, payload.organization)
    visit = create_visit(payload, user, db)
    if os.getenv("IDENTITY_DEBUG") == "1":
        logging.getLogger("identity").info("registration user_id=%s visit_id=%s", user.id, visit.id)
    return {"visit": visit, "user": UserOut.model_validate(user),
            "access_token": create_access_token(user), "resume_code": code}


@router.get("/visits/{visit_id}", response_model=VisitDetailOut)
def get_visit(
    visit_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> VisitDetailOut:
    visit = db.get(VisitRequest, visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")
    if current_user.role == "visitor" and visit.visitor_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Visitors can only view their own visit records.")

    if os.getenv("IDENTITY_DEBUG") == "1":
        logging.getLogger("identity").info("visit user_id=%s visit_id=%s", current_user.id, visit.id)
    vp = _latest_pass(db, visit.id)
    events = (
        db.query(VisitEvent)
        .filter(VisitEvent.visit_id == visit.id)
        .order_by(VisitEvent.created_at.asc())
        .all()
    )
    base = _serialize_visit(visit, vp)
    return VisitDetailOut(
        **base.model_dump(),
        next_steps=compute_next_steps(visit, vp),
        events=[
            {
                "id": e.id,
                "event_type": e.event_type,
                "method": e.method,
                "simulated": e.simulated,
                "detail": e.detail,
                "created_at": e.created_at.isoformat(),
            }
            for e in events
        ],
    )


@router.post("/visits/{visit_id}/approve", response_model=VisitOut)
def approve_visit(
    visit_id: str,
    payload: VisitApproveRequest,
    current_user: User = Depends(require_roles("host", "admin")),
    db: Session = Depends(get_db),
) -> VisitOut:
    visit = db.get(VisitRequest, visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")
    if visit.status == "Approved":
        return _serialize_visit(visit, _latest_pass(db, visit.id))

    if payload.zone:
        visit.zone = payload.zone
    visit.status = "Approved"
    visit.rejection_reason = None

    token = generate_opaque_token()
    now = datetime.now(timezone.utc)
    vp = VisitPass(
        token=token,
        visit_id=visit.id,
        authorized_zone=visit.zone,
        issued_at=now,
        expires_at=now + timedelta(hours=payload.valid_hours),
        revoked=False,
    )
    db.add(vp)
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="VISIT_APPROVED",
            method="system",
            actor_id=current_user.id,
            detail=f"Approved by {current_user.name}; opaque pass {token} issued.",
        )
    )
    record_audit(
        db,
        action="VISIT_APPROVED",
        entity_type="visit_request",
        entity_id=visit.id,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Approved {visit.id} and issued opaque pass {token}.",
    )
    db.commit()
    db.refresh(visit)
    return _serialize_visit(visit, vp)


@router.post("/visits/{visit_id}/reject", response_model=VisitOut)
def reject_visit(
    visit_id: str,
    payload: VisitRejectRequest,
    current_user: User = Depends(require_roles("host", "admin")),
    db: Session = Depends(get_db),
) -> VisitOut:
    visit = db.get(VisitRequest, visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")
    visit.status = "Rejected"
    visit.rejection_reason = payload.reason.strip()
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="VISIT_REJECTED",
            method="system",
            actor_id=current_user.id,
            detail=f"Rejected: {visit.rejection_reason}",
        )
    )
    record_audit(
        db,
        action="VISIT_REJECTED",
        entity_type="visit_request",
        entity_id=visit.id,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Rejected {visit.id}: {visit.rejection_reason}",
    )
    db.commit()
    db.refresh(visit)
    return _serialize_visit(visit, _latest_pass(db, visit.id))


@router.post("/visits/{visit_id}/checklist", response_model=VisitDetailOut)
def acknowledge_checklist(
    visit_id: str,
    payload: ChecklistAckRequest,
    current_user: User = Depends(require_roles("visitor", "lab", "admin")),
    db: Session = Depends(get_db),
) -> VisitDetailOut:
    visit = db.get(VisitRequest, visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")
    if current_user.role == "visitor" and visit.visitor_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Visit does not belong to this visitor.")
    visit.checklist_completed = True
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="CHECKLIST_ACKNOWLEDGED",
            method="system",
            actor_id=current_user.id,
            detail=f"Acknowledged {len(payload.items_acknowledged)} safety checklist item(s).",
        )
    )
    record_audit(
        db,
        action="CHECKLIST_ACKNOWLEDGED",
        entity_type="visit_request",
        entity_id=visit.id,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Checklist completed for {visit.id}.",
    )
    db.commit()
    return get_visit(visit_id, current_user, db)


# --- Unified QR / NFC Pass Verification & Gate Control ---
@router.post("/passes/verify", response_model=PassVerifyResponse)
def verify_pass(
    payload: PassVerifyRequest,
    current_user: User = Depends(require_roles("security", "admin")),
    db: Session = Depends(get_db),
) -> PassVerifyResponse:
    vp = db.get(VisitPass, payload.token.strip())
    now = datetime.now(timezone.utc)

    if not vp:
        create_anomaly_alert(
            db,
            title=f"Invalid credential scan attempt ({payload.token})",
            category="Credential Anomaly",
            severity="High",
            zone=payload.zone,
            explanation=f"Unrecognized {payload.method.upper()} token presented at {payload.zone}.",
            recommended_action="Deny entry and request valid Digital Passport or host confirmation.",
        )
        record_audit(
            db,
            action="PASS_VERIFY_INVALID",
            entity_type="visit_pass",
            entity_id=payload.token,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Invalid token {payload.token} via {payload.method} (simulated={payload.simulated}).",
        )
        db.commit()
        return PassVerifyResponse(
            token=payload.token,
            verdict="INVALID",
            reason="No active or historical pass matches this opaque token.",
            method=payload.method,
            simulated=payload.simulated,
        )

    visit = db.get(VisitRequest, vp.visit_id)
    expires_at = vp.expires_at.replace(tzinfo=timezone.utc) if vp.expires_at.tzinfo is None else vp.expires_at

    if vp.revoked:
        verdict = "REVOKED"
        reason = "This Digital Passport was explicitly revoked."
    elif expires_at < now:
        verdict = "EXPIRED"
        reason = "Pass validity window has expired."
    elif not visit or visit.status in ("Pending", "Rejected"):
        verdict = "NEEDS_REVIEW"
        reason = f"Associated visit status is '{visit.status if visit else 'Unknown'}'."
    else:
        verdict = "VALID"
        reason = f"Authorized for {vp.authorized_zone}."

    if verdict in ("REVOKED", "EXPIRED"):
        create_anomaly_alert(
            db,
            title=f"{verdict.title()} pass scan attempt ({vp.token})",
            category="Credential Anomaly",
            severity="High",
            zone=payload.zone,
            explanation=f"{reason} (Method: {payload.method.upper()}, Simulated: {payload.simulated}).",
            recommended_action="Hold gate access and notify host or security supervisor.",
        )

    db.add(
        VisitEvent(
            visit_id=vp.visit_id,
            event_type=f"PASS_VERIFY_{verdict}",
            method=payload.method,
            simulated=payload.simulated,
            actor_id=current_user.id,
            detail=f"{verdict} at {payload.zone} via {payload.method.upper()}.",
        )
    )
    record_audit(
        db,
        action=f"PASS_VERIFY_{verdict}",
        entity_type="visit_pass",
        entity_id=vp.token,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Verified {vp.token} -> {verdict} ({payload.method}, simulated={payload.simulated}).",
    )
    db.commit()

    return PassVerifyResponse(
        token=vp.token,
        verdict=verdict,
        reason=reason,
        visit_id=vp.visit_id,
        visitor_name=visit.visitor_name if visit else None,
        authorized_zone=vp.authorized_zone,
        expires_at=expires_at,
        checked_in=vp.checked_in,
        checked_out=vp.checked_out,
        method=payload.method,
        simulated=payload.simulated,
    )


@router.post("/passes/{token}/check-in", response_model=VisitOut)
def check_in_pass(
    token: str,
    current_user: User = Depends(require_roles("security", "admin")),
    db: Session = Depends(get_db),
) -> VisitOut:
    vp = db.get(VisitPass, token)
    if not vp or vp.revoked:
        raise HTTPException(status_code=400, detail="Pass is invalid or revoked.")
    now = datetime.now(timezone.utc)
    expires_at = vp.expires_at.replace(tzinfo=timezone.utc) if vp.expires_at.tzinfo is None else vp.expires_at
    if expires_at < now:
        raise HTTPException(status_code=400, detail="Cannot check in with an expired pass.")

    visit = db.get(VisitRequest, vp.visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")

    vp.checked_in = True
    visit.status = "Checked In"
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="CHECK_IN",
            method="qr",
            actor_id=current_user.id,
            detail=f"Checked in by {current_user.name}.",
        )
    )
    record_audit(
        db,
        action="PASS_CHECK_IN",
        entity_type="visit_pass",
        entity_id=vp.token,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Checked in visit {visit.id} using pass {vp.token}.",
    )
    db.commit()
    return _serialize_visit(visit, vp)


@router.post("/passes/{token}/check-out", response_model=VisitOut)
def check_out_pass(
    token: str,
    current_user: User = Depends(require_roles("security", "admin")),
    db: Session = Depends(get_db),
) -> VisitOut:
    vp = db.get(VisitPass, token)
    if not vp:
        raise HTTPException(status_code=404, detail="Pass not found.")
    visit = db.get(VisitRequest, vp.visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")

    vp.checked_out = True
    visit.status = "Completed"
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="CHECK_OUT",
            method="qr",
            actor_id=current_user.id,
            detail=f"Checked out by {current_user.name}.",
        )
    )
    record_audit(
        db,
        action="PASS_CHECK_OUT",
        entity_type="visit_pass",
        entity_id=vp.token,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Checked out visit {visit.id}.",
    )
    db.commit()
    return _serialize_visit(visit, vp)


@router.post("/passes/{token}/revoke", response_model=VisitOut)
def revoke_pass(
    token: str,
    current_user: User = Depends(require_roles("security", "admin")),
    db: Session = Depends(get_db),
) -> VisitOut:
    vp = db.get(VisitPass, token)
    if not vp:
        raise HTTPException(status_code=404, detail="Pass not found.")
    visit = db.get(VisitRequest, vp.visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")

    vp.revoked = True
    visit.status = "Revoked"
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="PASS_REVOKED",
            method="system",
            actor_id=current_user.id,
            detail=f"Pass revoked by {current_user.name}.",
        )
    )
    record_audit(
        db,
        action="PASS_REVOKED",
        entity_type="visit_pass",
        entity_id=vp.token,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Revoked pass {vp.token}.",
    )
    db.commit()
    return _serialize_visit(visit, vp)


@router.get("/passes/scans")
def list_scan_history(
    current_user: User = Depends(require_roles("security", "admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    events = (
        db.query(VisitEvent)
        .filter(VisitEvent.event_type.in_(["CHECK_IN", "CHECK_OUT", "PASS_VERIFY_VALID", "PASS_VERIFY_EXPIRED", "PASS_VERIFY_REVOKED", "PASS_VERIFY_INVALID"]))
        .order_by(desc(VisitEvent.created_at))
        .limit(30)
        .all()
    )
    return [
        {
            "id": e.id,
            "visit_id": e.visit_id,
            "event_type": e.event_type,
            "method": e.method,
            "simulated": e.simulated,
            "detail": e.detail,
            "created_at": e.created_at.isoformat(),
        }
        for e in events
    ]


# --- Assets, Inspections & Maintenance ---
@router.get("/assets", response_model=list[AssetOut])
def list_assets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssetOut]:
    assets = db.query(Asset).order_by(Asset.id.asc()).all()
    return [AssetOut.model_validate(a) for a in assets]


@router.get("/assets/{asset_id}")
def get_asset_detail(
    asset_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    asset = db.get(Asset, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")
    inspections = (
        db.query(AssetInspection)
        .filter(AssetInspection.asset_id == asset_id)
        .order_by(desc(AssetInspection.created_at))
        .all()
    )
    tickets = (
        db.query(MaintenanceTicket)
        .filter(MaintenanceTicket.asset_id == asset_id)
        .order_by(desc(MaintenanceTicket.created_at))
        .all()
    )
    return {
        "asset": AssetOut.model_validate(asset).model_dump(),
        "inspections": [
            {
                "id": i.id,
                "stage": i.stage,
                "condition": i.condition,
                "notes": i.notes,
                "inspector_name": i.inspector_name,
                "visit_id": i.visit_id,
                "created_at": i.created_at.isoformat(),
            }
            for i in inspections
        ],
        "maintenance_tickets": [
            {
                "id": t.id,
                "priority": t.priority,
                "status": t.status,
                "summary": t.summary,
                "created_at": t.created_at.isoformat(),
            }
            for t in tickets
        ],
    }


@router.post("/assets/{asset_id}/checkout", response_model=AssetOut)
def checkout_asset(
    asset_id: str,
    payload: AssetCheckoutRequest,
    current_user: User = Depends(require_roles("lab", "admin")),
    db: Session = Depends(get_db),
) -> AssetOut:
    asset = db.get(Asset, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")
    if asset.availability != "Available":
        raise HTTPException(
            status_code=400,
            detail=f"Asset {asset_id} cannot be checked out (current state: {asset.availability}).",
        )
    visit = db.get(VisitRequest, payload.visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Target visit not found.")
    if visit.checklist_required and not visit.checklist_completed:
        raise HTTPException(
            status_code=400,
            detail="Visitor must complete the required laboratory safety checklist before equipment checkout.",
        )

    now = datetime.now(timezone.utc)
    asset.availability = "Checked Out"
    asset.condition = payload.condition
    asset.assigned_visit_id = visit.id
    asset.last_inspected_at = now
    visit.assigned_asset_id = asset.id

    db.add(
        AssetInspection(
            asset_id=asset.id,
            stage="pre_checkout",
            condition=payload.condition,
            notes=payload.notes,
            inspector_id=current_user.id,
            inspector_name=current_user.name,
            visit_id=visit.id,
            created_at=now,
        )
    )
    db.add(
        VisitEvent(
            visit_id=visit.id,
            event_type="ASSET_ISSUED",
            method="system",
            actor_id=current_user.id,
            detail=f"Issued {asset.id} ({asset.name}) in {payload.condition} condition.",
        )
    )
    record_audit(
        db,
        action="ASSET_CHECKOUT",
        entity_type="asset",
        entity_id=asset.id,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Issued {asset.id} to {visit.id} (condition: {payload.condition}).",
    )
    db.commit()
    db.refresh(asset)
    return AssetOut.model_validate(asset)


@router.post("/assets/{asset_id}/return", response_model=AssetOut)
def return_asset(
    asset_id: str,
    payload: AssetReturnRequest,
    current_user: User = Depends(require_roles("lab", "admin")),
    db: Session = Depends(get_db),
) -> AssetOut:
    asset = db.get(Asset, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found.")

    now = datetime.now(timezone.utc)
    prior_visit_id = asset.assigned_visit_id
    if prior_visit_id:
        visit = db.get(VisitRequest, prior_visit_id)
        if visit and visit.assigned_asset_id == asset.id:
            visit.assigned_asset_id = None
            db.add(
                VisitEvent(
                    visit_id=visit.id,
                    event_type="ASSET_RETURNED",
                    method="system",
                    actor_id=current_user.id,
                    detail=f"Returned {asset.id} with post-return condition: {payload.condition}.",
                )
            )

    asset.condition = payload.condition
    asset.assigned_visit_id = None
    asset.last_inspected_at = now
    asset.availability = "Maintenance" if payload.condition == "Damaged" else "Available"

    db.add(
        AssetInspection(
            asset_id=asset.id,
            stage="post_return",
            condition=payload.condition,
            notes=payload.notes,
            inspector_id=current_user.id,
            inspector_name=current_user.name,
            visit_id=prior_visit_id,
            created_at=now,
        )
    )

    if payload.condition == "Damaged":
        ticket_id = generate_id("MNT")
        db.add(
            MaintenanceTicket(
                id=ticket_id,
                asset_id=asset.id,
                priority="High",
                status="Open",
                summary=payload.notes,
                created_by=current_user.id,
                created_at=now,
            )
        )
        create_anomaly_alert(
            db,
            title=f"Post-return damage reported on {asset.id}",
            category="Asset Health",
            severity="Critical",
            zone=asset.lab,
            explanation=f"{payload.notes} (Ticket {ticket_id} created).",
            recommended_action=f"Keep {asset.id} in Maintenance until technician clears {ticket_id}.",
        )

    record_audit(
        db,
        action="ASSET_RETURN",
        entity_type="asset",
        entity_id=asset.id,
        actor_id=current_user.id,
        actor_role=current_user.role,
        detail=f"Returned {asset.id} -> availability={asset.availability}, condition={payload.condition}.",
    )
    db.commit()
    db.refresh(asset)
    return AssetOut.model_validate(asset)


@router.get("/maintenance")
def list_maintenance(
    current_user: User = Depends(require_roles("lab", "admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    tickets = db.query(MaintenanceTicket).order_by(desc(MaintenanceTicket.created_at)).all()
    return [
        {
            "id": t.id,
            "asset_id": t.asset_id,
            "priority": t.priority,
            "status": t.status,
            "summary": t.summary,
            "created_at": t.created_at.isoformat(),
        }
        for t in tickets
    ]


# --- Alerts, Audit, Users & Demo Reset ---
@router.get("/alerts")
def list_alerts(
    current_user: User = Depends(require_roles("security", "lab", "admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    alerts = db.query(Alert).order_by(desc(Alert.created_at)).all()
    return [
        {
            "id": a.id,
            "title": a.title,
            "category": a.category,
            "severity": a.severity,
            "zone": a.zone,
            "status": a.status,
            "explanation": a.explanation,
            "recommended_action": a.recommended_action,
            "created_at": a.created_at.isoformat(),
        }
        for a in alerts
    ]


@router.get("/audit")
def list_audit_events(
    current_user: User = Depends(require_roles("admin", "lab", "security")),
    db: Session = Depends(get_db),
) -> list[dict]:
    events = db.query(AuditEvent).order_by(desc(AuditEvent.created_at)).limit(50).all()
    return [
        {
            "id": e.id,
            "action": e.action,
            "entity_type": e.entity_type,
            "entity_id": e.entity_id,
            "actor_id": e.actor_id,
            "actor_role": e.actor_role,
            "detail": e.detail,
            "created_at": e.created_at.isoformat(),
        }
        for e in events
    ]


@router.get("/users", response_model=list[UserOut])
def list_users(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> list[UserOut]:
    users = db.query(User).order_by(User.id.asc()).all()
    return [UserOut.model_validate(u) for u in users]


@router.post("/admin/reset-demo")
def reset_demo(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    reset_demo_data(db)
    return {"status": "reset", "message": "Demo database restored to initial seeded state."}


# --- Phase 3: Analytics & 2D Campus Digital Twin ---
@router.get("/analytics/overview")
def analytics_overview(
    range: str = "7d",
    current_user: User = Depends(require_roles("admin", "host", "security")),
    db: Session = Depends(get_db),
) -> dict:
    return get_overview_analytics(db, range)


@router.get("/analytics/assets")
def analytics_assets(
    range: str = "7d",
    current_user: User = Depends(require_roles("admin", "lab")),
    db: Session = Depends(get_db),
) -> dict:
    return get_asset_analytics(db, range)


@router.get("/analytics/labs")
def analytics_labs(
    range: str = "7d",
    current_user: User = Depends(require_roles("admin", "lab")),
    db: Session = Depends(get_db),
) -> dict:
    return get_lab_analytics(db, range)


@router.get("/analytics/campus")
def analytics_campus(
    current_user: User = Depends(require_roles("admin", "security", "lab")),
    db: Session = Depends(get_db),
) -> dict:
    return get_campus_twin(db)


# --- Phase 4: FreeLLMAPI Intelligence (Advisory Only) ---
class BriefingRequest(BaseModel):
    force_refresh: bool = False


class CopilotRequest(BaseModel):
    question: str = Field(min_length=2, max_length=500)


class ReportRequest(BaseModel):
    report_type: str = Field(default="daily_operations")


@router.get("/ai/status")
def ai_status(
    current_user: User = Depends(require_roles("admin", "security", "lab", "host")),
) -> dict:
    return freellm_adapter.inspect_models()


@router.post("/ai/briefings")
def ai_morning_briefing(
    payload: BriefingRequest,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> dict:
    return generate_morning_briefing(db, force_refresh=payload.force_refresh)


@router.post("/ai/copilot")
def ai_copilot(
    payload: CopilotRequest,
    current_user: User = Depends(require_roles("admin", "host", "security", "lab")),
    db: Session = Depends(get_db),
) -> dict:
    return run_compliance_copilot(db, question=payload.question, actor_role=current_user.role)


@router.post("/ai/reports")
def ai_report_draft(
    payload: ReportRequest,
    current_user: User = Depends(require_roles("admin", "lab")),
    db: Session = Depends(get_db),
) -> dict:
    return generate_operational_report(db, report_type=payload.report_type)


# ---------------------------------------------------------------------------
# Appointments (Visit update for Host Calendar)
# ---------------------------------------------------------------------------


@router.patch("/visits/{visit_id}", response_model=VisitOut)
def update_visit_appointment(
    visit_id: str,
    payload: VisitUpdateRequest,
    current_user: User = Depends(require_roles("admin", "host")),
    db: Session = Depends(get_db),
) -> VisitOut:
    visit = db.get(VisitRequest, visit_id)
    if not visit:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if payload.scheduled_window is not None:
        visit.scheduled_window = payload.scheduled_window
    if payload.zone is not None:
        visit.zone = payload.zone
    if payload.purpose is not None:
        visit.purpose = payload.purpose
    db.add(
        AuditEvent(
            action="APPOINTMENT_UPDATED",
            entity_type="visit_request",
            entity_id=visit.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Updated appointment {visit.id} ({visit.scheduled_window}, {visit.zone}).",
        )
    )
    db.commit()
    db.refresh(visit)
    return _serialize_visit(visit, _latest_pass(db, visit.id))


# ---------------------------------------------------------------------------
# End-to-End Event & Attendee Checkpoint Tracking
# ---------------------------------------------------------------------------


def _build_attendee_journey(db: Session, attendee: Attendee, event: Event, checkpoints: list[EventCheckpoint]) -> AttendeeJourneyOut:
    records = (
        db.query(AttendanceRecord)
        .filter(AttendanceRecord.attendee_id == attendee.id, AttendanceRecord.event_id == event.id)
        .order_by(AttendanceRecord.scanned_at.asc())
        .all()
    )
    scanned_cp_ids = {r.checkpoint_id for r in records}
    final_exit_ids = {cp.id for cp in checkpoints if cp.is_final_exit}
    if any(cp_id in final_exit_ids for cp_id in scanned_cp_ids):
        journey_status = "Completed"
    elif len(records) > 0:
        journey_status = "Checked In"
    else:
        journey_status = "Registered"

    missed_mandatory = [
        cp.name for cp in checkpoints if cp.is_mandatory and not cp.is_final_exit and cp.id not in scanned_cp_ids
    ]
    last_rec = records[-1] if records else None
    return AttendeeJourneyOut(
        attendee=AttendeeOut.model_validate(attendee),
        event_name=event.name,
        journey_status=journey_status,
        last_checkpoint_name=last_rec.checkpoint_name if last_rec else None,
        last_scanned_at=last_rec.scanned_at if last_rec else None,
        missed_mandatory_checkpoints=missed_mandatory,
        records=[AttendanceRecordOut.model_validate(r) for r in records],
    )


@router.get("/events", response_model=list[EventOut])
def list_events(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[EventOut]:
    events = db.query(Event).order_by(Event.start_time.asc()).all()
    result: list[EventOut] = []
    for ev in events:
        cps = (
            db.query(EventCheckpoint)
            .filter(EventCheckpoint.event_id == ev.id)
            .order_by(EventCheckpoint.order_index.asc())
            .all()
        )
        result.append(
            EventOut(
                id=ev.id,
                name=ev.name,
                description=ev.description,
                location=ev.location,
                start_time=ev.start_time,
                end_time=ev.end_time,
                allow_repeat_scans=ev.allow_repeat_scans,
                status=ev.status,
                checkpoints=[CheckpointOut.model_validate(c) for c in cps],
            )
        )
    return result


@router.post("/events/{event_id}/checkpoints", response_model=CheckpointOut, status_code=status.HTTP_201_CREATED)
def create_checkpoint(
    event_id: str,
    payload: CheckpointCreateRequest,
    current_user: User = Depends(require_roles("admin", "host")),
    db: Session = Depends(get_db),
) -> CheckpointOut:
    ev = db.get(Event, event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    cp_id = f"CP-{secrets.token_hex(3).upper()}"
    cp = EventCheckpoint(
        id=cp_id,
        event_id=event_id,
        name=payload.name.strip(),
        location=payload.location.strip(),
        order_index=payload.order_index,
        is_mandatory=payload.is_mandatory,
        is_final_exit=payload.is_final_exit,
    )
    db.add(cp)
    db.add(
        AuditEvent(
            action="CHECKPOINT_CREATED",
            entity_type="event_checkpoint",
            entity_id=cp.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Added checkpoint '{cp.name}' to event {event_id}.",
        )
    )
    db.commit()
    db.refresh(cp)
    return CheckpointOut.model_validate(cp)


@router.get("/attendees", response_model=list[AttendeeOut])
def list_attendees(
    event_id: str = "EVT-2026-01",
    q: str = "",
    current_user: User = Depends(require_roles("admin", "security", "host", "lab")),
    db: Session = Depends(get_db),
) -> list[AttendeeOut]:
    query = db.query(Attendee).filter(Attendee.event_id == event_id)
    rows = query.order_by(desc(Attendee.registered_at)).all()
    if q.strip():
        needle = q.strip().lower()
        rows = [
            r
            for r in rows
            if needle in r.full_name.lower()
            or needle in r.id.lower()
            or needle in r.pass_token.lower()
            or needle in r.organization.lower()
        ]
    return [AttendeeOut.model_validate(r) for r in rows]


@router.post("/attendees", response_model=AttendeeOut, status_code=status.HTTP_201_CREATED)
def register_attendee(
    payload: AttendeeCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AttendeeOut:
    ev = db.get(Event, payload.event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    att_id = f"ATT-2026-{secrets.randbelow(900) + 100}-{secrets.token_hex(1).upper()}"
    token = f"ATT-QR-{secrets.token_hex(3).upper()}"
    attendee = Attendee(
        id=att_id,
        event_id=payload.event_id,
        full_name=payload.full_name.strip(),
        email=payload.email.strip(),
        organization=payload.organization.strip(),
        phone=payload.phone.strip(),
        pass_token=token,
        pass_status="Active",
        pass_expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
    )
    db.add(attendee)
    db.add(
        AuditEvent(
            action="ATTENDEE_REGISTERED",
            entity_type="attendee",
            entity_id=attendee.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Registered attendee {attendee.full_name} ({attendee.id}) with QR pass {attendee.pass_token}.",
        )
    )
    db.commit()
    db.refresh(attendee)
    return AttendeeOut.model_validate(attendee)


@router.get("/attendees/{attendee_id}/journey", response_model=AttendeeJourneyOut)
def get_attendee_journey(
    attendee_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AttendeeJourneyOut:
    attendee = db.get(Attendee, attendee_id)
    if not attendee:
        raise HTTPException(status_code=404, detail="Attendee not found")
    _check_attendee_owner(db, current_user, attendee.id)
    if os.getenv("IDENTITY_DEBUG") == "1":
        logging.getLogger("identity").info("journey user_id=%s attendee_id=%s event_id=%s", current_user.id, attendee.id, attendee.event_id)
    event = db.get(Event, attendee.event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    checkpoints = (
        db.query(EventCheckpoint)
        .filter(EventCheckpoint.event_id == event.id)
        .order_by(EventCheckpoint.order_index.asc())
        .all()
    )
    return _build_attendee_journey(db, attendee, event, checkpoints)


@router.post("/attendance/scan", response_model=AttendanceScanResponse)
def scan_attendance_checkpoint(
    payload: AttendanceScanRequest,
    current_user: User = Depends(require_roles("admin", "security", "host", "lab")),
    db: Session = Depends(get_db),
) -> AttendanceScanResponse:
    event = db.get(Event, payload.event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    checkpoint = db.get(EventCheckpoint, payload.checkpoint_id)
    if not checkpoint or checkpoint.event_id != event.id:
        raise HTTPException(status_code=400, detail="Checkpoint does not belong to the selected event")

    attendee = db.query(Attendee).filter(Attendee.pass_token == payload.pass_token.strip()).first()
    if not attendee:
        raise HTTPException(status_code=404, detail="Unregistered or invalid QR pass token")

    if attendee.event_id != event.id:
        raise HTTPException(status_code=400, detail="Attendee pass is not registered for this event")

    if attendee.pass_status == "Revoked":
        raise HTTPException(status_code=403, detail="Pass has been revoked")

    expires_at = attendee.pass_expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    is_expired = attendee.pass_status == "Expired" or expires_at < datetime.now(timezone.utc)
    if is_expired:
        if checkpoint.is_final_exit:
            has_entry = (
                db.query(AttendanceRecord)
                .filter(AttendanceRecord.attendee_id == attendee.id, AttendanceRecord.event_id == event.id)
                .count()
                > 0
            )
            if not has_entry:
                raise HTTPException(status_code=403, detail="Pass has expired")
        else:
            raise HTTPException(status_code=403, detail="Pass has expired")

    if not event.allow_repeat_scans:
        existing = (
            db.query(AttendanceRecord)
            .filter(
                AttendanceRecord.attendee_id == attendee.id,
                AttendanceRecord.event_id == event.id,
                AttendanceRecord.checkpoint_id == checkpoint.id,
            )
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=409,
                detail=f"Duplicate scan prevented: {attendee.full_name} already checked in at {checkpoint.name}",
            )

    record = AttendanceRecord(
        attendee_id=attendee.id,
        event_id=event.id,
        checkpoint_id=checkpoint.id,
        checkpoint_name=checkpoint.name,
        staff_id=current_user.id,
        staff_name=current_user.name,
        scan_status="Recorded",
        method=payload.method,
    )
    db.add(record)
    db.add(
        AuditEvent(
            action="ATTENDANCE_SCAN",
            entity_type="attendance_record",
            entity_id=attendee.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Recorded {checkpoint.name} ({checkpoint.id}) for {attendee.full_name} ({attendee.id}) via {payload.method}.",
        )
    )
    db.commit()
    db.refresh(record)
    return AttendanceScanResponse(
        status="Recorded",
        message=f"Checked in {attendee.full_name} at {checkpoint.name}",
        attendee=AttendeeOut.model_validate(attendee),
        record=AttendanceRecordOut.model_validate(record),
    )


@router.get("/attendance/dashboard", response_model=AttendanceDashboardOut)
def get_attendance_dashboard(
    event_id: str = "EVT-2026-01",
    q: str = "",
    current_user: User = Depends(require_roles("admin", "security", "host")),
    db: Session = Depends(get_db),
) -> AttendanceDashboardOut:
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    checkpoints = (
        db.query(EventCheckpoint)
        .filter(EventCheckpoint.event_id == event.id)
        .order_by(EventCheckpoint.order_index.asc())
        .all()
    )
    attendees = db.query(Attendee).filter(Attendee.event_id == event.id).order_by(desc(Attendee.registered_at)).all()
    journeys = [_build_attendee_journey(db, att, event, checkpoints) for att in attendees]

    total_registered = len(journeys)
    currently_checked_in = sum(1 for j in journeys if j.journey_status == "Checked In")
    completed_event = sum(1 for j in journeys if j.journey_status == "Completed")

    cp_counts: list[CheckpointCountOut] = []
    for cp in checkpoints:
        cnt = (
            db.query(AttendanceRecord)
            .filter(AttendanceRecord.event_id == event.id, AttendanceRecord.checkpoint_id == cp.id)
            .count()
        )
        cp_counts.append(
            CheckpointCountOut(
                checkpoint_id=cp.id,
                checkpoint_name=cp.name,
                order_index=cp.order_index,
                is_mandatory=cp.is_mandatory,
                count=cnt,
            )
        )

    if q.strip():
        needle = q.strip().lower()
        journeys = [
            j
            for j in journeys
            if needle in j.attendee.full_name.lower()
            or needle in j.attendee.id.lower()
            or needle in j.attendee.pass_token.lower()
            or needle in j.attendee.organization.lower()
        ]

    return AttendanceDashboardOut(
        event_id=event.id,
        event_name=event.name,
        total_registered=total_registered,
        currently_checked_in=currently_checked_in,
        completed_event=completed_event,
        checkpoint_counts=cp_counts,
        attendees=journeys,
    )


# ---------------------------------------------------------------------------
# Safety Checklist Templates & Submissions
# ---------------------------------------------------------------------------


@router.get("/checklists/templates", response_model=list[ChecklistTemplateOut])
def list_checklist_templates(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ChecklistTemplateOut]:
    rows = db.query(SafetyChecklistTemplate).order_by(SafetyChecklistTemplate.id.asc()).all()
    out: list[ChecklistTemplateOut] = []
    for r in rows:
        items = [ChecklistItemOut(**item) for item in json.loads(r.items_json)]
        out.append(ChecklistTemplateOut(id=r.id, name=r.name, zone=r.zone, status=r.status, items=items))
    return out


@router.post("/checklists/templates/{template_id}/submit", response_model=ChecklistSubmissionOut, status_code=status.HTTP_201_CREATED)
def submit_checklist_template(
    template_id: str,
    payload: ChecklistSubmitRequest,
    current_user: User = Depends(require_roles("admin", "lab", "host", "security", "visitor")),
    db: Session = Depends(get_db),
) -> ChecklistSubmissionOut:
    if current_user.role == "visitor":
        if payload.target_type == "visit":
            target = db.get(VisitRequest, payload.target_id.strip())
            if target is None or target.visitor_user_id != current_user.id:
                raise HTTPException(status_code=403, detail="Visit does not belong to this visitor.")
        elif payload.target_type == "attendee":
            _check_attendee_owner(db, current_user, payload.target_id.strip())
        else:
            raise HTTPException(status_code=403, detail="Visitors may only submit their own visit or attendee checklist.")
    tpl = db.get(SafetyChecklistTemplate, template_id)
    if not tpl:
        raise HTTPException(status_code=404, detail="Checklist template not found")

    items = json.loads(tpl.items_json)
    required_ids = {item["id"] for item in items if item.get("required")}
    completed_set = set(payload.completed_item_ids)
    all_mandatory = required_ids.issubset(completed_set)
    if not all_mandatory:
        raise HTTPException(
            status_code=400,
            detail="All mandatory safety checklist items must be acknowledged before submission.",
        )

    sub = ChecklistSubmission(
        template_id=tpl.id,
        template_name=tpl.name,
        target_type=payload.target_type,
        target_id=payload.target_id.strip(),
        completed_items_json=json.dumps(payload.completed_item_ids),
        all_mandatory_completed=all_mandatory,
        submitted_by_id=current_user.id,
        submitted_by_name=current_user.name,
    )
    db.add(sub)

    if payload.target_type == "visit":
        visit = db.get(VisitRequest, payload.target_id.strip())
        if visit:
            visit.checklist_completed = True

    db.add(
        AuditEvent(
            action="CHECKLIST_SUBMITTED",
            entity_type="checklist_submission",
            entity_id=f"{tpl.id}:{payload.target_id.strip()}",
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Completed safety checklist '{tpl.name}' for {payload.target_type} {payload.target_id.strip()}.",
        )
    )
    db.commit()
    db.refresh(sub)
    return ChecklistSubmissionOut(
        id=sub.id,
        template_id=sub.template_id,
        template_name=sub.template_name,
        target_type=sub.target_type,
        target_id=sub.target_id,
        completed_item_ids=json.loads(sub.completed_items_json),
        all_mandatory_completed=sub.all_mandatory_completed,
        submitted_by_id=sub.submitted_by_id,
        submitted_by_name=sub.submitted_by_name,
        submitted_at=sub.submitted_at,
    )


@router.get("/checklists/submissions", response_model=list[ChecklistSubmissionOut])
def list_checklist_submissions(
    current_user: User = Depends(require_roles("admin", "lab", "host", "security")),
    db: Session = Depends(get_db),
) -> list[ChecklistSubmissionOut]:
    rows = db.query(ChecklistSubmission).order_by(desc(ChecklistSubmission.submitted_at)).limit(50).all()
    return [
        ChecklistSubmissionOut(
            id=r.id,
            template_id=r.template_id,
            template_name=r.template_name,
            target_type=r.target_type,
            target_id=r.target_id,
            completed_item_ids=json.loads(r.completed_items_json),
            all_mandatory_completed=r.all_mandatory_completed,
            submitted_by_id=r.submitted_by_id,
            submitted_by_name=r.submitted_by_name,
            submitted_at=r.submitted_at,
        )
        for r in rows
    ]


# ---------------------------------------------------------------------------
# Event Creation, Lifecycle & Visitor Registration
# ---------------------------------------------------------------------------


@router.post("/events", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreateRequest,
    current_user: User = Depends(require_roles("admin", "host")),
    db: Session = Depends(get_db),
) -> EventOut:
    now = datetime.now(timezone.utc)
    ev_id = f"EVT-2026-{secrets.token_hex(2).upper()}"
    start_t = payload.start_time or now
    end_t = payload.end_time or (start_t + timedelta(hours=6))
    reg_open = payload.reg_open_at or (now - timedelta(hours=1))
    reg_close = payload.reg_close_at or end_t

    ev = Event(
        id=ev_id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        category=payload.category,
        department=payload.department,
        organiser_id=current_user.id,
        organiser_name=current_user.name,
        faculty_name=payload.faculty_name.strip() or current_user.name,
        location=payload.location.strip(),
        permitted_locations=payload.permitted_locations,
        start_time=start_t,
        end_time=end_t,
        reg_open_at=reg_open,
        reg_close_at=reg_close,
        max_capacity=payload.max_capacity,
        eligible_categories=payload.eligible_categories,
        registration_mode=payload.registration_mode,
        approval_mode=payload.approval_mode,
        equipment_requirements=payload.equipment_requirements,
        allow_repeat_scans=payload.allow_repeat_scans,
        status=payload.status,
    )
    db.add(ev)

    default_cps = [
        EventCheckpoint(id=f"CP-{secrets.token_hex(3).upper()}", event_id=ev_id, name="Main entrance", location=payload.location.strip(), order_index=1, is_mandatory=True, is_final_exit=False),
        EventCheckpoint(id=f"CP-{secrets.token_hex(3).upper()}", event_id=ev_id, name="Registration desk", location=payload.location.strip(), order_index=2, is_mandatory=True, is_final_exit=False),
        EventCheckpoint(id=f"CP-{secrets.token_hex(3).upper()}", event_id=ev_id, name="Final exit", location=payload.location.strip(), order_index=3, is_mandatory=True, is_final_exit=True),
    ]
    db.add_all(default_cps)
    db.add(
        AuditEvent(
            action="EVENT_CREATED",
            entity_type="event",
            entity_id=ev_id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Created event '{ev.name}' ({ev.status}, capacity={ev.max_capacity}).",
        )
    )
    db.commit()
    db.refresh(ev)
    return EventOut(
        id=ev.id,
        name=ev.name,
        description=ev.description,
        category=ev.category,
        department=ev.department,
        organiser_name=ev.organiser_name,
        faculty_name=ev.faculty_name,
        location=ev.location,
        permitted_locations=ev.permitted_locations,
        start_time=ev.start_time,
        end_time=ev.end_time,
        reg_open_at=ev.reg_open_at,
        reg_close_at=ev.reg_close_at,
        max_capacity=ev.max_capacity,
        eligible_categories=ev.eligible_categories,
        registration_mode=ev.registration_mode,
        approval_mode=ev.approval_mode,
        equipment_requirements=ev.equipment_requirements,
        allow_repeat_scans=ev.allow_repeat_scans,
        status=ev.status,
        checkpoints=[CheckpointOut.model_validate(c) for c in default_cps],
    )


@router.patch("/events/{event_id}", response_model=EventOut)
def update_event(
    event_id: str,
    payload: EventUpdateRequest,
    current_user: User = Depends(require_roles("admin", "host")),
    db: Session = Depends(get_db),
) -> EventOut:
    ev = db.get(Event, event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    if payload.name is not None:
        ev.name = payload.name.strip()
    if payload.description is not None:
        ev.description = payload.description.strip()
    if payload.location is not None:
        ev.location = payload.location.strip()
    if payload.max_capacity is not None:
        ev.max_capacity = payload.max_capacity
    if payload.status is not None:
        ev.status = payload.status
    if payload.approval_mode is not None:
        ev.approval_mode = payload.approval_mode
    db.add(
        AuditEvent(
            action="EVENT_UPDATED",
            entity_type="event",
            entity_id=ev.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Updated event '{ev.name}' (status={ev.status}).",
        )
    )
    db.commit()
    db.refresh(ev)
    cps = db.query(EventCheckpoint).filter(EventCheckpoint.event_id == ev.id).order_by(EventCheckpoint.order_index.asc()).all()
    return EventOut(
        id=ev.id,
        name=ev.name,
        description=ev.description,
        category=ev.category,
        department=ev.department,
        organiser_name=ev.organiser_name,
        faculty_name=ev.faculty_name,
        location=ev.location,
        permitted_locations=ev.permitted_locations,
        start_time=ev.start_time,
        end_time=ev.end_time,
        reg_open_at=ev.reg_open_at,
        reg_close_at=ev.reg_close_at,
        max_capacity=ev.max_capacity,
        eligible_categories=ev.eligible_categories,
        registration_mode=ev.registration_mode,
        approval_mode=ev.approval_mode,
        equipment_requirements=ev.equipment_requirements,
        allow_repeat_scans=ev.allow_repeat_scans,
        status=ev.status,
        checkpoints=[CheckpointOut.model_validate(c) for c in cps],
    )


def _issue_attendee_and_pass(db: Session, ev: Event, reg: EventRegistration, approver: User) -> None:
    att_id = f"ATT-2026-{secrets.randbelow(900) + 100}-{secrets.token_hex(1).upper()}"
    token = f"ATT-QR-{secrets.token_hex(4).upper()}"
    expires_at = ev.end_time if ev.end_time.tzinfo else ev.end_time.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        expires_at = datetime.now(timezone.utc) + timedelta(hours=24)

    attendee = Attendee(
        id=att_id,
        event_id=ev.id,
        full_name=reg.visitor_name,
        email=reg.visitor_email,
        organization=reg.organization,
        phone="",
        pass_token=token,
        pass_status="Active",
        pass_expires_at=expires_at,
    )
    db.add(attendee)
    reg.attendee_id = att_id
    reg.status = "Approved"
    reg.pass_token = token
    reg.pass_status = "Active"
    reg.pass_expires_at = expires_at
    reg.approved_by = approver.name
    reg.approved_at = datetime.now(timezone.utc)
    db.add(
        AuditEvent(
            action="QR_PASS_GENERATED",
            entity_type="event_registration",
            entity_id=reg.id,
            actor_id=approver.id,
            actor_role=approver.role,
            detail=f"Issued QR pass {token} for {reg.visitor_name} ({reg.id}) on event {ev.id}.",
        )
    )


@router.get("/registrations", response_model=list[EventRegistrationOut])
def list_all_registrations(
    event_id: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[EventRegistrationOut]:
    q = db.query(EventRegistration)
    if current_user.role == "visitor":
        q = q.join(RegistrationOwner, RegistrationOwner.registration_id == EventRegistration.id).filter(RegistrationOwner.user_id == current_user.id)
    if event_id:
        q = q.filter(EventRegistration.event_id == event_id)
    rows = q.order_by(desc(EventRegistration.registered_at)).all()
    return [EventRegistrationOut.model_validate(r) for r in rows]


@router.post("/events/{event_id}/register", response_model=EventRegistrationOut, status_code=status.HTTP_201_CREATED)
def register_for_event(
    event_id: str,
    payload: EventRegistrationCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EventRegistrationOut:
    ev = db.get(Event, event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    if ev.status not in ("Published", "Ongoing", "Active"):
        raise HTTPException(status_code=400, detail=f"Registration is not open (event status: {ev.status})")

    now = datetime.now(timezone.utc)
    reg_close = ev.reg_close_at if ev.reg_close_at.tzinfo else ev.reg_close_at.replace(tzinfo=timezone.utc)
    if now > reg_close:
        raise HTTPException(status_code=400, detail="Registration deadline has passed")

    if payload.visitor_email.strip():
        dup = (
            db.query(EventRegistration)
            .filter(
                EventRegistration.event_id == ev.id,
                EventRegistration.visitor_email == payload.visitor_email.strip(),
                EventRegistration.status.notin_(["Cancelled", "Rejected"]),
            )
            .first()
        )
        if dup:
            raise HTTPException(status_code=409, detail="Attendee is already registered for this event")

    confirmed_count = (
        db.query(EventRegistration)
        .filter(EventRegistration.event_id == ev.id, EventRegistration.status.in_(["Approved", "Attended"]))
        .count()
    )
    if confirmed_count >= ev.max_capacity:
        raise HTTPException(status_code=409, detail="Event capacity reached")

    reg = EventRegistration(
        id=f"REG-{secrets.token_hex(3).upper()}",
        event_id=ev.id,
        visitor_name=payload.visitor_name.strip(),
        visitor_email=payload.visitor_email.strip(),
        organization=payload.organization.strip(),
        visitor_category=payload.visitor_category.strip() or "Student",
        status="Pending",
        pass_status="Not Issued",
    )
    db.add(reg)
    db.flush()
    if current_user.role == "visitor":
        db.add(RegistrationOwner(registration_id=reg.id, user_id=current_user.id))
        credential = db.get(VisitorCredential, current_user.id)
        if credential is not None:
            credential.registration_id = reg.id
    if ev.approval_mode == "auto":
        _issue_attendee_and_pass(db, ev, reg, current_user)
    else:
        db.add(
            AuditEvent(
                action="REGISTRATION_SUBMITTED",
                entity_type="event_registration",
                entity_id=reg.id,
                actor_id=current_user.id,
                actor_role=current_user.role,
                detail=f"Submitted pending registration {reg.id} for {reg.visitor_name} on event {ev.id}.",
            )
        )
    db.commit()
    db.refresh(reg)
    return EventRegistrationOut.model_validate(reg)


@router.post("/registrations/{reg_id}/approve", response_model=EventRegistrationOut)
def approve_registration(
    reg_id: str,
    current_user: User = Depends(require_roles("admin", "host")),
    db: Session = Depends(get_db),
) -> EventRegistrationOut:
    reg = db.get(EventRegistration, reg_id)
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")
    ev = db.get(Event, reg.event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")

    confirmed_count = (
        db.query(EventRegistration)
        .filter(EventRegistration.event_id == ev.id, EventRegistration.status.in_(["Approved", "Attended"]))
        .count()
    )
    if confirmed_count >= ev.max_capacity:
        raise HTTPException(status_code=409, detail="Event capacity reached")

    _issue_attendee_and_pass(db, ev, reg, current_user)
    db.commit()
    db.refresh(reg)
    return EventRegistrationOut.model_validate(reg)


@router.post("/registrations/{reg_id}/reject", response_model=EventRegistrationOut)
def reject_registration(
    reg_id: str,
    payload: RegistrationDecisionRequest,
    current_user: User = Depends(require_roles("admin", "host")),
    db: Session = Depends(get_db),
) -> EventRegistrationOut:
    reg = db.get(EventRegistration, reg_id)
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")
    reg.status = "Rejected"
    reg.pass_status = "Not Issued"
    reg.rejection_reason = payload.reason.strip() or "Rejected by host"
    db.add(
        AuditEvent(
            action="REGISTRATION_REJECTED",
            entity_type="event_registration",
            entity_id=reg.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Rejected registration {reg.id}: {reg.rejection_reason}",
        )
    )
    db.commit()
    db.refresh(reg)
    return EventRegistrationOut.model_validate(reg)


@router.post("/registrations/{reg_id}/cancel", response_model=EventRegistrationOut)
def cancel_registration(
    reg_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EventRegistrationOut:
    reg = db.get(EventRegistration, reg_id)
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")
    if current_user.role == "visitor":
        owner = db.get(RegistrationOwner, reg.id)
        if owner is None or owner.user_id != current_user.id:
            raise HTTPException(status_code=403, detail="Registration does not belong to this visitor.")
    reg.status = "Cancelled"
    if reg.pass_token:
        reg.pass_status = "Cancelled"
        att = db.query(Attendee).filter(Attendee.pass_token == reg.pass_token).first()
        if att:
            att.pass_status = "Revoked"
    db.add(
        AuditEvent(
            action="REGISTRATION_CANCELLED",
            entity_type="event_registration",
            entity_id=reg.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Cancelled registration {reg.id} and revoked pass if issued.",
        )
    )
    db.commit()
    db.refresh(reg)
    return EventRegistrationOut.model_validate(reg)


# ---------------------------------------------------------------------------
# Equipment Custody, Loans, Returns, Extensions & Overdue Management
# ---------------------------------------------------------------------------


def _serialize_loan(db: Session, loan: EquipmentLoan) -> EquipmentLoanOut:
    items = db.query(EquipmentLoanItem).filter(EquipmentLoanItem.loan_id == loan.id).all()
    now = datetime.now(timezone.utc)
    exp = loan.expected_return_at if loan.expected_return_at.tzinfo else loan.expected_return_at.replace(tzinfo=timezone.utc)
    is_overdue = loan.actual_return_at is None and now > exp and loan.status in ("Issued", "Partially Returned")
    overdue_minutes = int((now - exp).total_seconds() // 60) if is_overdue else 0
    visitor_checkout_status = ""
    if loan.status in ("Issued", "Partially Returned"):
        has_exit = (
            db.query(AttendanceRecord)
            .join(EventCheckpoint, AttendanceRecord.checkpoint_id == EventCheckpoint.id)
            .filter(AttendanceRecord.attendee_id == loan.attendee_id, EventCheckpoint.is_final_exit.is_(True))
            .first()
        )
        checked_out_visit = (
            db.query(VisitRequest)
            .filter(VisitRequest.visitor_name == loan.attendee_name, VisitRequest.status == "Checked Out")
            .first()
        )
        if has_exit or checked_out_visit:
            visitor_checkout_status = "VISITOR CHECKED OUT — EQUIPMENT STILL ISSUED"
    return EquipmentLoanOut(
        id=loan.id,
        event_id=loan.event_id,
        attendee_id=loan.attendee_id,
        attendee_name=loan.attendee_name,
        attendee_contact=loan.attendee_contact,
        issuing_staff_id=loan.issuing_staff_id,
        issuing_staff_name=loan.issuing_staff_name,
        purpose=loan.purpose,
        issued_at=loan.issued_at,
        expected_return_at=loan.expected_return_at,
        original_expected_return_at=loan.original_expected_return_at,
        actual_return_at=loan.actual_return_at,
        loan_qr_token=loan.loan_qr_token,
        loan_qr_status=loan.loan_qr_status,
        visitor_checkout_status=visitor_checkout_status,
        status=loan.status,
        inspection_notes=loan.inspection_notes,
        is_overdue=is_overdue,
        overdue_minutes=overdue_minutes,
        items=[EquipmentLoanItemOut.model_validate(i) for i in items],
    )


@router.get("/loans", response_model=list[EquipmentLoanOut])
def list_loans(
    current_user: User = Depends(require_roles("admin", "lab", "host", "security")),
    db: Session = Depends(get_db),
) -> list[EquipmentLoanOut]:
    loans = db.query(EquipmentLoan).order_by(desc(EquipmentLoan.issued_at)).all()
    return [_serialize_loan(db, l) for l in loans]


@router.post("/loans", response_model=EquipmentLoanOut, status_code=status.HTTP_201_CREATED)
def create_equipment_loan(
    payload: EquipmentLoanCreateRequest,
    current_user: User = Depends(require_roles("admin", "lab")),
    db: Session = Depends(get_db),
) -> EquipmentLoanOut:
    att = db.get(Attendee, payload.attendee_id)
    if not att:
        raise HTTPException(status_code=404, detail="Attendee not found")

    loan_id = f"LN-{secrets.token_hex(3).upper()}"
    loan = EquipmentLoan(
        id=loan_id,
        event_id=payload.event_id or att.event_id,
        attendee_id=att.id,
        attendee_name=att.full_name,
        attendee_contact=att.email or att.phone,
        issuing_staff_id=current_user.id,
        issuing_staff_name=current_user.name,
        purpose=payload.purpose.strip(),
        expected_return_at=payload.expected_return_at,
        original_expected_return_at=payload.expected_return_at,
        borrower_ack=payload.borrower_ack,
        issuer_ack=payload.issuer_ack,
        loan_qr_token=f"LN-QR-{secrets.token_hex(4).upper()}",
        loan_qr_status="Active",
        status="Issued",
    )
    db.add(loan)

    for item_in in payload.items:
        asset = db.get(Asset, item_in.asset_id)
        if not asset:
            raise HTTPException(status_code=404, detail=f"Asset {item_in.asset_id} not found")
        if asset.availability != "Available" or asset.condition == "Damaged":
            raise HTTPException(
                status_code=409,
                detail=f"Asset {asset.id} is not available for issue (availability={asset.availability}, condition={asset.condition})",
            )
        asset.availability = "Issued"
        db.add(
            EquipmentLoanItem(
                loan_id=loan_id,
                asset_id=asset.id,
                asset_name=asset.name,
                serial_number=asset.qr_code,
                lab=asset.lab,
                checkout_condition=item_in.checkout_condition,
                accessories_issued=item_in.accessories_issued,
                item_status="Issued",
            )
        )

    db.add(
        AuditEvent(
            action="EQUIPMENT_LOAN_ISSUED",
            entity_type="equipment_loan",
            entity_id=loan_id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Issued {len(payload.items)} asset(s) under loan {loan_id} to {att.full_name} ({att.id}).",
        )
    )
    db.commit()
    db.refresh(loan)
    return _serialize_loan(db, loan)


@router.post("/loans/{loan_id}/return", response_model=EquipmentLoanOut)
def return_equipment_loan(
    loan_id: str,
    payload: EquipmentLoanReturnRequest,
    current_user: User = Depends(require_roles("admin", "lab")),
    db: Session = Depends(get_db),
) -> EquipmentLoanOut:
    loan = db.get(EquipmentLoan, loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")

    now = datetime.now(timezone.utc)
    loan_items = db.query(EquipmentLoanItem).filter(EquipmentLoanItem.loan_id == loan.id).all()
    item_map = {i.asset_id: i for i in loan_items}

    for ret in payload.items:
        li = item_map.get(ret.asset_id)
        if not li:
            raise HTTPException(status_code=404, detail=f"Asset {ret.asset_id} not in loan {loan_id}")
        li.return_condition = ret.return_condition
        li.accessories_returned = ret.accessories_returned
        li.item_status = ret.item_status
        li.returned_at = now

        asset = db.get(Asset, ret.asset_id)
        if asset:
            if ret.return_condition == "Damaged" or ret.item_status == "Damaged":
                asset.availability = "Maintenance"
                asset.condition = "Damaged"
                db.add(
                    MaintenanceTicket(
                        id=f"MNT-{secrets.token_hex(3).upper()}",
                        asset_id=asset.id,
                        priority="High",
                        summary=f"Returned damaged under loan {loan_id}: {payload.inspection_notes or 'Post-return inspection'}",
                        created_by=current_user.id,
                        status="Open",
                    )
                )
            elif ret.item_status == "Missing":
                asset.availability = "Lost"
            elif ret.item_status == "Return Under Inspection":
                asset.availability = "Return Under Inspection"
            else:
                asset.availability = "Available"
                asset.condition = ret.return_condition

    all_done = all(i.item_status != "Issued" for i in loan_items)
    any_damaged = any(i.item_status == "Damaged" for i in loan_items)
    any_missing = any(i.item_status == "Missing" for i in loan_items)
    if not all_done:
        loan.status = "Partially Returned"
    elif any_damaged:
        loan.status = "Damaged"
        loan.actual_return_at = now
        loan.loan_qr_status = "Revoked"
    elif any_missing:
        loan.status = "Lost"
        loan.loan_qr_status = "Revoked"
    else:
        loan.status = "Returned"
        loan.actual_return_at = now
        loan.loan_qr_status = "Revoked"

    if payload.inspection_notes:
        loan.inspection_notes = payload.inspection_notes

    db.add(
        AuditEvent(
            action="EQUIPMENT_LOAN_RETURNED",
            entity_type="equipment_loan",
            entity_id=loan.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Processed return for loan {loan.id} (status={loan.status}).",
        )
    )
    db.commit()
    db.refresh(loan)
    return _serialize_loan(db, loan)


@router.post("/loans/{loan_id}/extensions", response_model=LoanExtensionOut, status_code=status.HTTP_201_CREATED)
def request_loan_extension(
    loan_id: str,
    payload: LoanExtensionCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LoanExtensionOut:
    loan = db.get(EquipmentLoan, loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    ext = LoanExtensionRequest(
        loan_id=loan.id,
        requested_by=payload.requested_by.strip(),
        requested_until=payload.requested_until,
        reason=payload.reason.strip(),
        status="Pending",
    )
    db.add(ext)
    db.add(
        AuditEvent(
            action="LOAN_EXTENSION_REQUESTED",
            entity_type="equipment_loan",
            entity_id=loan.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Extension requested for loan {loan.id} until {payload.requested_until.isoformat()}.",
        )
    )
    db.commit()
    db.refresh(ext)
    return LoanExtensionOut.model_validate(ext)


@router.post("/attendees/{attendee_id}/revoke", response_model=AttendeeOut)
def revoke_attendee_pass(
    attendee_id: str,
    current_user: User = Depends(require_roles("admin", "security")),
    db: Session = Depends(get_db),
) -> AttendeeOut:
    att = db.get(Attendee, attendee_id)
    if not att:
        raise HTTPException(status_code=404, detail="Attendee not found")
    att.pass_status = "Revoked"
    reg = db.query(EventRegistration).filter(EventRegistration.attendee_id == att.id).first()
    if reg:
        reg.pass_status = "Revoked"
    db.add(
        AuditEvent(
            action="ATTENDEE_PASS_REVOKED",
            entity_type="attendee",
            entity_id=att.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Revoked QR pass {att.pass_token} for {att.full_name} ({att.id}).",
        )
    )
    db.commit()
    db.refresh(att)
    return AttendeeOut.model_validate(att)


@router.post("/loans/extensions/{ext_id}/decide", response_model=LoanExtensionOut)
def decide_loan_extension(
    ext_id: int,
    payload: LoanExtensionDecisionRequest,
    current_user: User = Depends(require_roles("admin", "lab")),
    db: Session = Depends(get_db),
) -> LoanExtensionOut:
    ext = db.get(LoanExtensionRequest, ext_id)
    if not ext:
        raise HTTPException(status_code=404, detail="Extension request not found")
    ext.status = payload.decision
    ext.reviewed_by = current_user.name
    ext.reviewed_at = datetime.now(timezone.utc)
    if payload.decision == "Approved":
        loan = db.get(EquipmentLoan, ext.loan_id)
        if loan:
            loan.expected_return_at = ext.requested_until
    db.add(
        AuditEvent(
            action=f"LOAN_EXTENSION_{payload.decision.upper()}",
            entity_type="equipment_loan",
            entity_id=ext.loan_id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"{payload.decision} extension #{ext.id} for loan {ext.loan_id}.",
        )
    )
    db.commit()
    db.refresh(ext)
    return LoanExtensionOut.model_validate(ext)


@router.post("/attendees/{attendee_id}/revoke", response_model=AttendeeOut)
def revoke_attendee_pass(
    attendee_id: str,
    current_user: User = Depends(require_roles("admin", "security")),
    db: Session = Depends(get_db),
) -> AttendeeOut:
    att = db.get(Attendee, attendee_id)
    if not att:
        raise HTTPException(status_code=404, detail="Attendee not found")
    att.pass_status = "Revoked"
    reg = db.query(EventRegistration).filter(EventRegistration.attendee_id == att.id).first()
    if reg:
        reg.pass_status = "Revoked"
    db.add(
        AuditEvent(
            action="ATTENDEE_PASS_REVOKED",
            entity_type="attendee",
            entity_id=att.id,
            actor_id=current_user.id,
            actor_role=current_user.role,
            detail=f"Revoked QR pass {att.pass_token} for {att.full_name} ({att.id}).",
        )
    )
    db.commit()
    db.refresh(att)
    return AttendeeOut.model_validate(att)
