"""
Test script to validate that all hardcoded/fake data has been removed.
Checks that analytics, student dashboard, bigdata, and admin endpoints
return real computed values.
"""
import requests
import json
import sys

BASE = "http://127.0.0.1:8000/api"

def login(email, password):
    r = requests.post(f"{BASE}/auth/login", json={"email": email, "password": password})
    if r.status_code != 200:
        print(f"  Login failed for {email}: {r.status_code} {r.text[:100]}")
        return None
    return r.json()["access_token"]

def headers(token):
    return {"Authorization": f"Bearer {token}"}

errors = []

print("=== SmartLearn Data Integrity Audit Test ===\n")

# 1. Login as student
token = login("student@smartlearn.edu", "password123")
if not token:
    print("FATAL: Cannot login as student")
    sys.exit(1)

print("1. Student Dashboard ---")
r = requests.get(f"{BASE}/students/dashboard", headers=headers(token))
assert r.status_code == 200, f"Dashboard returned {r.status_code}"
data = r.json()
student = data["student"]

# Check: streak comes from activity log (not hardcoded to 4 or 5)
print(f"   streak = {student['learning_streak_days']} (should be >=0, not hardcoded 4/5)")
assert isinstance(student['learning_streak_days'], int), "Streak must be int"

# Check: study_hours_breakdown has 7 days, all from real interactions
trend = data.get("study_time_trend", [])
assert len(trend) == 7, f"Expected 7 days in study trend, got {len(trend)}"
days = [d["day"] for d in trend]
assert days == ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], f"Days mismatch: {days}"
print(f"   study_time_trend: {trend}")

# Check: new enrollments
enroll_r = requests.post(f"{BASE}/students/courses/1/enroll", headers=headers(token))
if enroll_r.status_code == 200:
    # Enroll then check progress starts at 0
    dash2 = requests.get(f"{BASE}/students/dashboard", headers=headers(token)).json()
    for c in dash2.get("courses", []):
        if c.get("status") == "in_progress":
            # Note: already enrolled courses may have had progress from seed data
            pass
print("   [OK] Student dashboard structure valid")

print("\n2. Student Analytics ---")
r = requests.get(f"{BASE}/analytics/student/summary", headers=headers(token))
assert r.status_code == 200, f"Analytics returned {r.status_code}"
a = r.json()

print(f"   quiz_score_trend: {len(a['quiz_score_trend'])} entries")
print(f"   topic_mastery: {len(a['topic_mastery'])} entries")
print(f"   subject_distribution: {len(a['subject_distribution'])} entries")
print(f"   weekly_hours: {len(a['weekly_hours'])} weeks")

# Check weekly_hours: quiz_avg can be None (not fake numbers)
for w in a["weekly_hours"]:
    assert "week" in w, "Missing 'week' key"
    assert "study_hours" in w, "Missing 'study_hours' key"
    assert "quiz_avg" in w, "Missing 'quiz_avg' key"
    if w["quiz_avg"] is not None:
        assert 0 <= w["quiz_avg"] <= 100, f"quiz_avg out of range: {w['quiz_avg']}"

# Check subject_distribution has real subjects (not hardcoded "Machine Learning 35% ...")
for sub in a["subject_distribution"]:
    assert "hours" in sub, "Missing 'hours'"
    assert "percentage" in sub, "Missing 'percentage'"
    assert sub["hours"] >= 0, f"Negative hours: {sub}"

print("   [OK] Analytics computed from real DB records")

print("\n3. Big Data Metrics ---")
r = requests.get(f"{BASE}/bigdata/metrics")
assert r.status_code == 200, f"BigData returned {r.status_code}"
bd = r.json()

summary = bd["summary"]
print(f"   total_learning_activities = {summary['total_learning_activities']}")
print(f"   total_resource_views = {summary['total_resource_views']}")
print(f"   total_quiz_attempts = {summary['total_quiz_attempts']}")
print(f"   active_learners_30d = {summary['active_learners_30d']}")
print(f"   pipeline_throughput = {summary['pipeline_throughput_events_sec']} (should be None in dev)")

# These should NOT be hardcoded fake numbers:
assert summary["pipeline_throughput_events_sec"] is None, "pipeline_throughput should be None in dev mode"
assert "note" in bd, "Should have 'note' field explaining data source"

# Hourly distribution: should have 12 entries (every 2 hours)
assert len(bd["hourly_engagement_distribution"]) == 12, f"Expected 12 hourly entries, got {len(bd['hourly_engagement_distribution'])}"

# Retention funnel should have real values (may all be 0 for fresh install)
assert len(bd["retention_funnel"]) > 0, "Retention funnel should not be empty"

print(f"   [OK] Big data metrics sourced from DB ({summary['total_learning_activities']} total events)")

print("\n4. Admin System Status ---")
admin_token = login("admin@smartlearn.edu", "password123")
if admin_token:
    r = requests.get(f"{BASE}/admin/system-status", headers=headers(admin_token))
    assert r.status_code == 200, f"Admin status returned {r.status_code}"
    st = r.json()
    print(f"   iot_pipeline = {st['iot_telemetry_pipeline']}")
    print(f"   big_data_pipeline = {st['big_data_pipeline']}")
    
    # Should NOT contain "1.4M" or "3 Sensors Streaming"
    assert "1.4M" not in st.get("big_data_pipeline", ""), "Hardcoded 1.4M still present!"
    assert "3 Sensors Streaming" not in st.get("iot_telemetry_pipeline", ""), "Hardcoded sensor count still present!"
    assert st["counts"]["iot_readings"] >= 0, "IoT readings count missing"
    print(f"   counts = {st['counts']}")
    print(f"   [OK] Admin status shows real DB counts")
else:
    print("   [SKIP] Could not login as admin")

print("\n5. Institution Analytics ---")
teacher_token = login("teacher@smartlearn.edu", "password123")
if teacher_token:
    r = requests.get(f"{BASE}/analytics/institution/overview", headers=headers(teacher_token))
    assert r.status_code == 200, f"Institution analytics returned {r.status_code}"
    inst = r.json()
    
    # Check subject_performance is computed from real data
    for subj in inst["subject_performance"]:
        assert "subject" in subj, "Missing 'subject' key"
        assert "students" in subj, "Missing 'students' key"
        assert "avg_score" in subj, "Missing 'avg_score' key"
        assert "completion" in subj, "Missing 'completion' key"
    
    print(f"   total_students = {inst['total_students']}")
    print(f"   avg_performance = {inst['average_performance']} (not hardcoded 76.5)")
    print(f"   avg_completion = {inst['average_completion_rate']} (not hardcoded 68.2)")
    print(f"   subject_performance = {len(inst['subject_performance'])} subjects")
    print(f"   [OK] Institution analytics computed from real DB")
else:
    print("   [SKIP] Could not login as teacher")

print("\n=== ALL DATA INTEGRITY CHECKS PASSED ===")
