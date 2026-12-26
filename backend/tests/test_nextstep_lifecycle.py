# Regression tests for nextstep lifecycle.
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from app.core.database import SessionLocal
from app.main import app
from app.models.entities import Attendee


def _auth_headers(client: TestClient, role: str) -> dict[str, str]:
    res = client.post("/api/v1/auth/login", json={"role": role})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_full_nextstep_event_lifecycle_and_expired_exit() -> None:
    with TestClient(app) as client:
        host_h = _auth_headers(client, "host")
        adm_h = _auth_headers(client, "admin")
        vis_h = _auth_headers(client, "visitor")
        sec_h = _auth_headers(client, "security")

        # 1. Host creates Robotics Symposium as Pending Approval
        ev_res = client.post(
            "/api/v1/events",
            json={
                "name": "Robotics Symposium 2026",
                "category": "Symposium",
                "department": "Robotics",
                "location": "Main Auditorium",
                "max_capacity": 100,
                "approval_mode": "auto",
                "status": "Pending Approval",
            },
            headers=host_h,
        )
        assert ev_res.status_code == 201
        ev = ev_res.json()

        # 2. Host adds 7 NextStep stages (each creates a checkpoint)
        stages = [
            ("Main Entrance", "North Gate", 1, True, False),
            ("Opening Ceremony", "Main Auditorium", 2, True, False),
            ("Robotics Presentations", "Hall A", 3, False, False),
            ("Robotics Workshop", "Mechatronics Lab 204", 4, True, False),
            ("Lunch", "Dining Hall", 5, False, False),
            ("Project Demonstrations", "Atrium", 6, False, False),
            ("Final Exit", "North Gate Exit", 7, True, True),
        ]
        created_cps = []
        for idx, (name, loc, order_idx, mand, is_exit) in enumerate(stages):
            cp = client.post(
                f"/api/v1/events/{ev['id']}/checkpoints",
                json={
                    "name": name,
                    "location": loc,
                    "order_index": order_idx + 10,
                    "is_mandatory": mand,
                    "is_final_exit": is_exit,
                },
                headers=host_h,
            )
            assert cp.status_code == 201
            created_cps.append(cp.json())

        # 3. Admin approves & publishes event
        pub = client.patch(f"/api/v1/events/{ev['id']}", json={"status": "Published"}, headers=adm_h)
        assert pub.status_code == 200
        assert pub.json()["status"] == "Published"

        # 4. Visitor registers -> auto-confirmed with QR pass
        reg = client.post(
            f"/api/v1/events/{ev['id']}/register",
            json={
                "visitor_name": "Neha Verma",
                "visitor_email": "neha.verma@iit.ac.in",
                "organization": "IIT Robotics",
                "visitor_category": "Student",
            },
            headers=vis_h,
        )
        assert reg.status_code == 201
        reg_data = reg.json()
        assert reg_data["status"] == "Approved"
        assert reg_data["pass_token"].startswith("ATT-QR-")

        # 5. Security scans Main Entrance & Opening Ceremony
        s1 = client.post(
            "/api/v1/attendance/scan",
            json={"pass_token": reg_data["pass_token"], "event_id": ev["id"], "checkpoint_id": created_cps[0]["id"], "method": "qr"},
            headers=sec_h,
        )
        assert s1.status_code == 200

        s2 = client.post(
            "/api/v1/attendance/scan",
            json={"pass_token": reg_data["pass_token"], "event_id": ev["id"], "checkpoint_id": created_cps[1]["id"], "method": "qr"},
            headers=sec_h,
        )
        assert s2.status_code == 200

        # 6. Expire pass -> new non-exit entry rejected (403), but Final Exit allowed!
        db = SessionLocal()
        try:
            att = db.get(Attendee, reg_data["attendee_id"])
            assert att is not None
            att.pass_expires_at = datetime.now(timezone.utc) - timedelta(minutes=5)
            db.commit()
        finally:
            db.close()

        blocked = client.post(
            "/api/v1/attendance/scan",
            json={"pass_token": reg_data["pass_token"], "event_id": ev["id"], "checkpoint_id": created_cps[3]["id"], "method": "qr"},
            headers=sec_h,
        )
        assert blocked.status_code == 403

        exit_ok = client.post(
            "/api/v1/attendance/scan",
            json={"pass_token": reg_data["pass_token"], "event_id": ev["id"], "checkpoint_id": created_cps[6]["id"], "method": "qr"},
            headers=sec_h,
        )
        assert exit_ok.status_code == 200

        # 7. Final journey shows Completed
        journey = client.get(f"/api/v1/attendees/{reg_data['attendee_id']}/journey", headers=adm_h)
        assert journey.status_code == 200
        assert journey.json()["journey_status"] == "Completed"
        assert len(journey.json()["records"]) == 3
