# Regression tests for workflows.
from fastapi.testclient import TestClient
import pytest
from app.core.database import Base, SessionLocal, engine
from app.main import app
from app.services.seed import reset_demo_data


@pytest.fixture()
def client():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        reset_demo_data(db)
    finally:
        db.close()
    with TestClient(app) as c:
        yield c


def _auth_headers(client: TestClient, role: str) -> dict[str, str]:
    res = client.post("/api/v1/auth/login", json={"role": role})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_end_to_end_visit_qr_checklist_and_asset_damage(client: TestClient) -> None:
    vis_h = _auth_headers(client, "visitor")
    host_h = _auth_headers(client, "host")
    sec_h = _auth_headers(client, "security")
    lab_h = _auth_headers(client, "lab")
    adm_h = _auth_headers(client, "admin")

    # 1. Visitor registers
    create_res = client.post(
        "/api/v1/visits",
        headers=vis_h,
        json={
            "visitor_name": "Kiran Shetty",
            "organization": "Deccan Robotics",
            "purpose": "LiDAR bench evaluation",
            "zone": "Block B · Embedded Lab 102",
            "language": "kn",
        },
    )
    assert create_res.status_code == 201
    visit_id = create_res.json()["id"]
    assert create_res.json()["status"] == "Pending"

    # 2. Visitor cannot self-approve (403)
    self_approve = client.post(f"/api/v1/visits/{visit_id}/approve", headers=vis_h, json={})
    assert self_approve.status_code == 403

    # 3. Host approves -> opaque pass issued
    approve_res = client.post(f"/api/v1/visits/{visit_id}/approve", headers=host_h, json={"valid_hours": 6})
    assert approve_res.status_code == 200
    token = approve_res.json()["pass_token"]
    assert token.startswith("GS-OPQ-")

    # 4. Security verifies & checks in
    verify_res = client.post(
        "/api/v1/passes/verify",
        headers=sec_h,
        json={"token": token, "method": "qr", "zone": "North Gate", "simulated": False},
    )
    assert verify_res.status_code == 200
    assert verify_res.json()["verdict"] == "VALID"

    checkin_res = client.post(f"/api/v1/passes/{token}/check-in", headers=sec_h)
    assert checkin_res.status_code == 200
    assert checkin_res.json()["status"] == "Checked In"

    # 5. Asset checkout blocked until checklist completed
    blocked_checkout = client.post(
        "/api/v1/assets/AST-318/checkout",
        headers=lab_h,
        json={"visit_id": visit_id, "condition": "Good", "notes": "Pre-issue check"},
    )
    assert blocked_checkout.status_code == 400

    # 6. Visitor acknowledges checklist -> asset checkout succeeds
    chk_res = client.post(
        f"/api/v1/visits/{visit_id}/checklist",
        headers=vis_h,
        json={"items_acknowledged": ["PPE", "ESD"]},
    )
    assert chk_res.status_code == 200
    assert chk_res.json()["checklist_completed"] is True

    ok_checkout = client.post(
        "/api/v1/assets/AST-318/checkout",
        headers=lab_h,
        json={"visit_id": visit_id, "condition": "Good", "notes": "Clean before issue"},
    )
    assert ok_checkout.status_code == 200
    assert ok_checkout.json()["availability"] == "Checked Out"

    # 7. Return as Damaged -> Maintenance + Alert created
    ret_res = client.post(
        "/api/v1/assets/AST-318/return",
        headers=lab_h,
        json={"condition": "Damaged", "notes": "Channel 2 probe connector bent on return"},
    )
    assert ret_res.status_code == 200
    assert ret_res.json()["availability"] == "Maintenance"
    assert ret_res.json()["condition"] == "Damaged"

    maint = client.get("/api/v1/maintenance", headers=lab_h).json()
    assert any(t["asset_id"] == "AST-318" for t in maint)

    # 8. Security cannot access admin user list (403)
    assert client.get("/api/v1/users", headers=sec_h).status_code == 403
    assert client.get("/api/v1/users", headers=adm_h).status_code == 200


def test_expired_and_revoked_pass_creates_alerts(client: TestClient) -> None:
    sec_h = _auth_headers(client, "security")
    expired = client.post(
        "/api/v1/passes/verify",
        headers=sec_h,
        json={"token": "GS-OPQ-63011", "method": "nfc", "zone": "North Gate", "simulated": True},
    )
    assert expired.status_code == 200
    assert expired.json()["verdict"] == "EXPIRED"

    revoked = client.post(
        "/api/v1/passes/verify",
        headers=sec_h,
        json={"token": "GS-OPQ-REV99", "method": "qr", "zone": "North Gate", "simulated": True},
    )
    assert revoked.status_code == 200
    assert revoked.json()["verdict"] == "REVOKED"


def test_admin_analytics_and_campus_twin(client: TestClient) -> None:
    adm_h = _auth_headers(client, "admin")
    vis_h = _auth_headers(client, "visitor")

    # Visitor cannot access admin analytics
    assert client.get("/api/v1/analytics/overview", headers=vis_h).status_code == 403

    ov = client.get("/api/v1/analytics/overview?range=7d", headers=adm_h)
    assert ov.status_code == 200
    assert len(ov.json()["visitor_trends"]) > 0

    assets = client.get("/api/v1/analytics/assets?range=7d", headers=adm_h)
    assert assets.status_code == 200
    assert len(assets.json()["availability_by_category"]) > 0

    labs = client.get("/api/v1/analytics/labs?range=7d", headers=adm_h)
    assert labs.status_code == 200
    assert len(labs.json()["occupancy_over_time"]) > 0

    campus = client.get("/api/v1/analytics/campus", headers=adm_h)
    assert campus.status_code == 200
    assert len(campus.json()["zones"]) == 4
