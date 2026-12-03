import os
import json
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_

import models
import schemas
from database import get_db
from auth_utils import get_current_user

router = APIRouter(prefix="/ai-assistant", tags=["SmartLearn AI Assistant"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")


async def call_gemini_api(prompt: str) -> Optional[str]:
    """Call Google Gemini API if key is configured."""
    if not GEMINI_API_KEY:
        return None
    try:
        import httpx
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"maxOutputTokens": 1024, "temperature": 0.7}
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as e:
        print(f"Gemini API error: {e}")
    return None


async def call_openai_api(prompt: str) -> Optional[str]:
    """Call OpenAI API if key is configured."""
    if not OPENAI_API_KEY:
        return None
    try:
        import httpx
        url = "https://api.openai.com/v1/chat/completions"
        headers = {"Authorization": f"Bearer {OPENAI_API_KEY}", "Content-Type": "application/json"}
        payload = {
            "model": "gpt-3.5-turbo",
            "messages": [
                {"role": "system", "content": "You are SmartLearn AI, an educational assistant for a learning management platform focused on AI, Machine Learning, Data Science, and Cloud Computing. Give clear, educational responses with code examples when relevant. Use markdown formatting."},
                {"role": "user", "content": prompt}
            ],
            "max_tokens": 1024,
            "temperature": 0.7
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(url, json=payload, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                return data["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"OpenAI API error: {e}")
    return None


def generate_educational_response_fallback(message: str, mode: str, db) -> Dict[str, Any]:
    """Rule-based fallback when no LLM API is configured."""
    msg_lower = message.lower()
    related_resources = []

    # Python Loops
    if "loop" in msg_lower and ("python" in msg_lower or "for" in msg_lower or "while" in msg_lower):
        text = (
            "### 🔄 Python Loops Explained Simply\n\n"
            "Think of a loop as a repeating task until a condition is met.\n\n"
            "#### 1. `for` Loop (Used when you know how many times to repeat)\n"
            "```python\n"
            "# Iterating over a list\n"
            "fruits = ['apple', 'banana', 'cherry']\n"
            "for fruit in fruits:\n"
            "    print(f'Processing: {fruit}')\n\n"
            "# Using range\n"
            "for i in range(1, 6):\n"
            "    print(f'Step {i}')\n"
            "```\n\n"
            "#### 2. `while` Loop (Used when repeating until a condition becomes False)\n"
            "```python\n"
            "count = 0\n"
            "while count < 5:\n"
            "    print(f'Count: {count}')\n"
            "    count += 1\n"
            "```\n\n"
            "💡 **Key Takeaways:**\n"
            "- Use `for` when iterating over sequences or known ranges.\n"
            "- Use `while` when the termination depends on a condition.\n"
            "- Always ensure a `while` loop has an exit condition to prevent infinite loops!"
        )
        suggested = [
            "What is the difference between break and continue?",
            "How do nested loops work in Python?",
            "Can you explain list comprehensions?",
            "Generate practice questions on Python loops"
        ]
        related_resources = db.query(models.Resource).filter(
            or_(models.Resource.topic.ilike("%python%"), models.Resource.topic.ilike("%loop%"))
        ).limit(2).all()

    # Python Arrays / Lists
    elif "array" in msg_lower or "list" in msg_lower or "numpy" in msg_lower:
        text = (
            "### 📦 Python Arrays & Lists Explained\n\n"
            "In Python, a **List** is a dynamic, ordered collection that can hold any data type.\n\n"
            "#### Key Properties:\n"
            "- **Zero-indexed**: First element is at index `0`.\n"
            "- **Dynamic**: Can grow or shrink as needed.\n"
            "- **Mutable**: You can change elements after creation.\n\n"
            "```python\n"
            "# Creating and indexing a list\n"
            "scores = [85, 92, 78, 95, 88]\n"
            "print(scores[0])    # 85 (first element)\n"
            "print(scores[-1])   # 88 (last element)\n\n"
            "# Slicing\n"
            "top_scores = scores[1:4]  # [92, 78, 95]\n\n"
            "# Common operations\n"
            "scores.append(100)        # Add to end\n"
            "scores.sort(reverse=True) # Sort descending\n"
            "```\n\n"
            "#### NumPy Arrays (for numerical computing):\n"
            "```python\n"
            "import numpy as np\n"
            "arr = np.array([1, 2, 3, 4, 5])\n"
            "print(arr * 2)  # [2 4 6 8 10] - vectorized operation\n"
            "```\n\n"
            "⚠️ **Common Pitfall**: `IndexError` occurs when accessing an out-of-range index!"
        )
        suggested = [
            "How do multidimensional arrays work in NumPy?",
            "What is the time complexity of list operations?",
            "Explain the difference between lists and tuples",
            "Generate practice questions on Python data structures"
        ]
        related_resources = db.query(models.Resource).filter(
            or_(models.Resource.topic.ilike("%array%"), models.Resource.topic.ilike("%python%"))
        ).limit(2).all()

    # Practice Questions
    elif "practice" in msg_lower or "quiz" in msg_lower or mode == "practice":
        text = (
            "### 📝 Practice Questions Generated for You\n\n"
            "Here are 4 concept-check questions:\n\n"
            "**Q1:** In Python, what does `['AI', 'ML', 'DL'][1]` return?\n"
            "- A) 'AI'\n"
            "- **B) 'ML' ✓** (0-indexed: index 1 = 'ML')\n"
            "- C) 'DL'\n\n"
            "**Q2:** Which ML algorithm is best for spam classification?\n"
            "- A) Linear Regression\n"
            "- **B) Naive Bayes / Logistic Regression ✓** (binary classification)\n"
            "- C) K-Means Clustering\n\n"
            "**Q3:** What is gradient descent used for in ML?\n"
            "- A) Data preprocessing\n"
            "- **B) Minimizing the loss function ✓**\n"
            "- C) Feature selection\n\n"
            "**Q4:** Which activation function is most common in hidden layers of deep networks?\n"
            "- A) Sigmoid\n"
            "- **B) ReLU ✓** (Rectified Linear Unit - avoids vanishing gradient)\n"
            "- C) Softmax"
        )
        suggested = [
            "Explain gradient descent in detail",
            "What is the vanishing gradient problem?",
            "Give me 3 more advanced questions",
            "Show me ML courses on the platform"
        ]

    # Study Plan
    elif "study plan" in msg_lower or "plan" in msg_lower or mode == "study_plan":
        text = (
            "### 📅 7-Day Personalized Study Plan\n\n"
            "| Day | Focus Area | Activity | Goal |\n"
            "|-----|-----------|---------|------|\n"
            "| **Day 1** | Python Fundamentals | Variables, Lists & Functions | Complete basics module |\n"
            "| **Day 2** | Algorithms & Loops | for/while loops, list comprehensions | Solve 5 coding exercises |\n"
            "| **Day 3** | Math for ML | Linear algebra, statistics, probability | Study core mathematical foundations |\n"
            "| **Day 4** | Machine Learning Core | Supervised vs Unsupervised learning | Train first Scikit-Learn model |\n"
            "| **Day 5** | Deep Learning | Neural networks, backpropagation | Build a simple neural net |\n"
            "| **Day 6** | Model Evaluation | Accuracy, Precision, Recall, F1 | Take SmartLearn ML Quiz |\n"
            "| **Day 7** | Review & Assessment | Cover weak topics | Score >85% on Final Quiz |\n\n"
            "🎯 **Tip**: Spend 45 minutes on theory + 45 minutes on hands-on practice daily."
        )
        suggested = [
            "How do I balance theory and practice?",
            "Can I shorten this to a 3-day sprint?",
            "Show me recommended beginner ML courses",
            "What should I learn after Python basics?"
        ]

    # Machine Learning / AI
    elif any(kw in msg_lower for kw in ["machine learning", "neural network", "deep learning", "ai", "artificial intelligence"]):
        text = (
            "### 🧠 Machine Learning Explained\n\n"
            "**Traditional Programming**: `Input + Rules → Output`\n"
            "**Machine Learning**: `Input + Output → Rules (Model)`\n\n"
            "Instead of coding every rule, you feed data into an algorithm and it learns patterns to make predictions.\n\n"
            "#### Three Core Paradigms:\n"
            "1. **Supervised Learning** – Learning with labeled data (classification, regression)\n"
            "   - Examples: spam detection, house price prediction\n"
            "2. **Unsupervised Learning** – Finding hidden patterns without labels\n"
            "   - Examples: customer segmentation, anomaly detection\n"
            "3. **Reinforcement Learning** – Learning through rewards and penalties\n"
            "   - Examples: game AI, robotics\n\n"
            "#### Popular Algorithms:\n"
            "```python\n"
            "from sklearn.ensemble import RandomForestClassifier\n"
            "model = RandomForestClassifier(n_estimators=100)\n"
            "model.fit(X_train, y_train)\n"
            "predictions = model.predict(X_test)\n"
            "```"
        )
        suggested = [
            "What is overfitting and how do I prevent it?",
            "How does Gradient Descent work?",
            "Explain the Bias-Variance tradeoff",
            "What is cross-validation?"
        ]
        related_resources = db.query(models.Resource).filter(
            models.Resource.subject == "Machine Learning"
        ).limit(2).all()

    # Data Science
    elif any(kw in msg_lower for kw in ["data science", "pandas", "matplotlib", "visualization", "statistics"]):
        text = (
            "### 📊 Data Science Fundamentals\n\n"
            "Data Science combines statistics, programming, and domain expertise to extract insights from data.\n\n"
            "#### The Data Science Workflow:\n"
            "1. **Collect** → Gather raw data from APIs, databases, files\n"
            "2. **Clean** → Handle missing values, outliers, duplicates\n"
            "3. **Explore (EDA)** → Visualize distributions and correlations\n"
            "4. **Model** → Apply ML algorithms\n"
            "5. **Evaluate** → Measure model performance\n"
            "6. **Deploy** → Serve predictions in production\n\n"
            "#### Essential Tools:\n"
            "```python\n"
            "import pandas as pd\n"
            "import matplotlib.pyplot as plt\n"
            "import seaborn as sns\n\n"
            "df = pd.read_csv('data.csv')\n"
            "print(df.describe())  # Statistical summary\n"
            "df['score'].hist()    # Distribution plot\n"
            "plt.show()\n"
            "```"
        )
        suggested = [
            "How do I handle missing data in Pandas?",
            "What are the best visualization libraries?",
            "Explain feature engineering",
            "How do I choose the right ML algorithm?"
        ]

    # Cloud Computing
    elif any(kw in msg_lower for kw in ["cloud", "aws", "azure", "gcp", "kubernetes", "docker"]):
        text = (
            "### ☁️ Cloud Computing Explained\n\n"
            "Cloud computing delivers computing services (servers, storage, databases, networking, software) over the internet.\n\n"
            "#### Service Models:\n"
            "- **IaaS** (Infrastructure as a Service) – Virtual machines, storage (e.g., AWS EC2, Azure VMs)\n"
            "- **PaaS** (Platform as a Service) – Development platforms (e.g., Heroku, Google App Engine)\n"
            "- **SaaS** (Software as a Service) – Ready-to-use apps (e.g., Gmail, Salesforce)\n\n"
            "#### ML on Cloud:\n"
            "```python\n"
            "# Deploy ML model as a cloud API\n"
            "from fastapi import FastAPI\n"
            "import joblib\n\n"
            "app = FastAPI()\n"
            "model = joblib.load('model.pkl')\n\n"
            "@app.post('/predict')\n"
            "def predict(data: dict):\n"
            "    features = [[data['feature1'], data['feature2']]]\n"
            "    return {'prediction': model.predict(features)[0]}\n"
            "```"
        )
        suggested = [
            "How do I deploy a ML model to AWS?",
            "What is Kubernetes and why use it?",
            "Explain serverless computing",
            "What is CI/CD for ML?"
        ]

    # Generic response
    else:
        text = (
            f"### 🤖 SmartLearn AI Assistant\n\n"
            f"I'm here to help you learn! You asked: *\"{message}\"*\n\n"
            "Here's how I can assist you:\n"
            "- **Topic Explanations**: Ask me to explain *Python loops*, *Neural Networks*, *Gradient Descent*, etc.\n"
            "- **Code Examples**: Get step-by-step Python code for ML, data processing, algorithms.\n"
            "- **Practice Questions**: Ask for quiz questions to test your understanding.\n"
            "- **Study Plans**: Request a personalized study schedule.\n"
            "- **Concept Clarification**: I can break down any complex ML/AI/DS topic simply.\n\n"
            "Try asking: *'Explain overfitting in simple words'* or *'Show me Python code for linear regression'*"
        )
        suggested = [
            "Explain Python loops in simple words",
            "What are the fundamentals of Machine Learning?",
            "Generate a 7-day study plan for Data Science",
            "Explain overfitting and regularization"
        ]

    return {
        "response": text,
        "suggested_questions": suggested,
        "related_resources": [schemas.ResourceOut.from_orm(r) for r in related_resources]
    }


@router.post("/query", response_model=schemas.AIQueryResponse)
@router.post("/chat", response_model=schemas.AIQueryResponse)
async def query_ai_assistant(
    request: schemas.AIQueryRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get student context for personalized prompt
    profile = db.query(models.StudentProfile).filter(
        models.StudentProfile.user_id == current_user.id
    ).first()

    context = ""
    if profile:
        if profile.weak_topics:
            context += f"\nStudent's weak topics: {', '.join(profile.weak_topics)}"
        if profile.interests:
            context += f"\nStudent's interests: {', '.join(profile.interests)}"
        if profile.skill_level:
            context += f"\nStudent's skill level: {profile.skill_level}"

    # Build LLM prompt if API key is available
    llm_response = None
    if GEMINI_API_KEY or OPENAI_API_KEY:
        system_context = (
            "You are SmartLearn AI, an educational assistant for a learning platform focused on "
            "Artificial Intelligence, Machine Learning, Data Science, Python programming, and Cloud Computing. "
            "Give clear, educational responses. Use markdown formatting with headers, bullet points, and code blocks when relevant. "
            "Keep responses focused and educational. Always include practical code examples for technical topics."
        )
        if context:
            system_context += f"\n\nStudent profile context:{context}"

        full_prompt = f"{system_context}\n\nUser question: {request.message}"

        if GEMINI_API_KEY:
            llm_response = await call_gemini_api(full_prompt)
        elif OPENAI_API_KEY:
            llm_response = await call_openai_api(full_prompt)

    if llm_response:
        # LLM response - get related resources from DB
        msg_lower = request.message.lower()
        related_resources = []
        if any(kw in msg_lower for kw in ["machine learning", "ml", "neural", "deep learning"]):
            related_resources = db.query(models.Resource).filter(
                models.Resource.subject == "Machine Learning"
            ).limit(2).all()
        elif any(kw in msg_lower for kw in ["python", "array", "list", "loop"]):
            related_resources = db.query(models.Resource).filter(
                models.Resource.topic.ilike("%python%")
            ).limit(2).all()

        suggested = [
            "Can you explain this with a code example?",
            "What are the common pitfalls to avoid?",
            "How can I practice this topic?",
            "What should I learn next after this?"
        ]
        return schemas.AIQueryResponse(
            response=llm_response,
            suggested_questions=suggested,
            related_resources=[schemas.ResourceOut.from_orm(r) for r in related_resources]
        )

    # Fallback to rule-based response
    result = generate_educational_response_fallback(request.message, request.mode or "chat", db)
    return schemas.AIQueryResponse(
        response=result["response"],
        suggested_questions=result["suggested_questions"],
        related_resources=result["related_resources"]
    )
