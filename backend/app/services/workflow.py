# Campus workflow logic.
import secrets
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.entities import Alert, AuditEvent, VisitPass, VisitRequest
from app.schemas.api import NextStepItem


def generate_opaque_token() -> str:
    return f"GS-OPQ-{secrets.token_hex(3).upper()}"


def generate_id(prefix: str) -> str:
    return f"{prefix}-{secrets.token_hex(2).upper()}"


def record_audit(
    db: Session,
    *,
    action: str,
    entity_type: str,
    entity_id: str,
    actor_id: str,
    actor_role: str,
    detail: str,
) -> None:
    db.add(
        AuditEvent(
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            actor_id=actor_id,
            actor_role=actor_role,
            detail=detail,
            created_at=datetime.now(timezone.utc),
        )
    )


def create_anomaly_alert(
    db: Session,
    *,
    title: str,
    category: str,
    severity: str,
    zone: str,
    explanation: str,
    recommended_action: str,
) -> Alert:
    alert = Alert(
        id=generate_id("ALT"),
        title=title,
        category=category,
        severity=severity,
        zone=zone,
        status="Open",
        explanation=explanation,
        recommended_action=recommended_action,
        created_at=datetime.now(timezone.utc),
    )
    db.add(alert)
    return alert


def compute_next_steps(visit: VisitRequest, visit_pass: VisitPass | None) -> list[NextStepItem]:
    is_rejected = visit.status == "Rejected"
    is_approved = visit.status in ("Approved", "Checked In", "Completed")
    is_checked_in = visit_pass.checked_in if visit_pass else False
    is_checked_out = visit_pass.checked_out if visit_pass else False

    steps: list[NextStepItem] = [
        NextStepItem(
            key="registration",
            title="Registration Submitted",
            detail=f"Submitted for {visit.zone}",
            state="done",
        ),
        NextStepItem(
            key="approval",
            title="Host Approval",
            detail=(
                f"Rejected: {visit.rejection_reason}"
                if is_rejected
                else f"Approved by {visit.host_name}"
                if is_approved
                else f"Awaiting review by {visit.host_name}"
            ),
            state="blocked" if is_rejected else "done" if is_approved else "current",
        ),
        NextStepItem(
            key="check_in",
            title="Gate Check-In",
            detail=(
                "Checked in via Digital Passport"
                if is_checked_in
                else "Present Digital Passport QR/NFC at gate"
                if is_approved
                else "Unlocks after host approval"
            ),
            state=(
                "blocked"
                if is_rejected
                else "done"
                if is_checked_in
                else "current"
                if is_approved
                else "upcoming"
            ),
        ),
    ]

    steps.append(
        NextStepItem(
            key="checklist",
            title="Laboratory Safety Checklist",
            detail=(
                "Safety acknowledgements recorded"
                if visit.checklist_completed
                else "Complete mandatory PPE & lab briefing"
                if visit.checklist_required
                else "Optional orientation — not required for this zone"
            ),
            state=(
                "blocked"
                if is_rejected
                else "done"
                if (visit.checklist_completed or (not visit.checklist_required and is_checked_in))
                else "current"
                if (visit.checklist_required and is_checked_in)
                else "upcoming"
            ),
        )
    )

    steps.append(
        NextStepItem(
            key="asset",
            title="Equipment Custody",
            detail=(
                f"Assigned asset {visit.assigned_asset_id} — return before exit"
                if visit.assigned_asset_id
                else "No lab equipment assigned yet"
            ),
            state=(
                "blocked"
                if is_rejected
                else "done"
                if (is_checked_out and bool(visit.assigned_asset_id))
                else "current"
                if (is_checked_in and bool(visit.assigned_asset_id))
                else "upcoming"
            ),
        )
    )

    steps.append(
        NextStepItem(
            key="check_out",
            title="Gate Check-Out",
            detail="Visit completed" if is_checked_out else "Scan Digital Passport on exit",
            state=(
                "done"
                if is_checked_out
                else "current"
                if (is_checked_in and (not visit.checklist_required or visit.checklist_completed) and not visit.assigned_asset_id)
                else "upcoming"
            ),
        )
    )

    return steps
