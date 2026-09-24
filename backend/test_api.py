import sys
if sys.platform.startswith("win"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert "SmartLearn" in data["platform"]
    print("✓ Health check passed")

def test_auth_login():
    # Student login
    res = client.post("/api/auth/login", json={
        "email": "student@smartlearn.edu",
        "password": "password123"
    })
    assert res.status_code == 200, res.text
    token_data = res.json()
    assert "access_token" in token_data
    assert token_data["role"] == "student"
    print("✓ Student auth passed")
    return token_data["access_token"]

def test_recommendations(token):
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/api/recommendations", headers=headers)
    assert res.status_code == 200, res.text
    recs = res.json()
    assert len(recs) > 0
    print(f"✓ Recommendations retrieved ({len(recs)} items)")
    print(f"  Top recommended: '{recs[0]['resource']['title']}'")
    print(f"  Explanation: '{recs[0]['explanation']}'")
    # Verify weak topic 'Python Arrays' is prioritized in recommendations
    assert any("Python Arrays" in r["explanation"] or "Python Arrays" in r["resource"]["topic"] for r in recs)
    print("✓ Weak topic 'Python Arrays' verified in recommendation explanations!")

def test_resources():
    res = client.get("/api/resources?subject=Machine Learning")
    assert res.status_code == 200
    data = res.json()
    assert len(data) > 0
    print(f"✓ Resource filtering passed ({len(data)} Machine Learning resources)")

def test_iot_telemetry():
    res = client.get("/api/iot/latest")
    assert res.status_code == 200
    classrooms = res.json()
    assert len(classrooms) >= 3
    print(f"✓ IoT telemetry passed ({len(classrooms)} classrooms online)")

def test_ai_assistant(token):
    headers = {"Authorization": f"Bearer {token}"}
    res = client.post("/api/ai-assistant/query", headers=headers, json={
        "message": "Explain Python loops in simple words"
    })
    assert res.status_code == 200
    ai_data = res.json()
    assert "Python Loops Explained" in ai_data["response"]
    print("✓ SmartLearn AI assistant passed")

if __name__ == "__main__":
    test_health()
    tok = test_auth_login()
    test_recommendations(tok)
    test_resources()
    test_iot_telemetry()
    test_ai_assistant(tok)
    print("\n🎉 ALL BACKEND TESTS PASSED SUCCESSFULLY!")
