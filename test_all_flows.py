import requests
import sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://127.0.0.1:8000/api"

def run_tests():
    print("=" * 60)
    print("SMARTLEARN FULL END-TO-END VERIFICATION SUITE")
    print("=" * 60)

    # 1. Health check
    print("\n[1] Testing Health Endpoint...")
    r = requests.get(f"{BASE_URL}/health")
    assert r.status_code == 200, f"Health check failed: {r.text}"
    print(" -> Health check PASSED:", r.json()["platform"])

    # 2. Student Login
    print("\n[2] Testing Student Login (Alex Rivera)...")
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "student@smartlearn.edu", "password": "password123"})
    assert r.status_code == 200, f"Student login failed: {r.text}"
    student_data = r.json()
    student_token = student_data["access_token"]
    student_headers = {"Authorization": f"Bearer {student_token}"}
    print(" -> Student Login PASSED. Role:", student_data["role"])

    # 3. Student Dashboard Data
    print("\n[3] Testing Student Dashboard & Real Data...")
    r = requests.get(f"{BASE_URL}/students/dashboard", headers=student_headers)
    assert r.status_code == 200, f"Dashboard failed: {r.text}"
    dash = r.json()
    student_info = dash.get("student", {})
    print(f" -> Dashboard Stats: Progress={student_info.get('overall_progress')}%, Study Time={student_info.get('total_study_minutes')}m, Streak={student_info.get('learning_streak_days')}d")
    print(f" -> Weak Topics: {student_info.get('weak_topics')}, Mastered Topics: {student_info.get('strong_topics')}")

    # 4. Resource Library & Filter
    print("\n[4] Testing Resource Library & Search...")
    r = requests.get(f"{BASE_URL}/resources?query=Python", headers=student_headers)
    assert r.status_code == 200, f"Resource search failed: {r.text}"
    resources = r.json()
    print(f" -> Found {len(resources)} resources matching 'Python'")
    assert len(resources) > 0, "No resources returned for query 'Python'"

    # 5. ML Recommendations
    print("\n[5] Testing ML Recommendations...")
    r = requests.get(f"{BASE_URL}/recommendations", headers=student_headers)
    assert r.status_code == 200, f"Recommendations failed: {r.text}"
    recs = r.json()
    print(f" -> Returned {len(recs)} personalized recommendations")

    # 6. Course & Module Progression
    print("\n[6] Testing Courses & Module Progression...")
    r = requests.get(f"{BASE_URL}/students/courses", headers=student_headers)
    assert r.status_code == 200, f"Courses failed: {r.text}"
    courses = r.json()
    assert len(courses) > 0, "No courses found"
    course_id = courses[0]["id"]
    r_modules = requests.get(f"{BASE_URL}/students/courses/{course_id}/modules", headers=student_headers)
    assert r_modules.status_code == 200, f"Modules failed: {r_modules.text}"
    modules = r_modules.json()
    print(f" -> Course '{courses[0]['title']}' has {len(modules)} modules")

    # 7. AI Assistant
    print("\n[7] Testing SmartLearn AI Assistant...")
    # Test both /query (frontend standard) and /chat (alias)
    r = requests.post(f"{BASE_URL}/ai-assistant/query", headers=student_headers, json={"message": "What is overfitting in machine learning?"})
    assert r.status_code == 200, f"AI Assistant /query failed: {r.text}"
    ai_resp = r.json()
    ai_text = ai_resp.get("response") or ai_resp.get("reply", "")
    assert len(ai_text) > 0, "AI response was empty"
    print(" -> AI Assistant /query PASSED. Response (sample):", ai_text[:100].replace("\n", " "), "...")

    r_chat = requests.post(f"{BASE_URL}/ai-assistant/chat", headers=student_headers, json={"message": "Explain Python loops"})
    assert r_chat.status_code == 200, f"AI Assistant /chat alias failed: {r_chat.text}"
    print(" -> AI Assistant /chat alias PASSED.")

    # 8. Teacher Login & Capabilities
    print("\n[8] Testing Teacher Login (Dr. Elena Rostova)...")
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "teacher@smartlearn.edu", "password": "password123"})
    assert r.status_code == 200, f"Teacher login failed: {r.text}"
    teacher_token = r.json()["access_token"]
    teacher_headers = {"Authorization": f"Bearer {teacher_token}"}
    print(" -> Teacher Login PASSED")

    # Teacher: My Students
    print("\n[9] Testing Teacher: My Students endpoint...")
    r = requests.get(f"{BASE_URL}/teacher/my-students", headers=teacher_headers)
    assert r.status_code == 200, f"Teacher my-students failed: {r.text}"
    students_list = r.json()
    print(f" -> Teacher has {len(students_list)} students enrolled in their courses")

    # Teacher: Quiz Results
    print("\n[10] Testing Teacher: Quiz Results endpoint...")
    r = requests.get(f"{BASE_URL}/teacher/quiz-results", headers=teacher_headers)
    assert r.status_code == 200, f"Teacher quiz-results failed: {r.text}"
    quiz_results = r.json()
    print(f" -> Teacher quiz results count: {len(quiz_results)}")

    # Teacher: Create Manual Quiz
    print("\n[11] Testing Teacher: Create Quiz...")
    quiz_payload = {
        "title": "Automated Test Quiz on Recursion",
        "subject": "Computer Science",
        "topic": "Algorithms",
        "difficulty": "Intermediate",
        "description": "Assessment covering recursive functions and base cases.",
        "time_limit_minutes": 10,
        "passing_score": 70.0,
        "questions": [
            {
                "question_text": "What is the base case in a recursive function?",
                "topic": "Algorithms",
                "options": [
                    "A loop that terminates recursion",
                    "The condition that stops recursive calls",
                    "An infinite stack frame",
                    "None of the above"
                ],
                "correct_answer": 1,
                "explanation": "The base case is the condition that stops recursive calls."
            }
        ]
    }
    r = requests.post(f"{BASE_URL}/teacher/quizzes", headers=teacher_headers, json=quiz_payload)
    assert r.status_code == 200, f"Teacher quiz creation failed: {r.text}"
    created_quiz = r.json()
    created_quiz_id = created_quiz.get("id") or created_quiz.get("quiz_id")
    print(f" -> Created quiz ID: {created_quiz_id}, Status: {created_quiz.get('status')}")

    # Teacher: AI Quiz Generation
    print("\n[12] Testing Teacher: AI Quiz Generation...")
    r = requests.post(f"{BASE_URL}/teacher/quizzes/generate-ai", headers=teacher_headers, json={
        "topic": "Sorting Algorithms",
        "difficulty": "Beginner",
        "num_questions": 3
    })
    assert r.status_code == 200, f"AI quiz generation failed: {r.text}"
    ai_quiz = r.json()
    print(f" -> AI Generated Quiz '{ai_quiz.get('title')}' with {len(ai_quiz.get('questions', []))} questions")

    # 13. Role Security: Teacher cannot approve quiz
    print("\n[13] Testing Security: Teacher cannot approve quiz (must return 403)...")
    r = requests.post(f"{BASE_URL}/admin/quizzes/{created_quiz_id}/approve", headers=teacher_headers)
    assert r.status_code == 403, f"Security violation: Teacher was able to access admin endpoint (got {r.status_code})"
    print(" -> PASSED: Teacher received 403 Forbidden on quiz approval")

    # 14. Admin Login
    print("\n[14] Testing Admin Login (Sarah Chen)...")
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "admin@smartlearn.edu", "password": "password123"})
    assert r.status_code == 200, f"Admin login failed: {r.text}"
    admin_token = r.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print(" -> Admin Login PASSED")

    # Admin: Platform Overview
    print("\n[15] Testing Admin: Overview & Stats...")
    r = requests.get(f"{BASE_URL}/admin/overview", headers=admin_headers)
    assert r.status_code == 200, f"Admin overview failed: {r.text}"
    overview = r.json()
    print(f" -> Admin Stats: Total Users={overview.get('total_users')}, Courses={overview.get('total_courses')}, Pending Quizzes={overview.get('pending_quizzes')}")

    # Admin: Approve Quiz
    print("\n[16] Testing Admin: Approve Pending Quiz...")
    r = requests.post(f"{BASE_URL}/admin/quizzes/{created_quiz_id}/approve", headers=admin_headers)
    assert r.status_code == 200, f"Admin quiz approve failed: {r.text}"
    print(f" -> Quiz {created_quiz_id} approved successfully!")

    # Admin: Post Announcement
    print("\n[17] Testing Admin: Post Announcement...")
    test_title = "Important: System Maintenance & Exam Schedule"
    test_content = "The platform will undergo brief scheduled maintenance this Sunday."
    r = requests.post(f"{BASE_URL}/admin/announcements", headers=admin_headers, json={
        "title": test_title,
        "content": test_content,
        "is_priority": True
    })
    assert r.status_code in [200, 201], f"Post announcement failed: {r.text}"
    posted_announcement = r.json()
    print(f" -> Announcement created: ID={posted_announcement.get('id')}, Title='{posted_announcement.get('title')}'")

    # 18. Student sees newly posted announcement
    print("\n[18] Testing Student: Verifying Admin Announcement on Student Endpoint...")
    r = requests.get(f"{BASE_URL}/students/announcements", headers=student_headers)
    assert r.status_code == 200, f"Student announcements failed: {r.text}"
    announcements = r.json()
    found = any(a.get("title") == test_title for a in announcements)
    assert found, f"Newly posted announcement was not found in student's announcements list: {announcements}"
    print(f" -> PASSED: Student successfully received Admin announcement '{test_title}'")

    # 19. Role Security: Student cannot access Admin or Teacher endpoints
    print("\n[19] Testing Security: Student cannot access Admin or Teacher endpoints...")
    r1 = requests.get(f"{BASE_URL}/admin/overview", headers=student_headers)
    assert r1.status_code == 403, f"Security violation: Student accessed admin overview (got {r1.status_code})"
    r2 = requests.get(f"{BASE_URL}/teacher/my-students", headers=student_headers)
    assert r2.status_code == 403, f"Security violation: Student accessed teacher endpoint (got {r2.status_code})"
    print(" -> PASSED: Student received 403 Forbidden on both Admin and Teacher endpoints")

    print("\n" + "=" * 60)
    print("ALL 19 END-TO-END SYSTEM CHECKS COMPLETED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    try:
        run_tests()
    except Exception as e:
        print("\n[ERROR]", e)
        sys.exit(1)
