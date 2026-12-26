# Regression tests for events custody.
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from app.main import app


def _auth_headers(client: TestClient, role: str) -> dict[str, str]:
    res = client.post("/api/v1/auth/login", json={"role": role})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_event_creation_registration_capacity_and_qr_approval() -> None:
    with TestClient(app) as client:
        host_h = _auth_headers(client, "host")
        vis_h = _auth_headers(client, "visitor")

        # 1. Host creates a workshop with max_capacity=1 and manual approval
        ev_res = client.post(
            "/api/v1/events",
            json={
                "name": "Autonomous Drone Lab Workshop",
                "category": "Workshop",
                "department": "Aerospace",
                "location": "Flight Lab 101",
                "max_capacity": 1,
                "approval_mode": "manual",
                "status": "Published",
            },
            headers=host_h,
        )
        assert ev_res.status_code == 201
        ev = ev_res.json()

        # 2. Visitor registers -> Pending, no QR pass yet
        r1 = client.post(
            f"/api/v1/events/{ev['id']}/register",
            json={"visitor_name": "Kavya Sharma", "visitor_email": "kavya@iit.ac.in", "visitor_category": "Student"},
            headers=vis_h,
        )
        assert r1.status_code == 201
        assert r1.json()["status"] == "Pending"
        assert r1.json()["pass_token"] is None

        # 3. Host approves -> QR pass generated
        app_res = client.post(f"/api/v1/registrations/{r1.json()['id']}/approve", headers=host_h)
        assert app_res.status_code == 200
        assert app_res.json()["status"] == "Approved"
        assert app_res.json()["pass_token"].startswith("ATT-QR-")

        # 4. Second registration -> capacity reached (409)
        r2 = client.post(
            f"/api/v1/events/{ev['id']}/register",
            json={"visitor_name": "Arjun Mehta", "visitor_email": "arjun@iit.ac.in"},
            headers=vis_h,
        )
        assert r2.status_code == 409


def test_equipment_loan_partial_return_extension_and_overdue() -> None:
    with TestClient(app) as client:
        adm_h = _auth_headers(client, "admin")
        client.post("/api/v1/admin/reset-demo", headers=adm_h)
        lab_h = _auth_headers(client, "lab")
        client.post("/api/v1/assets/AST-402/return", json={"condition": "Good", "notes": "Returned before loan test"}, headers=lab_h)
        assets = client.get("/api/v1/assets", headers=lab_h).json()
        available = [a for a in assets if a["availability"] == "Available" and a["condition"] != "Damaged"]
        assert len(available) >= 2

        past_due = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
        loan_res = client.post(
            "/api/v1/loans",
            json={
                "event_id": "EVT-2026-01",
                "attendee_id": "ATT-2026-001",
                "purpose": "Robotics Sensor Calibration",
                "expected_return_at": past_due,
                "items": [
                    {"asset_id": available[0]["id"], "checkout_condition": "Good", "accessories_issued": "USB-C cable"},
                    {"asset_id": available[1]["id"], "checkout_condition": "Good", "accessories_issued": "Power adapter"},
                ],
            },
            headers=lab_h,
        )
        assert loan_res.status_code == 201
        loan = loan_res.json()
        assert loan["is_overdue"] is True
        assert loan["status"] == "Issued"

        # Cannot reissue already-issued asset
        dup_loan = client.post(
            "/api/v1/loans",
            json={
                "attendee_id": "ATT-2026-002",
                "purpose": "Test",
                "expected_return_at": past_due,
                "items": [{"asset_id": available[0]["id"]}],
            },
            headers=lab_h,
        )
        assert dup_loan.status_code == 409

        # Request & approve extension
        new_due = (datetime.now(timezone.utc) + timedelta(hours=4)).isoformat()
        ext = client.post(
            f"/api/v1/loans/{loan['id']}/extensions",
            json={"requested_by": "Ananya Rao", "requested_until": new_due, "reason": "Extra calibration run"},
            headers=lab_h,
        )
        assert ext.status_code == 201
        dec = client.post(
            f"/api/v1/loans/extensions/{ext.json()['id']}/decide",
            json={"decision": "Approved"},
            headers=lab_h,
        )
        assert dec.status_code == 200
        assert dec.json()["status"] == "Approved"

        # Partial return (first item Good, second item still out)
        part = client.post(
            f"/api/v1/loans/{loan['id']}/return",
            json={
                "inspection_notes": "First item returned clean",
                "items": [{"asset_id": available[0]["id"], "return_condition": "Good", "accessories_returned": "USB-C cable", "item_status": "Returned"}],
            },
            headers=lab_h,
        )
        assert part.status_code == 200
        assert part.json()["status"] == "Partially Returned"

        # Return second item Damaged -> MaintenanceTicket created, cannot reissue
        dmg = client.post(
            f"/api/v1/loans/{loan['id']}/return",
            json={
                "inspection_notes": "Cracked housing",
                "items": [{"asset_id": available[1]["id"], "return_condition": "Damaged", "accessories_returned": "Power adapter", "item_status": "Damaged"}],
            },
            headers=lab_h,
        )
        assert dmg.status_code == 200
        assert dmg.json()["status"] == "Damaged"

        reissue = client.post(
            "/api/v1/loans",
            json={
                "attendee_id": "ATT-2026-002",
                "purpose": "Try damaged",
                "expected_return_at": new_due,
                "items": [{"asset_id": available[1]["id"]}],
            },
            headers=lab_h,
        )
        assert reissue.status_code == 409
