# API request and response schemas.
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    resume_code: str | None = None
    role: Literal["visitor", "host", "security", "lab", "admin"]


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    role_label: str
    department: str
    badge_code: str

    model_config = {"from_attributes": True}


class LoginResponse(BaseModel):
    access_token: str
    visitId: str | None = None
    registrationId: str | None = None
    token_type: str = "bearer"
    user: UserOut
    resume_code: str | None = None


class VisitCreateRequest(BaseModel):
    visitor_name: str = Field(min_length=2, max_length=120)
    organization: str = Field(min_length=2, max_length=160)
    host_user_id: str = Field(default="usr-hst-01")
    purpose: str = Field(min_length=4, max_length=500)
    zone: str = Field(default="Block C · Mechatronics Lab 204", min_length=2, max_length=160)
    scheduled_window: str = Field(default="Today, 14:00 – 17:30 IST", min_length=4, max_length=120)
    language: Literal["en", "kn", "hi"] = "en"
    checklist_required: bool = True


class VisitRejectRequest(BaseModel):
    reason: str = Field(min_length=3, max_length=400)


class VisitApproveRequest(BaseModel):
    zone: str | None = None
    valid_hours: int = Field(default=8, ge=1, le=24)


class NextStepItem(BaseModel):
    key: str
    title: str
    detail: str
    state: Literal["done", "current", "upcoming", "blocked"]


class VisitOut(BaseModel):
    visitor_user_id: str
    id: str
    visitor_name: str
    organization: str
    host_user_id: str
    host_name: str
    host_department: str
    purpose: str
    language: str
    zone: str
    scheduled_window: str
    status: str
    rejection_reason: str | None = None
    checklist_required: bool
    checklist_completed: bool
    assigned_asset_id: str | None = None
    pass_token: str | None = None
    pass_expires_at: datetime | None = None
    pass_revoked: bool | None = None
    created_at: datetime


class VisitDetailOut(VisitOut):
    next_steps: list[NextStepItem]
    events: list[dict]


class ChecklistAckRequest(BaseModel):
    items_acknowledged: list[str] = Field(min_length=1)


class PassVerifyRequest(BaseModel):
    token: str = Field(min_length=3, max_length=64)
    method: Literal["qr", "nfc", "manual"] = "qr"
    zone: str = "North Gate"
    simulated: bool = False


class PassVerifyResponse(BaseModel):
    token: str
    verdict: Literal["VALID", "INVALID", "EXPIRED", "REVOKED", "NEEDS_REVIEW"]
    reason: str
    visit_id: str | None = None
    visitor_name: str | None = None
    authorized_zone: str | None = None
    expires_at: datetime | None = None
    checked_in: bool = False
    checked_out: bool = False
    method: str
    simulated: bool


class AssetCheckoutRequest(BaseModel):
    visit_id: str = Field(min_length=3, max_length=48)
    condition: Literal["Good", "Fair", "Damaged"] = "Good"
    notes: str = Field(default="Pre-issue inspection passed.", max_length=400)


class AssetReturnRequest(BaseModel):
    condition: Literal["Good", "Fair", "Damaged"]
    notes: str = Field(min_length=3, max_length=400)


class AssetOut(BaseModel):
    id: str
    name: str
    category: str
    lab: str
    custodian: str
    availability: str
    condition: str
    qr_code: str
    assigned_visit_id: str | None = None
    last_inspected_at: datetime

    model_config = {"from_attributes": True}


class VisitUpdateRequest(BaseModel):
    scheduled_window: str | None = Field(default=None, min_length=3, max_length=120)
    zone: str | None = Field(default=None, min_length=2, max_length=120)
    purpose: str | None = Field(default=None, min_length=3, max_length=500)


class CheckpointOut(BaseModel):
    id: str
    event_id: str
    name: str
    location: str
    order_index: int
    is_mandatory: bool
    is_final_exit: bool

    model_config = {"from_attributes": True}


class CheckpointCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    location: str = Field(default="Campus", min_length=2, max_length=120)
    order_index: int = Field(default=1, ge=1)
    is_mandatory: bool = True
    is_final_exit: bool = False


class EventOut(BaseModel):
    id: str
    name: str
    description: str
    category: str = "Symposium"
    department: str = "Robotics & Mechatronics"
    organiser_name: str = "Dr. Arvind Rao"
    faculty_name: str = "Dr. Arvind Rao"
    location: str
    permitted_locations: str = ""
    start_time: datetime
    end_time: datetime
    reg_open_at: datetime | None = None
    reg_close_at: datetime | None = None
    max_capacity: int = 100
    eligible_categories: str = "Student, Researcher, Industry, Faculty"
    registration_mode: str = "public"
    approval_mode: str = "manual"
    equipment_requirements: str = ""
    allow_repeat_scans: bool
    status: str
    checkpoints: list[CheckpointOut] = []

    model_config = {"from_attributes": True}


class EventCreateRequest(BaseModel):
    name: str = Field(min_length=3, max_length=160)
    description: str = ""
    category: str = "Workshop"
    department: str = "Robotics & Mechatronics"
    faculty_name: str = "Dr. Arvind Rao"
    location: str = Field(min_length=2, max_length=160)
    permitted_locations: str = "Main Campus, North Gate"
    start_time: datetime | None = None
    end_time: datetime | None = None
    reg_open_at: datetime | None = None
    reg_close_at: datetime | None = None
    max_capacity: int = Field(default=50, ge=1, le=5000)
    eligible_categories: str = "Student, Researcher, Industry, Faculty"
    registration_mode: str = Field(default="public", pattern="^(public|invite_only|restricted)$")
    approval_mode: str = Field(default="manual", pattern="^(auto|manual)$")
    equipment_requirements: str = ""
    allow_repeat_scans: bool = False
    status: str = Field(default="Published", pattern="^(Draft|Pending Approval|Published|Registration Closed|Ongoing|Completed|Cancelled)$")


class EventUpdateRequest(BaseModel):
    name: str | None = None
    description: str | None = None
    location: str | None = None
    max_capacity: int | None = Field(default=None, ge=1)
    status: str | None = None
    approval_mode: str | None = None


class AttendeeCreateRequest(BaseModel):
    event_id: str = Field(default="EVT-2026-01", min_length=2, max_length=32)
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(default="", max_length=160)
    organization: str = Field(default="", max_length=160)
    phone: str = Field(default="", max_length=40)


class AttendeeOut(BaseModel):
    id: str
    event_id: str
    full_name: str
    email: str
    organization: str
    phone: str
    pass_token: str
    pass_status: str
    pass_expires_at: datetime
    registered_at: datetime

    model_config = {"from_attributes": True}


class AttendanceScanRequest(BaseModel):
    pass_token: str = Field(min_length=3, max_length=64)
    event_id: str = Field(default="EVT-2026-01", min_length=2, max_length=32)
    checkpoint_id: str = Field(min_length=2, max_length=32)
    method: str = Field(default="qr", pattern="^(qr|manual)$")


class AttendanceRecordOut(BaseModel):
    id: int
    attendee_id: str
    event_id: str
    checkpoint_id: str
    checkpoint_name: str
    staff_id: str
    staff_name: str
    scan_status: str
    method: str
    scanned_at: datetime

    model_config = {"from_attributes": True}


class AttendanceScanResponse(BaseModel):
    status: str
    message: str
    attendee: AttendeeOut | None = None
    record: AttendanceRecordOut | None = None


class AttendeeJourneyOut(BaseModel):
    attendee: AttendeeOut
    event_name: str
    journey_status: str  # Registered | Checked In | Completed
    last_checkpoint_name: str | None = None
    last_scanned_at: datetime | None = None
    missed_mandatory_checkpoints: list[str] = []
    records: list[AttendanceRecordOut] = []


class CheckpointCountOut(BaseModel):
    checkpoint_id: str
    checkpoint_name: str
    order_index: int
    is_mandatory: bool
    count: int


class AttendanceDashboardOut(BaseModel):
    event_id: str
    event_name: str
    total_registered: int
    currently_checked_in: int
    completed_event: int
    checkpoint_counts: list[CheckpointCountOut]
    attendees: list[AttendeeJourneyOut]


class ChecklistItemOut(BaseModel):
    id: str
    label: str
    required: bool


class ChecklistTemplateOut(BaseModel):
    id: str
    name: str
    zone: str
    status: str
    items: list[ChecklistItemOut]


class ChecklistSubmitRequest(BaseModel):
    target_type: str = Field(pattern="^(attendee|visit|asset|activity)$")
    target_id: str = Field(min_length=2, max_length=64)
    completed_item_ids: list[str] = []


class ChecklistSubmissionOut(BaseModel):
    id: int
    template_id: str
    template_name: str
    target_type: str
    target_id: str
    completed_item_ids: list[str]
    all_mandatory_completed: bool
    submitted_by_id: str
    submitted_by_name: str
    submitted_at: datetime


class EventRegistrationCreateRequest(BaseModel):
    visitor_name: str = Field(min_length=2, max_length=120)
    visitor_email: str = ""
    organization: str = ""
    visitor_category: str = "Student"


class EventRegistrationOut(BaseModel):
    id: str
    event_id: str
    attendee_id: str | None = None
    visitor_name: str
    visitor_email: str
    organization: str
    visitor_category: str
    status: str
    pass_token: str | None = None
    pass_status: str
    pass_expires_at: datetime | None = None
    rejection_reason: str | None = None
    approved_by: str | None = None
    approved_at: datetime | None = None
    registered_at: datetime

    model_config = {"from_attributes": True}


class RegistrationDecisionRequest(BaseModel):
    reason: str = ""


class EquipmentLoanItemInput(BaseModel):
    asset_id: str
    checkout_condition: str = "Good"
    accessories_issued: str = ""


class EquipmentLoanCreateRequest(BaseModel):
    event_id: str | None = None
    attendee_id: str
    purpose: str = Field(min_length=3, max_length=500)
    expected_return_at: datetime
    borrower_ack: bool = True
    issuer_ack: bool = True
    items: list[EquipmentLoanItemInput] = Field(min_length=1)


class EquipmentLoanItemOut(BaseModel):
    id: int
    loan_id: str
    asset_id: str
    asset_name: str
    serial_number: str
    lab: str
    checkout_condition: str
    return_condition: str | None = None
    accessories_issued: str
    accessories_returned: str
    item_status: str
    returned_at: datetime | None = None

    model_config = {"from_attributes": True}


class EquipmentLoanOut(BaseModel):
    id: str
    event_id: str | None = None
    attendee_id: str
    attendee_name: str
    attendee_contact: str
    issuing_staff_id: str
    issuing_staff_name: str
    purpose: str
    issued_at: datetime
    expected_return_at: datetime
    original_expected_return_at: datetime
    actual_return_at: datetime | None = None
    loan_qr_token: str = ""
    loan_qr_status: str = "Active"
    visitor_checkout_status: str = ""
    status: str
    inspection_notes: str
    is_overdue: bool = False
    overdue_minutes: int = 0
    items: list[EquipmentLoanItemOut] = []

    model_config = {"from_attributes": True}


class EquipmentLoanItemReturnInput(BaseModel):
    asset_id: str
    return_condition: str = Field(default="Good", pattern="^(Good|Fair|Damaged|Missing)$")
    accessories_returned: str = ""
    item_status: str = Field(default="Returned", pattern="^(Returned|Damaged|Missing|Return Under Inspection)$")


class EquipmentLoanReturnRequest(BaseModel):
    inspection_notes: str = ""
    items: list[EquipmentLoanItemReturnInput] = Field(min_length=1)


class LoanExtensionCreateRequest(BaseModel):
    requested_by: str = Field(min_length=2, max_length=120)
    requested_until: datetime
    reason: str = Field(min_length=3, max_length=500)


class LoanExtensionDecisionRequest(BaseModel):
    decision: str = Field(pattern="^(Approved|Rejected)$")


class LoanExtensionOut(BaseModel):
    id: int
    loan_id: str
    requested_by: str
    requested_until: datetime
    reason: str
    status: str
    reviewed_by: str | None = None
    reviewed_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}
