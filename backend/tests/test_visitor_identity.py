# Regression tests for visitor identity.
"""Real API/SQLAlchemy isolation regression; run only against a disposable test DB."""
from datetime import datetime, timedelta, timezone
import json
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import Base, SessionLocal, engine
from app.models.entities import Event, VisitRequest, EventRegistration, RegistrationOwner, ChecklistSubmission
from app.services.seed import reset_demo_data

@pytest.fixture()
def client():
    # Refuse the application's default database: this fixture resets only test records.
    from app.core.config import settings
    if "test" not in settings.DATABASE_URL.lower():
        pytest.fail("Set DATABASE_URL to a disposable database with 'test' in its name.")
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        reset_demo_data(db)
        ev = db.get(Event, "EVT-2026-01")
        ev.reg_close_at = datetime.now(timezone.utc) + timedelta(days=1)
        ev.end_time = datetime.now(timezone.utc) + timedelta(days=2)
        ev.approval_mode = "auto"
        db.commit()
    with TestClient(app) as client:
        yield client

def headers(session):
    return {"Authorization": "Bearer " + session["access_token"]}

def test_three_visitors_independent_records_and_relogin(client):
    people = []
    for name in ["Sunil", "Ananya Rao", "Rahul"]:
        response = client.post("/api/v1/visitors/register", json={"visitor_name": name, "organization": "Identity Test", "purpose": "Isolation verification"})
        assert response.status_code == 201, response.text
        person = response.json()
        assert person["visit"]["visitor_user_id"] == person["user"]["id"]
        assert person["visit"]["pass_token"] is None
        assert not person["visit"]["checklist_completed"]
        assert client.get("/api/v1/registrations", headers=headers(person)).json() == []
        reg = client.post("/api/v1/events/EVT-2026-01/register", headers=headers(person), json={"visitor_name": name, "organization": "Identity Test"})
        assert reg.status_code == 201, reg.text
        person["registration"] = reg.json()
        people.append(person)
    assert len({p["user"]["id"] for p in people}) == 3
    for i in [0, 2, 0, 1, 2]:
        person = people[i]
        h = headers(person)
        vid = person["visit"]["id"]
        aid = person["registration"]["attendee_id"]
        assert [v["id"] for v in client.get("/api/v1/visits", headers=h).json()] == [vid]
        detail = client.get(f"/api/v1/visits/{vid}", headers=h)
        assert detail.json()["visitor_name"] == person["user"]["name"]
        journey = client.get(f"/api/v1/attendees/{aid}/journey", headers=h)
        assert journey.status_code == 200
        assert journey.json()["attendee"]["full_name"] == person["user"]["name"]
        assert [r["id"] for r in client.get("/api/v1/registrations", headers=h).json()] == [person["registration"]["id"]]
        relogin = client.post("/api/v1/auth/login", json={"role": "visitor", "resume_code": person["resume_code"]})
        assert relogin.status_code == 200
        assert relogin.json()["user"]["id"] == person["user"]["id"]
        assert client.get(f"/api/v1/visits/{vid}", headers=headers(relogin.json())).status_code == 200
        for other in people:
            if other is person: continue
            ov = other["visit"]["id"]
            oa = other["registration"]["attendee_id"]
            assert client.get(f"/api/v1/visits/{ov}", headers=h).status_code == 403
            assert client.get(f"/api/v1/attendees/{oa}/journey", headers=h).status_code == 403
            assert client.post(f"/api/v1/visits/{ov}/checklist", headers=h, json={"items_acknowledged": ["PPE"]}).status_code == 403
            assert client.post(f"/api/v1/registrations/{other['registration']['id']}/cancel", headers=h).status_code == 403
            assert client.post("/api/v1/checklists/templates/CHK-01/submit", headers=h, json={"target_type": "visit", "target_id": ov, "completed_item_ids": ["PPE"]}).status_code == 403
    # Ensure rejected writes did not commit (the original bug committed before returning 403).
    with SessionLocal() as db:
        assert all(not db.get(VisitRequest, p["visit"]["id"]).checklist_completed for p in people)
        assert all(db.get(EventRegistration, p["registration"]["id"]).status == "Approved" for p in people)
    for index in [0, 2]:
        person = people[index]
        assert client.post(f"/api/v1/visits/{person['visit']['id']}/checklist", headers=headers(person), json={"items_acknowledged": ["PPE", "ESD"]}).status_code == 200
    with SessionLocal() as db:
        assert db.get(VisitRequest, people[0]["visit"]["id"]).checklist_completed
        assert db.get(VisitRequest, people[2]["visit"]["id"]).checklist_completed
        assert not db.get(VisitRequest, people[1]["visit"]["id"]).checklist_completed
        assert db.get(VisitRequest, "VST-2026-084").visitor_name == "Ananya Rao"
    # Issue a passport and scan a real checkpoint only for Sunil.
    staff = client.post("/api/v1/auth/login", json={"role": "host"}).json()
    approved = client.post(f"/api/v1/visits/{people[0]['visit']['id']}/approve", headers=headers(staff), json={})
    assert approved.status_code == 200
    assert approved.json()["pass_token"]
    security = client.post("/api/v1/auth/login", json={"role": "security"}).json()
    events = client.get("/api/v1/events", headers=headers(security)).json()
    event = next(e for e in events if e["id"] == "EVT-2026-01")
    checkpoint = sorted(event["checkpoints"], key=lambda c: c["order_index"])[0]
    scan = client.post("/api/v1/attendance/scan", headers=headers(security), json={"pass_token": people[0]["registration"]["pass_token"], "event_id": event["id"], "checkpoint_id": checkpoint["id"], "method": "qr"})
    assert scan.status_code == 200, scan.text
    for i, person in enumerate(people):
        journey = client.get(f"/api/v1/attendees/{person['registration']['attendee_id']}/journey", headers=headers(person)).json()
        assert len(journey["records"]) == (1 if i == 0 else 0)
    print("IDENTITY_RESULTS=" + json.dumps([{ "name": p["user"]["name"], "user_id": p["user"]["id"], "visit_id": p["visit"]["id"], "registration_id": p["registration"]["id"], "attendee_id": p["registration"]["attendee_id"] } for p in people]))

def test_role_login_never_returns_seed_visitor(client):
    a = client.post("/api/v1/auth/login", json={"role": "visitor"}).json()
    b = client.post("/api/v1/auth/login", json={"role": "visitor"}).json()
    assert a["user"]["id"] != b["user"]["id"]
    assert a["user"]["id"] != "usr-vis-01"
    assert client.get("/api/v1/visits", headers=headers(a)).json() == []
    assert client.post("/api/v1/auth/login", json={"role": "visitor", "resume_code": "invalid"}).status_code == 401
