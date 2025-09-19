import json
from app import create_app
from app.extensions import db


def setup_app():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
    return app


def test_register_and_login_and_create_report():
    app = setup_app()
    client = app.test_client()

    # Register
    r = client.post("/api/auth/register", json={"name": "Test User", "email": "u@test.com", "password": "Password123!"})
    assert r.status_code == 201

    # Login
    r = client.post("/api/auth/login", json={"email": "u@test.com", "password": "Password123!"})
    assert r.status_code == 200
    token = r.get_json()["access_token"]

    # Create report
    hdr = {"Authorization": f"Bearer {token}"}
    r = client.post("/api/reports", json={
        "guest_name": "John Tester",
        "incident_type": "fraud",
        "description": "Test incident"
    }, headers=hdr)
    assert r.status_code == 201

    # List reports
    r = client.get("/api/reports", headers=hdr)
    assert r.status_code == 200
    data = r.get_json()
    assert len(data["items"]) >= 1


