# SmartLearn – Smart Educational Resource Recommendation and Learning Management Platform

An AI-powered personalized EdTech SaaS platform designed to ensure high-quality, equitable, and data-driven education aligned with **United Nations Sustainable Development Goal 4 (SDG 4)**.

---

## 🌟 Key Features

1. **Role-Based Portals & Authentication**:
   - Dedicated interfaces for **Students**, **Teachers**, and **Administrators**.
   - Secure Bcrypt password hashing and JWT token authorization.
   - Built-in **1-Click Evaluator Personas** to switch between student, teacher, and admin seamlessly.

2. **Scikit-Learn ML Recommendation System**:
   - Content-Based Filtering using **TF-IDF Vector Space** and **Cosine Similarity**.
   - Integrates student declared interests, enrolled courses, difficulty preferences, and **weak topics identified from quiz mistakes**.
   - Transparent, explainable recommendation tags (e.g., *"Recommended because you need improvement in Python Arrays."*).

3. **Closed-Loop Quiz & Assessment Engine**:
   - Timed interactive assessments with instant evaluation.
   - Detailed question-by-question review with pedagogical explanations.
   - Dynamic **Weak Topic Detection**: mistakes on specific concepts (e.g. *Python Arrays*, *Backpropagation*) update the student's profile and immediately re-weight the ML recommendation engine.

4. **SmartLearn AI Learning Assistant**:
   - 24/7 conversational tutor capable of plain-English topic explanations, Python code examples, dynamic practice quizzes, and 7-day personalized study schedules.
   - Automatically attaches matching platform videos and documents directly into the chat.

5. **Learning Analytics & Big Data Module**:
   - Deep student analytics: study hours distribution, quiz score progression, and cognitive topic mastery breakdown.
   - Institutional Big Data simulator analyzing **1.4M+ learning telemetry events**, hourly learning heatmaps, and retention funnels.
   - Architecture blueprint for **Apache Spark / PySpark** batch and streaming pipelines.

6. **Classroom IoT Environmental Monitoring**:
   - Real-time environmental sensing across lecture halls and labs: **Temperature**, **Relative Humidity**, **Light Lux**, **Noise Decibels**, **Classroom Occupancy**, and **CO2 Air Quality**.
   - Automated Cognitive Comfort Index calculation with Normal/Warning/Critical status flags.
   - Open REST API (`POST /api/iot/telemetry`) with pinout specs for **ESP32**, **Arduino**, and **DHT22/BH1750/MAX4466** microcontrollers.

7. **UN SDG 4 (Quality Education) Pillar**:
   - Dedicated showcase demonstrating how SmartLearn empowers Personalized Learning, Equal Access to Technical Education, Data-Driven Pedagogical Equity, and Lifelong Continuous Learning.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python 3.10+** (Tested on Python 3.14)
- **Node.js 18+** and **npm**

---

### Step 1: Install Dependencies

#### Backend Dependencies
```bash
cd backend
python -m pip install fastapi uvicorn sqlalchemy pydantic pyjwt bcrypt scikit-learn numpy python-multipart httpx
```

#### Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

### Step 2: Seed the Database
Populate the platform with 26+ educational resources, courses, quizzes, student attempts, and IoT telemetry data:
```bash
cd ../backend
python seed_data.py
```

---

### Step 3: Run the Application

#### Option A: Unified Full-Stack Server (Recommended)
Build the frontend and let FastAPI serve both the REST API and the React Single Page Application on port **8000**:
```bash
# 1. Build frontend distribution
cd frontend
npm run build

# 2. Start FastAPI backend (serves app at http://localhost:8000)
cd ../backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
Open your browser and navigate to: **`http://localhost:8000`**

#### Option B: Independent Development Mode (Hot Reloading)
- **Backend**:
  ```bash
  cd backend
  python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
  ```
  *(Interactive API Swagger Docs: `http://localhost:8000/docs`)*

- **Frontend**:
  ```bash
  cd frontend
  npm run dev
  ```
  *(Vite Dev Server: `http://localhost:5173`)*

---

## 🔑 Pre-Seeded Evaluator Accounts

| Role | Email | Password | Persona & Key Focus |
|---|---|---|---|
| **Student** | `student@smartlearn.edu` | `password123` | **Alex Rivera**: Has weak topic *"Python Arrays"* flagged; sees immediate ML remediation recommendations, quiz progression, and study streak. |
| **Teacher** | `teacher@smartlearn.edu` | `password123` | **Dr. Elena Vance**: Resource publisher, student gradebook, class-wide weak topics, and classroom IoT telemetry monitoring. |
| **Admin** | `admin@smartlearn.edu` | `password123` | **Sarah Connor**: System health surveillance, role governance, user management, and security audit logs. |

*(Note: You can also click the quick-login buttons on the Sign In page to instantly log in as any role without typing!)*

---

## 🧪 Automated Verification & Testing

To execute the automated API and ML recommendation test suite:
```bash
cd backend
python test_api.py
```
**Test Coverage Includes:**
- System Healthcheck
- Student, Teacher, Admin Authentication
- Scikit-Learn TF-IDF Recommender & Weak Topic Explanations
- Resource Filtering by Subject, Topic, Difficulty, and Format
- Classroom IoT Telemetry Ingestion
- SmartLearn AI Assistant Intent Resolution

---

## 📂 Project Architecture

```
Education/
├── backend/
│   ├── config.py              # Application settings & JWT secret configuration
│   ├── database.py            # SQLAlchemy database engine and session maker
│   ├── models.py              # Database models (User, Course, Resource, Quiz, IoT, Profile)
│   ├── schemas.py             # Pydantic validation schemas
│   ├── auth_utils.py          # Bcrypt password hashing & JWT bearer token auth
│   ├── seed_data.py           # Realistic database seeding script
│   ├── test_api.py            # Automated test suite
│   ├── main.py                # FastAPI main application with SPA mounting
│   ├── ml/
│   │   └── recommender.py     # Scikit-Learn TF-IDF + Cosine similarity recommender
│   └── routers/
│       ├── auth.py            # Register, login, user profile
│       ├── students.py        # Student dashboard, courses, activities
│       ├── resources.py       # Educational library search, filter, CRUD
│       ├── recommendations.py # ML recommendation endpoint with explainability
│       ├── quizzes.py         # Assessments, scoring, weak topic diagnosis loop
│       ├── analytics.py       # Student & institutional visual analytics
│       ├── bigdata.py         # Large-scale metrics (1.4M events, Spark blueprint)
│       ├── iot.py             # Classroom sensor telemetry & ESP32 API
│       ├── ai_assistant.py    # SmartLearn AI conversational tutor
│       ├── teacher.py         # Teacher management & cohort diagnostics
│       └── admin.py           # System status & user governance
└── frontend/
    ├── src/
    │   ├── api/client.js      # Centralized API fetch wrapper with token management
    │   ├── context/AuthContext.jsx # Auth state, role guards, and quick logins
    │   ├── components/
    │   │   ├── Navbar.jsx     # Header with brand, role switcher, and AI trigger
    │   │   ├── Sidebar.jsx    # Responsive collapsible navigation
    │   │   ├── MetricCard.jsx # Statistical KPI cards
    │   │   ├── ResourceCard.jsx # Resource library cards
    │   │   ├── ResourceModal.jsx # Interactive video / document viewer
    │   │   ├── RecommendationBanner.jsx # "Recommended for You" ML card
    │   │   └── ChartComponents.jsx # Chart.js / Recharts wrappers
    │   └── pages/
    │       ├── LandingPage.jsx      # SaaS landing page with SDG 4 mission
    │       ├── LoginPage.jsx        # Login with 1-click evaluator personas
    │       ├── SignupPage.jsx       # Registration with skill & interest selectors
    │       ├── StudentDashboard.jsx # Personalized dashboard & weak topic alerts
    │       ├── ResourceLibrary.jsx  # Multi-faceted searchable library
    │       ├── CoursesPage.jsx      # Catalog and syllabus progress
    │       ├── QuizHub.jsx          # Available tests and attempt history
    │       ├── QuizPlayer.jsx       # Timed interactive assessment taking
    │       ├── QuizResults.jsx      # Instant grading & weak topic diagnosis
    │       ├── AIAssistant.jsx      # SmartLearn AI tutor chat with prompt pills
    │       ├── AnalyticsPage.jsx    # Personal empirical study metrics
    │       ├── BigDataPage.jsx      # 1.4M events simulator & Spark architecture
    │       ├── IoTMonitoring.jsx    # Live classroom sensors & ESP32 spec
    │       ├── TeacherDashboard.jsx # Instructor gradebook & resource publisher
    │       ├── AdminDashboard.jsx   # Platform surveillance & user roles
    │       ├── SDG4Page.jsx         # UN SDG 4 (Quality Education) showcase
    │       └── ProfilePage.jsx      # Interest selector (tunes ML recommender!)
    ├── vite.config.js         # Vite configuration with Tailwind CSS v4 & proxy
    └── package.json
```

---

## 🌐 Production Deployment

- **Containerization**:
  A standard Dockerfile can run `python main.py` with Uvicorn in production.
- **Relational Databases**:
  To switch from SQLite to **PostgreSQL** or **MySQL**, set the `DATABASE_URL` environment variable:
  ```bash
  export DATABASE_URL="postgresql://user:password@localhost:5432/smartlearn"
  ```
- **Microcontrollers (ESP32 / Arduino)**:
  Flash the microcontroller with the WiFi code in the IoT Monitoring tab and point the payload to `POST /api/iot/telemetry`.

---

## 📜 License
Developed for Educational Innovation and UN Sustainable Development Goal 4 (Quality Education).
