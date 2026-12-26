# Database models.
from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(160), unique=True, nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False)  # visitor|host|security|lab|admin
    role_label: Mapped[str] = mapped_column(String(64), nullable=False)
    department: Mapped[str] = mapped_column(String(120), nullable=False)
    badge_code: Mapped[str] = mapped_column(String(48), nullable=False)


class VisitRequest(Base):
    __tablename__ = "visit_requests"

    id: Mapped[str] = mapped_column(String(48), primary_key=True)
    visitor_user_id: Mapped[str] = mapped_column(String(64), ForeignKey("users.id"), nullable=False)
    visitor_name: Mapped[str] = mapped_column(String(120), nullable=False)
    organization: Mapped[str] = mapped_column(String(160), nullable=False)
    host_user_id: Mapped[str] = mapped_column(String(64), ForeignKey("users.id"), nullable=False)
    host_name: Mapped[str] = mapped_column(String(120), nullable=False)
    host_department: Mapped[str] = mapped_column(String(120), nullable=False)
    purpose: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[str] = mapped_column(String(16), default="en", nullable=False)
    zone: Mapped[str] = mapped_column(String(160), nullable=False)
    scheduled_window: Mapped[str] = mapped_column(String(120), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="Pending", nullable=False)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    checklist_required: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    checklist_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    assigned_asset_id: Mapped[str | None] = mapped_column(String(48), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class VisitPass(Base):
    __tablename__ = "visit_passes"

    token: Mapped[str] = mapped_column(String(64), primary_key=True)
    visit_id: Mapped[str] = mapped_column(String(48), ForeignKey("visit_requests.id"), nullable=False, index=True)
    authorized_zone: Mapped[str] = mapped_column(String(160), nullable=False)
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    checked_in: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    checked_out: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class VisitEvent(Base):
    __tablename__ = "visit_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    visit_id: Mapped[str] = mapped_column(String(48), ForeignKey("visit_requests.id"), nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    method: Mapped[str] = mapped_column(String(24), default="system", nullable=False)  # qr|nfc|manual|system
    simulated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    actor_id: Mapped[str] = mapped_column(String(64), nullable=False)
    detail: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Asset(Base):
    __tablename__ = "assets"

    id: Mapped[str] = mapped_column(String(48), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(80), nullable=False)
    lab: Mapped[str] = mapped_column(String(120), nullable=False)
    custodian: Mapped[str] = mapped_column(String(120), nullable=False)
    availability: Mapped[str] = mapped_column(String(32), default="Available", nullable=False)
    condition: Mapped[str] = mapped_column(String(32), default="Good", nullable=False)
    qr_code: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    assigned_visit_id: Mapped[str | None] = mapped_column(String(48), nullable=True)
    last_inspected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class AssetInspection(Base):
    __tablename__ = "asset_inspections"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    asset_id: Mapped[str] = mapped_column(String(48), ForeignKey("assets.id"), nullable=False, index=True)
    stage: Mapped[str] = mapped_column(String(32), nullable=False)  # pre_checkout | post_return | routine
    condition: Mapped[str] = mapped_column(String(32), nullable=False)  # Good | Fair | Damaged
    notes: Mapped[str] = mapped_column(Text, nullable=False)
    inspector_id: Mapped[str] = mapped_column(String(64), nullable=False)
    inspector_name: Mapped[str] = mapped_column(String(120), nullable=False)
    visit_id: Mapped[str | None] = mapped_column(String(48), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class MaintenanceTicket(Base):
    __tablename__ = "maintenance_tickets"

    id: Mapped[str] = mapped_column(String(48), primary_key=True)
    asset_id: Mapped[str] = mapped_column(String(48), ForeignKey("assets.id"), nullable=False, index=True)
    priority: Mapped[str] = mapped_column(String(24), default="High", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="Open", nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    created_by: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[str] = mapped_column(String(48), primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    severity: Mapped[str] = mapped_column(String(24), nullable=False)
    zone: Mapped[str] = mapped_column(String(120), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="Open", nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    recommended_action: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    action: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_type: Mapped[str] = mapped_column(String(48), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_role: Mapped[str] = mapped_column(String(32), nullable=False)
    detail: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Event(Base):
    __tablename__ = "events"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    category: Mapped[str] = mapped_column(String(64), default="Symposium", nullable=False)
    department: Mapped[str] = mapped_column(String(120), default="Robotics & Mechatronics", nullable=False)
    organiser_id: Mapped[str] = mapped_column(String(64), default="usr-hst-01", nullable=False)
    organiser_name: Mapped[str] = mapped_column(String(120), default="Dr. Arvind Rao", nullable=False)
    faculty_name: Mapped[str] = mapped_column(String(120), default="Dr. Arvind Rao", nullable=False)
    location: Mapped[str] = mapped_column(String(160), default="Main Campus", nullable=False)
    permitted_locations: Mapped[str] = mapped_column(Text, default="Main Campus, North Gate, Mechatronics Lab 204", nullable=False)
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    reg_open_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    reg_close_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    max_capacity: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    eligible_categories: Mapped[str] = mapped_column(String(160), default="Student, Researcher, Industry, Faculty", nullable=False)
    registration_mode: Mapped[str] = mapped_column(String(32), default="public", nullable=False)  # public | invite_only | restricted
    approval_mode: Mapped[str] = mapped_column(String(32), default="manual", nullable=False)  # auto | manual
    required_checklists_json: Mapped[str] = mapped_column(Text, default='["CHK-01"]', nullable=False)
    equipment_requirements: Mapped[str] = mapped_column(Text, default="Standard Lab PPE", nullable=False)
    allow_repeat_scans: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="Published", nullable=False)  # Draft | Pending Approval | Published | Registration Closed | Ongoing | Completed | Cancelled
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class EventCheckpoint(Base):
    __tablename__ = "event_checkpoints"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    event_id: Mapped[str] = mapped_column(ForeignKey("events.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    location: Mapped[str] = mapped_column(String(120), default="Campus", nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_mandatory: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_final_exit: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    allowed_roles: Mapped[str] = mapped_column(String(120), default="admin,security,host,lab", nullable=False)
    eligibility_rule: Mapped[str] = mapped_column(String(120), default="All Approved", nullable=False)
    active_from: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    active_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Attendee(Base):
    __tablename__ = "attendees"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    event_id: Mapped[str] = mapped_column(ForeignKey("events.id"), nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    organization: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    phone: Mapped[str] = mapped_column(String(40), default="", nullable=False)
    pass_token: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    pass_status: Mapped[str] = mapped_column(String(24), default="Active", nullable=False)
    pass_expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    registered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    attendee_id: Mapped[str] = mapped_column(ForeignKey("attendees.id"), nullable=False, index=True)
    event_id: Mapped[str] = mapped_column(ForeignKey("events.id"), nullable=False, index=True)
    checkpoint_id: Mapped[str] = mapped_column(ForeignKey("event_checkpoints.id"), nullable=False, index=True)
    checkpoint_name: Mapped[str] = mapped_column(String(120), nullable=False)
    staff_id: Mapped[str] = mapped_column(String(64), nullable=False)
    staff_name: Mapped[str] = mapped_column(String(120), nullable=False)
    scan_status: Mapped[str] = mapped_column(String(32), default="Recorded", nullable=False)
    method: Mapped[str] = mapped_column(String(16), default="qr", nullable=False)
    scanned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class SafetyChecklistTemplate(Base):
    __tablename__ = "safety_checklist_templates"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    zone: Mapped[str] = mapped_column(String(120), default="General Lab", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="Active", nullable=False)
    items_json: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class ChecklistSubmission(Base):
    __tablename__ = "checklist_submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    template_id: Mapped[str] = mapped_column(ForeignKey("safety_checklist_templates.id"), nullable=False, index=True)
    template_name: Mapped[str] = mapped_column(String(160), nullable=False)
    target_type: Mapped[str] = mapped_column(String(32), nullable=False)
    target_id: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    completed_items_json: Mapped[str] = mapped_column(Text, nullable=False)
    all_mandatory_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    submitted_by_id: Mapped[str] = mapped_column(String(64), nullable=False)
    submitted_by_name: Mapped[str] = mapped_column(String(120), nullable=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class EventRegistration(Base):
    __tablename__ = "event_registrations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    event_id: Mapped[str] = mapped_column(ForeignKey("events.id"), nullable=False, index=True)
    attendee_id: Mapped[str | None] = mapped_column(ForeignKey("attendees.id"), nullable=True, index=True)
    visitor_name: Mapped[str] = mapped_column(String(120), nullable=False)
    visitor_email: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    organization: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    visitor_category: Mapped[str] = mapped_column(String(64), default="Student", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="Pending", nullable=False)  # Pending | Approved | Rejected | Waitlisted | Cancelled | Attended
    pass_token: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    pass_status: Mapped[str] = mapped_column(String(24), default="Not Issued", nullable=False)  # Not Issued | Active | Revoked | Expired | Cancelled
    pass_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    approved_by: Mapped[str | None] = mapped_column(String(120), nullable=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    registered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class EquipmentLoan(Base):
    __tablename__ = "equipment_loans"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    event_id: Mapped[str | None] = mapped_column(ForeignKey("events.id"), nullable=True, index=True)
    attendee_id: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    attendee_name: Mapped[str] = mapped_column(String(120), nullable=False)
    attendee_contact: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    issuing_staff_id: Mapped[str] = mapped_column(String(64), nullable=False)
    issuing_staff_name: Mapped[str] = mapped_column(String(120), nullable=False)
    purpose: Mapped[str] = mapped_column(Text, nullable=False)
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    expected_return_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    original_expected_return_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    actual_return_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    borrower_ack: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    issuer_ack: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    loan_qr_token: Mapped[str] = mapped_column(String(64), default="", nullable=False, index=True)
    loan_qr_status: Mapped[str] = mapped_column(String(24), default="Active", nullable=False)  # Active | Revoked | Expired
    status: Mapped[str] = mapped_column(String(32), default="Issued", nullable=False)  # Issued | Partially Returned | Return Under Inspection | Returned | Damaged | Lost
    inspection_notes: Mapped[str] = mapped_column(Text, default="", nullable=False)


class EquipmentLoanItem(Base):
    __tablename__ = "equipment_loan_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    loan_id: Mapped[str] = mapped_column(ForeignKey("equipment_loans.id"), nullable=False, index=True)
    asset_id: Mapped[str] = mapped_column(ForeignKey("assets.id"), nullable=False, index=True)
    asset_name: Mapped[str] = mapped_column(String(160), nullable=False)
    serial_number: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    lab: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    checkout_condition: Mapped[str] = mapped_column(String(32), default="Good", nullable=False)
    return_condition: Mapped[str | None] = mapped_column(String(32), nullable=True)
    accessories_issued: Mapped[str] = mapped_column(Text, default="", nullable=False)
    accessories_returned: Mapped[str] = mapped_column(Text, default="", nullable=False)
    item_status: Mapped[str] = mapped_column(String(32), default="Issued", nullable=False)  # Issued | Returned | Damaged | Missing | Return Under Inspection
    returned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class LoanExtensionRequest(Base):
    __tablename__ = "loan_extension_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    loan_id: Mapped[str] = mapped_column(ForeignKey("equipment_loans.id"), nullable=False, index=True)
    requested_by: Mapped[str] = mapped_column(String(120), nullable=False)
    requested_until: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="Pending", nullable=False)  # Pending | Approved | Rejected
    reviewed_by: Mapped[str | None] = mapped_column(String(120), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class VisitorCredential(Base):
    __tablename__ = "visitor_credentials"
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), primary_key=True)
    visit_id: Mapped[str | None] = mapped_column(String(48), nullable=True)
    registration_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    code_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)


class RegistrationOwner(Base):
    __tablename__ = "registration_owners"
    registration_id: Mapped[str] = mapped_column(ForeignKey("event_registrations.id"), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
