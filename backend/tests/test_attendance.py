# Regression tests for attendance.
from fastapi.testclient import TestClient
from app.main import app


def _auth_headers(client: TestClient, role: str) -> dict[str, str]:
    res = client.post("/api/v1/auth/login", json={"role": role})
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_end_to_end_attendee_checkpoint_tracking() -> None:
    with TestClient(app) as client:
        adm_h = _auth_headers(client, "admin")
        sec_h = _auth_headers(client, "security")

        # 1. Register a sample attendee
        reg = client.post(
            "/api/v1/attendees",
            json={
                "event_id": "EVT-2026-01",
                "full_name": "Priya Menon",
                "email": "priya@robotics.org",
                "organization": "Robotics Society",
                "phone": "+91-99000-12345",
            },
            headers=adm_h,
        )
        assert reg.status_code == 201
        att = reg.json()
        assert att["id"].startswith("ATT-2026-")
        assert att["pass_token"].startswith("ATT-QR-")

        # 2. Scan at Main entrance (CP-02)
        s1 = client.post(
            "/api/v1/attendance/scan",
            json={
                "pass_token": att["pass_token"],
                "event_id": "EVT-2026-01",
                "checkpoint_id": "CP-02",
                "method": "qr",
            },
            headers=sec_h,
        )
        assert s1.status_code == 200
        assert s1.json()["status"] == "Recorded"

        # 3. Scan at Opening ceremony (CP-03)
        s2 = client.post(
            "/api/v1/attendance/scan",
            json={
                "pass_token": att["pass_token"],
                "event_id": "EVT-2026-01",
                "checkpoint_id": "CP-03",
                "method": "qr",
            },
            headers=sec_h,
        )
        assert s2.status_code == 200

        # 4. Confirm timeline contains both stages
        journey = client.get(f"/api/v1/attendees/{att['id']}/journey", headers=adm_h)
        assert journey.status_code == 200
        jdata = journey.json()
        assert jdata["journey_status"] == "Checked In"
        assert len(jdata["records"]) == 2
        assert [r["checkpoint_name"] for r in jdata["records"]] == ["Main entrance", "Opening ceremony"]

        # 5. Duplicate scan at CP-02 is prevented
        dup = client.post(
            "/api/v1/attendance/scan",
            json={
                "pass_token": att["pass_token"],
                "event_id": "EVT-2026-01",
                "checkpoint_id": "CP-02",
                "method": "qr",
            },
            headers=sec_h,
        )
        assert dup.status_code == 409

        # 6. Invalid QR code is rejected
        inv = client.post(
            "/api/v1/attendance/scan",
            json={
                "pass_token": "ATT-QR-INVALID",
                "event_id": "EVT-2026-01",
                "checkpoint_id": "CP-02",
                "method": "qr",
            },
            headers=sec_h,
        )
        assert inv.status_code == 404

        # 7. Revoked QR code is rejected
        rev = client.post(
            "/api/v1/attendance/scan",
            json={
                "pass_token": "ATT-QR-REV99",
                "event_id": "EVT-2026-01",
                "checkpoint_id": "CP-02",
                "method": "qr",
            },
            headers=sec_h,
        )
        assert rev.status_code == 403

        # 8. Admin dashboard reflects updated counts
        dash = client.get("/api/v1/attendance/dashboard?event_id=EVT-2026-01", headers=adm_h)
        assert dash.status_code == 200
        ddata = dash.json()
        assert ddata["total_registered"] >= 4
        assert ddata["currently_checked_in"] >= 3


def test_checklist_submission_and_appointment_update() -> None:
    with TestClient(app) as client:
        lab_h = _auth_headers(client, "lab")
        host_h = _auth_headers(client, "host")

        tpls = client.get("/api/v1/checklists/templates", headers=lab_h)
        assert tpls.status_code == 200
        items = tpls.json()[0]["items"]
        required_ids = [i["id"] for i in items if i["required"]]

        # Incomplete mandatory items -> 400
        bad = client.post(
            f"/api/v1/checklists/templates/{tpls.json()[0]['id']}/submit",
            json={"target_type": "asset", "target_id": "AST-402", "completed_item_ids": []},
            headers=lab_h,
        )
        assert bad.status_code == 400

        # Complete mandatory items -> 201
        ok = client.post(
            f"/api/v1/checklists/templates/{tpls.json()[0]['id']}/submit",
            json={"target_type": "asset", "target_id": "AST-402", "completed_item_ids": required_ids},
            headers=lab_h,
        )
        assert ok.status_code == 201
        assert ok.json()["all_mandatory_completed"] is True

        # Update appointment
        visits = client.get("/api/v1/visits", headers=host_h).json()
        upd = client.patch(
            f"/api/v1/visits/{visits[0]['id']}",
            json={"scheduled_window": "Today, 15:00 – 17:00"},
            headers=host_h,
        )
        assert upd.status_code == 200
        assert upd.json()["scheduled_window"] == "Today, 15:00 – 17:00"
