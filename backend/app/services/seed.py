# Initial database records.
import json
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models.entities import (
    Alert,
    Asset,
    AssetInspection,
    AttendanceRecord,
    Attendee,
    AuditEvent,
    ChecklistSubmission,
    Event,
    EventCheckpoint,
    MaintenanceTicket,
    SafetyChecklistTemplate,
    User,
    VisitEvent,
    VisitPass,
    VisitRequest,
)


def seed_if_empty(db: Session) -> None:
    if db.query(User).count() > 0:
        return
    reset_demo_data(db)


def reset_demo_data(db: Session) -> None:
    for model in (
        ChecklistSubmission,
        SafetyChecklistTemplate,
        AttendanceRecord,
        Attendee,
        EventCheckpoint,
        Event,
        AuditEvent,
        VisitEvent,
        VisitPass,
        AssetInspection,
        MaintenanceTicket,
        Alert,
        Asset,
        VisitRequest,
        User,
    ):
        db.query(model).delete()
    db.commit()

    now = datetime.now(timezone.utc)

    users = [
        User(
            id="usr-vis-01",
            name="Ananya Rao",
            email="ananya.rao@guest.example",
            role="visitor",
            role_label="Visitor",
            department="IISc Robotics Consortium",
            badge_code="VIS-2026-0412",
        ),
        User(
            id="usr-hst-01",
            name="Dr. Vikram Kulkarni",
            email="v.kulkarni@campus.edu",
            role="host",
            role_label="Host / Faculty",
            department="Robotics & Autonomous Systems",
            badge_code="FAC-108",
        ),
        User(
            id="usr-sec-01",
            name="Raghavendra Nair",
            email="r.nair@security.campus.edu",
            role="security",
            role_label="Security Officer",
            department="Main Gate & Perimeter Control",
            badge_code="SEC-042",
        ),
        User(
            id="usr-lab-01",
            name="Meera Deshmukh",
            email="m.deshmukh@labs.campus.edu",
            role="lab",
            role_label="Lab Manager",
            department="Embedded Systems & Mechatronics Lab",
            badge_code="LAB-214",
        ),
        User(
            id="usr-adm-01",
            name="Siddharth Menon",
            email="s.menon@ops.campus.edu",
            role="admin",
            role_label="Administrator",
            department="Campus Operations Command",
            badge_code="ADM-001",
        ),
    ]
    db.add_all(users)

    visits = [
        VisitRequest(
            id="VST-2026-084",
            visitor_user_id="usr-vis-01",
            visitor_name="Ananya Rao",
            organization="IISc Robotics Consortium",
            host_user_id="usr-hst-01",
            host_name="Dr. Vikram Kulkarni",
            host_department="Robotics & Autonomous Systems",
            purpose="Sensor Calibration & Autonomous Rover Trial",
            language="en",
            zone="Block C · Mechatronics Lab 204",
            scheduled_window="Today, 10:00 – 18:30 IST",
            status="Checked In",
            checklist_required=True,
            checklist_completed=True,
            assigned_asset_id="AST-402",
            created_at=now - timedelta(hours=5),
        ),
        VisitRequest(
            id="VST-2026-091",
            visitor_user_id="usr-vis-01",
            visitor_name="Karthik Subramanian",
            organization="Nitte Precision Systems",
            host_user_id="usr-hst-01",
            host_name="Dr. Vikram Kulkarni",
            host_department="Robotics & Autonomous Systems",
            purpose="Vendor Hardware Inspection",
            language="kn",
            zone="Block B · Embedded Lab 102",
            scheduled_window="Today, 15:30 – 18:00 IST",
            status="Pending",
            checklist_required=True,
            checklist_completed=False,
            created_at=now - timedelta(minutes=35),
        ),
        VisitRequest(
            id="VST-2026-079",
            visitor_user_id="usr-vis-01",
            visitor_name="Priya Nair",
            organization="Karnataka Innovation Hub",
            host_user_id="usr-hst-01",
            host_name="Dr. Vikram Kulkarni",
            host_department="Robotics & Autonomous Systems",
            purpose="Academic Accreditation Review",
            language="en",
            zone="Admin Wing · Seminar Hall 1",
            scheduled_window="Today, 09:30 – 17:00 IST",
            status="Approved",
            checklist_required=False,
            checklist_completed=False,
            created_at=now - timedelta(hours=7),
        ),
        VisitRequest(
            id="VST-2026-063",
            visitor_user_id="usr-vis-01",
            visitor_name="Rohan Deshpande",
            organization="Apex Metrology",
            host_user_id="usr-hst-01",
            host_name="Dr. Vikram Kulkarni",
            host_department="Robotics & Autonomous Systems",
            purpose="Oscilloscope Maintenance",
            language="hi",
            zone="Block D · Cleanroom Annex",
            scheduled_window="Yesterday, 11:00 – 15:00 IST",
            status="Expired",
            checklist_required=True,
            checklist_completed=True,
            created_at=now - timedelta(days=1, hours=4),
        ),
    ]
    db.add_all(visits)

    passes = [
        VisitPass(
            token="GS-OPQ-88412",
            visit_id="VST-2026-084",
            authorized_zone="Block C · Mechatronics Lab 204",
            issued_at=now - timedelta(hours=4),
            expires_at=now + timedelta(hours=8),
            revoked=False,
            checked_in=True,
            checked_out=False,
        ),
        VisitPass(
            token="GS-OPQ-77109",
            visit_id="VST-2026-079",
            authorized_zone="Admin Wing · Seminar Hall 1",
            issued_at=now - timedelta(hours=6),
            expires_at=now + timedelta(hours=6),
            revoked=False,
            checked_in=False,
            checked_out=False,
        ),
        VisitPass(
            token="GS-OPQ-63011",
            visit_id="VST-2026-063",
            authorized_zone="Block D · Cleanroom Annex",
            issued_at=now - timedelta(days=1, hours=3),
            expires_at=now - timedelta(hours=18),
            revoked=False,
            checked_in=True,
            checked_out=True,
        ),
        VisitPass(
            token="GS-OPQ-REV99",
            visit_id="VST-2026-063",
            authorized_zone="Block D · Cleanroom Annex",
            issued_at=now - timedelta(days=1),
            expires_at=now + timedelta(hours=4),
            revoked=True,
            checked_in=False,
            checked_out=False,
        ),
    ]
    db.add_all(passes)

    events = [
        VisitEvent(
            visit_id="VST-2026-084",
            event_type="VISIT_CREATED",
            method="system",
            actor_id="usr-vis-01",
            detail="Visitor registration submitted.",
            created_at=now - timedelta(hours=5),
        ),
        VisitEvent(
            visit_id="VST-2026-084",
            event_type="VISIT_APPROVED",
            method="system",
            actor_id="usr-hst-01",
            detail="Approved by Dr. Vikram Kulkarni; opaque pass GS-OPQ-88412 issued.",
            created_at=now - timedelta(hours=4),
        ),
        VisitEvent(
            visit_id="VST-2026-084",
            event_type="CHECK_IN",
            method="qr",
            actor_id="usr-sec-01",
            detail="Checked in at North Gate Lane 1.",
            created_at=now - timedelta(hours=3, minutes=30),
        ),
        VisitEvent(
            visit_id="VST-2026-084",
            event_type="CHECKLIST_ACKNOWLEDGED",
            method="system",
            actor_id="usr-vis-01",
            detail="Mechatronics Lab 204 PPE safety checklist acknowledged.",
            created_at=now - timedelta(hours=3, minutes=15),
        ),
        VisitEvent(
            visit_id="VST-2026-084",
            event_type="ASSET_ISSUED",
            method="system",
            actor_id="usr-lab-01",
            detail="Asset AST-402 (LiDAR Calibration Rig) issued in Good condition.",
            created_at=now - timedelta(hours=3),
        ),
    ]
    db.add_all(events)

    assets = [
        Asset(
            id="AST-402",
            name="LiDAR Calibration Rig (Velodyne Puck)",
            category="Optical & Sensing",
            lab="Mechatronics Lab 204",
            custodian="Meera Deshmukh",
            availability="Checked Out",
            condition="Good",
            qr_code="GS-AST-402-OPQ",
            assigned_visit_id="VST-2026-084",
            last_inspected_at=now - timedelta(hours=3),
        ),
        Asset(
            id="AST-318",
            name="Keysight 4-Ch Digital Oscilloscope",
            category="Test & Measurement",
            lab="Embedded Lab 102",
            custodian="Meera Deshmukh",
            availability="Available",
            condition="Good",
            qr_code="GS-AST-318-OPQ",
            last_inspected_at=now - timedelta(days=1),
        ),
        Asset(
            id="AST-209",
            name="Thermal Imaging Camera FLIR E8",
            category="Diagnostics",
            lab="Power Electronics Lab",
            custodian="Suresh Iyer",
            availability="Overdue",
            condition="Fair",
            qr_code="GS-AST-209-OPQ",
            last_inspected_at=now - timedelta(days=2),
        ),
        Asset(
            id="AST-115",
            name="3-Axis Gimbal Actuator Bench",
            category="Robotics Hardware",
            lab="Mechatronics Lab 204",
            custodian="Meera Deshmukh",
            availability="Maintenance",
            condition="Damaged",
            qr_code="GS-AST-115-OPQ",
            last_inspected_at=now - timedelta(hours=5),
        ),
    ]
    db.add_all(assets)

    inspections = [
        AssetInspection(
            asset_id="AST-402",
            stage="pre_checkout",
            condition="Good",
            notes="Optical housing clean; calibration seal intact.",
            inspector_id="usr-lab-01",
            inspector_name="Meera Deshmukh",
            visit_id="VST-2026-084",
            created_at=now - timedelta(hours=3),
        ),
        AssetInspection(
            asset_id="AST-115",
            stage="post_return",
            condition="Damaged",
            notes="Minor bearing play observed on yaw axis during return check.",
            inspector_id="usr-lab-01",
            inspector_name="Meera Deshmukh",
            created_at=now - timedelta(hours=5),
        ),
    ]
    db.add_all(inspections)

    tickets = [
        MaintenanceTicket(
            id="MNT-101",
            asset_id="AST-115",
            priority="High",
            status="Open",
            summary="Yaw-axis bearing play flagged after return inspection.",
            created_by="usr-lab-01",
            created_at=now - timedelta(hours=5),
        )
    ]
    db.add_all(tickets)

    alerts = [
        Alert(
            id="ALT-901",
            title="Expired pass scan attempt at North Turnstile",
            category="Credential Anomaly",
            severity="High",
            zone="North Gate · Lane 2",
            status="Open",
            explanation="Token GS-OPQ-63011 expired yesterday. Gate remained locked.",
            recommended_action="Verify visitor identity and direct to Host for renewal if needed.",
            created_at=now - timedelta(minutes=12),
        ),
        Alert(
            id="ALT-902",
            title="Overdue equipment return: FLIR E8 (AST-209)",
            category="Asset Custody",
            severity="Medium",
            zone="Power Electronics Lab",
            status="Investigating",
            explanation="Return window elapsed by 3 hours 15 minutes.",
            recommended_action="Contact custodian Suresh Iyer and initiate return inspection.",
            created_at=now - timedelta(minutes=44),
        ),
        Alert(
            id="ALT-903",
            title="Post-return condition change logged on AST-115",
            category="Asset Health",
            severity="Critical",
            zone="Mechatronics Lab 204",
            status="Open",
            explanation="Lab manager flagged bearing play during return inspection; maintenance ticket MNT-101 queued.",
            recommended_action="Keep AST-115 out of checkout rotation until technician clears MNT-101.",
            created_at=now - timedelta(hours=5),
        ),
    ]
    db.add_all(alerts)

    audits = [
        AuditEvent(
            action="ASSET_CHECKOUT",
            entity_type="asset",
            entity_id="AST-402",
            actor_id="usr-lab-01",
            actor_role="lab",
            detail="Issued AST-402 to VST-2026-084 after pre-use inspection (Good).",
            created_at=now - timedelta(hours=3),
        ),
        AuditEvent(
            action="PASS_CHECK_IN",
            entity_type="visit_pass",
            entity_id="GS-OPQ-88412",
            actor_id="usr-sec-01",
            actor_role="security",
            detail="Verified and checked in VST-2026-084 via QR at North Gate.",
            created_at=now - timedelta(hours=3, minutes=30),
        ),
        AuditEvent(
            action="VISIT_APPROVED",
            entity_type="visit_request",
            entity_id="VST-2026-084",
            actor_id="usr-hst-01",
            actor_role="host",
            detail="Approved visit VST-2026-084 and issued opaque pass GS-OPQ-88412.",
            created_at=now - timedelta(hours=4),
        ),
    ]
    db.add_all(audits)

    # Seed default Event, Checkpoints, Attendees, Attendance, and Safety Checklist Templates
    event = Event(
        id="EVT-2026-01",
        name="HYPERION 2026 Campus Symposium",
        description="Annual robotics, cleanroom, and campus innovation symposium.",
        location="Main Campus & Block C",
        start_time=now - timedelta(hours=4),
        end_time=now + timedelta(hours=8),
        allow_repeat_scans=False,
        status="Active",
    )
    db.add(event)

    checkpoints = [
        EventCheckpoint(id="CP-01", event_id="EVT-2026-01", name="Registration", location="Atrium Desk", order_index=1, is_mandatory=True, is_final_exit=False),
        EventCheckpoint(id="CP-02", event_id="EVT-2026-01", name="Main entrance", location="North Gate", order_index=2, is_mandatory=True, is_final_exit=False),
        EventCheckpoint(id="CP-03", event_id="EVT-2026-01", name="Opening ceremony", location="Main Auditorium", order_index=3, is_mandatory=True, is_final_exit=False),
        EventCheckpoint(id="CP-04", event_id="EVT-2026-01", name="Auditorium/session entry", location="Hall A", order_index=4, is_mandatory=False, is_final_exit=False),
        EventCheckpoint(id="CP-05", event_id="EVT-2026-01", name="Workshop or laboratory entry", location="Mechatronics Lab 204", order_index=5, is_mandatory=True, is_final_exit=False),
        EventCheckpoint(id="CP-06", event_id="EVT-2026-01", name="Lunch", location="Campus Dining Hall", order_index=6, is_mandatory=False, is_final_exit=False),
        EventCheckpoint(id="CP-07", event_id="EVT-2026-01", name="Final exit", location="North Gate Exit", order_index=7, is_mandatory=True, is_final_exit=True),
    ]
    db.add_all(checkpoints)

    attendees = [
        Attendee(
            id="ATT-2026-001",
            event_id="EVT-2026-01",
            full_name="Ananya Rao",
            email="ananya.rao@iitb.ac.in",
            organization="IIT Bombay Robotics",
            phone="+91-98201-11223",
            pass_token="ATT-QR-88412",
            pass_status="Active",
            pass_expires_at=now + timedelta(hours=12),
        ),
        Attendee(
            id="ATT-2026-002",
            event_id="EVT-2026-01",
            full_name="Rohan Kulkarni",
            email="rohan.k@aero-research.org",
            organization="Aero Research Lab",
            phone="+91-98201-44556",
            pass_token="ATT-QR-77109",
            pass_status="Active",
            pass_expires_at=now + timedelta(hours=12),
        ),
        Attendee(
            id="ATT-2026-003",
            event_id="EVT-2026-01",
            full_name="Siddharth Nair",
            email="siddharth@voltgrid.io",
            organization="VoltGrid Systems",
            phone="+91-98201-77889",
            pass_token="ATT-QR-REV99",
            pass_status="Revoked",
            pass_expires_at=now + timedelta(hours=12),
        ),
    ]
    db.add_all(attendees)

    attendance_records = [
        AttendanceRecord(
            attendee_id="ATT-2026-001",
            event_id="EVT-2026-01",
            checkpoint_id="CP-01",
            checkpoint_name="Registration",
            staff_id="usr-sec-01",
            staff_name="Vikram Singh",
            scan_status="Recorded",
            method="qr",
            scanned_at=now - timedelta(hours=3, minutes=45),
        ),
        AttendanceRecord(
            attendee_id="ATT-2026-001",
            event_id="EVT-2026-01",
            checkpoint_id="CP-02",
            checkpoint_name="Main entrance",
            staff_id="usr-sec-01",
            staff_name="Vikram Singh",
            scan_status="Recorded",
            method="qr",
            scanned_at=now - timedelta(hours=3, minutes=30),
        ),
        AttendanceRecord(
            attendee_id="ATT-2026-002",
            event_id="EVT-2026-01",
            checkpoint_id="CP-01",
            checkpoint_name="Registration",
            staff_id="usr-sec-01",
            staff_name="Vikram Singh",
            scan_status="Recorded",
            method="qr",
            scanned_at=now - timedelta(hours=3, minutes=20),
        ),
    ]
    db.add_all(attendance_records)

    templates = [
        SafetyChecklistTemplate(
            id="CHK-01",
            name="Mechatronics & Robotics PPE Checklist",
            zone="Mechatronics Lab 204",
            status="Active",
            items_json=json.dumps([
                {"id": "ppe-glasses", "label": "Safety glasses / eye protection worn", "required": True},
                {"id": "ppe-shoes", "label": "Closed-toe safety footwear verified", "required": True},
                {"id": "estop-brief", "label": "Emergency stop (E-stop) locations briefed", "required": True},
                {"id": "loose-items", "label": "Loose clothing, jewelry, and hair secured", "required": True},
                {"id": "bench-clear", "label": "Workstation cleared of unauthorized liquids", "required": False},
            ]),
        ),
        SafetyChecklistTemplate(
            id="CHK-02",
            name="Cleanroom & ESD Grounding Protocol",
            zone="Cleanroom Bay 2",
            status="Active",
            items_json=json.dumps([
                {"id": "esd-strap", "label": "ESD wrist strap tested and grounded", "required": True},
                {"id": "clean-suit", "label": "Cleanroom gown, cap, and shoe covers worn", "required": True},
                {"id": "air-shower", "label": "Air shower cycle completed", "required": True},
                {"id": "wafer-handling", "label": "Non-contact wafer handling SOP acknowledged", "required": True},
            ]),
        ),
        SafetyChecklistTemplate(
            id="CHK-03",
            name="High-Voltage Power Lab Induction",
            zone="Power Systems Lab",
            status="Active",
            items_json=json.dumps([
                {"id": "hv-gloves", "label": "Insulated Class-00 HV gloves inspected", "required": True},
                {"id": "lockout-tagout", "label": "Lockout/Tagout (LOTO) procedure confirmed", "required": True},
                {"id": "buddy-system", "label": "Two-person buddy rule active in HV bay", "required": True},
            ]),
        ),
    ]
    db.add_all(templates)
    db.commit()
