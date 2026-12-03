# SmartLearn – Smart Educational Resource Recommendation & Learning Management Platform

An AI-powered, full-stack educational platform with personalized ML-driven recommendations, adaptive quizzes, real-time analytics, and an AI assistant.

## ✨ Features

| Page | Description |
|------|-------------|
| **Student Dashboard** | Personalized stats: progress %, study time, streak, weekly chart, recent activities, weak/mastered topics |
| **Resource Library** | Searchable, filterable catalog with bookmark and open functionality |
| **My Learning & Courses** | Enroll in courses, advance module-by-module, track live progress % |
| **Quizzes & Practice** | Real questions, timed assessments, scoring, weak topic flagging (<65%) & mastery (>80%) |
| **SmartLearn AI Assistant** | Contextual chat – uses Google Gemini/OpenAI if key configured, otherwise rule-based educational engine |
| **Learning Analytics** | Quiz score trends, topic mastery radar, subject time distribution, weekly velocity table |
| **Profile & Learning Goals** | Edit name, bio, interests, skill level – changes immediately affect ML recommendations |

## 🧠 ML Recommendation Engine

Content-based filtering using **TF-IDF + Cosine Similarity** across resource text, subject, topic, difficulty, and tags. Triggered by:
- Student's declared **interests** and **skill level**
- **Weak topics** identified from quiz scores (<65% accuracy)
- **Strong topics** to avoid redundant content (>80% accuracy)
- Enrolled course categories for curriculum alignment

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + SQLAlchemy + SQLite (upgradeable to PostgreSQL) |
| ML Engine | scikit-learn TF-IDF + Cosine Similarity |
| Frontend | React + Vite + TailwindCSS |
| Auth | JWT (Bearer tokens, 7-day expiry) |
| AI Assistant | Google Gemini API / OpenAI API (optional) |
| Charts | Custom SVG chart components |

## 🚀 Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. One-Command Launch (Recommended)

From the project root:
```bash
# Start both backend (FastAPI :8000) and frontend (Vite :5173) together:
npm run dev
```

Or using PowerShell:
```powershell
.\run.ps1
```

### 2. Manual Setup

#### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

pip install fastapi uvicorn sqlalchemy pydantic[email] python-jose[cryptography] passlib[bcrypt] scikit-learn httpx python-dotenv
copy .env.example .env

# Reset & seed database with real data
python seed_data.py

# Start backend server
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The app is live at **http://localhost:5173** and FastAPI docs at **http://127.0.0.1:8000/docs**

## 👤 Demo Accounts (seeded by seed_data.py)

| Role | Email | Password |
|------|-------|----------|
| Student | student@smartlearn.edu | password123 |
| Teacher | teacher@smartlearn.edu | password123 |
| Admin | admin@smartlearn.edu | password123 |

## 🤖 AI Assistant Setup

The AI assistant works out-of-the-box with a built-in educational rule engine. For real LLM responses:

1. Get a free **Google Gemini** API key at [makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
2. Add to `backend/.env`:
   ```
   GEMINI_API_KEY=your_key_here
   ```
3. Restart the backend server

## 📁 Project Structure

```
miniproj/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── models.py            # SQLAlchemy database models
│   ├── schemas.py           # Pydantic validation schemas
│   ├── auth_utils.py        # JWT authentication utilities
│   ├── config.py            # Configuration & env vars
│   ├── database.py          # Database connection
│   ├── seed_data.py         # Sample data seeder
│   ├── .env.example         # Environment variables template
│   ├── ml/
│   │   └── recommender.py   # TF-IDF + Cosine Similarity engine
│   └── routers/
│       ├── auth.py          # Login, register, profile
│       ├── students.py      # Dashboard, courses, progress
│       ├── resources.py     # Resource library CRUD
│       ├── quizzes.py       # Quiz engine, submit, history
│       ├── recommendations.py  # ML recommendation engine
│       ├── analytics.py     # Personal & institution analytics
│       ├── ai_assistant.py  # AI chat (LLM + fallback)
│       ├── teacher.py       # Teacher management
│       └── admin.py         # Admin control
└── frontend/
    └── src/
        ├── api/client.js    # API service layer
        ├── context/AuthContext.jsx
        ├── components/      # Shared UI components
        └── pages/           # Route-level page components
```

## 🌐 API Reference

- **Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) (Swagger UI)
- **Health check**: `GET /api/health`
- **Auth**: `POST /api/auth/login`, `POST /api/auth/register`
- **Dashboard**: `GET /api/students/dashboard`
- **Courses**: `GET /api/students/courses`, `POST /api/students/courses/{id}/enroll`
- **Progress**: `PATCH /api/students/courses/{id}/progress`
- **Resources**: `GET /api/resources?search=&subject=&topic=&difficulty=`
- **Quizzes**: `GET /api/quizzes`, `POST /api/quizzes/submit`
- **AI Chat**: `POST /api/ai-assistant/query`
- **Analytics**: `GET /api/analytics/student/summary`
- **Recommendations**: `GET /api/recommendations?limit=6`
