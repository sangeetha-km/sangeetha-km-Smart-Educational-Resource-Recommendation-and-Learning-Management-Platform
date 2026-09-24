import os
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_

import models
import schemas
from database import get_db
from auth_utils import get_current_user

router = APIRouter(prefix="/ai-assistant", tags=["SmartLearn AI Assistant"])

def generate_educational_response(message: str, mode: str, db: Session) -> Dict[str, Any]:
    msg_lower = message.lower()
    related_resources = []
    
    # 1. Check for Python Loops explanation
    if "loop" in msg_lower and "python" in msg_lower:
        text = (
            "### 🔄 Python Loops Explained Simply\n\n"
            "Think of a loop as a conveyor belt or repeating a task until a condition is met.\n\n"
            "There are two primary types of loops in Python:\n\n"
            "#### 1. `for` Loop (Used when you know how many times to repeat)\n"
            "Iterates over a sequence (like a list, tuple, or range).\n\n"
            "```python\n"
            "# Example: Printing numbers from 1 to 5\n"
            "for number in range(1, 6):\n"
            "    print(f\"Processing item: {number}\")\n"
            "```\n\n"
            "#### 2. `while` Loop (Used when repeating until a condition becomes False)\n"
            "Continues executing as long as the test condition remains true.\n\n"
            "```python\n"
            "battery_level = 3\n"
            "while battery_level > 0:\n"
            "    print(f\"Device active... battery: {battery_level}\")\n"
            "    battery_level -= 1\n"
            "print(\"Device shut down.\")\n"
            "```\n\n"
            "💡 **Key Takeaways:**\n"
            "- Use `for` when iterating over collections or known ranges.\n"
            "- Use `while` when the termination depends on real-time sensor or algorithmic states.\n"
            "- Always ensure a `while` loop has an exit condition to prevent infinite execution!"
        )
        suggested = [
            "What is the difference between break and continue?",
            "How do nested loops work in Python?",
            "Can you generate 3 practice questions on loops?"
        ]
        matching = db.query(models.Resource).filter(
            or_(models.Resource.title.ilike("%python%"), models.Resource.topic.ilike("%array%"))
        ).limit(2).all()
        related_resources = matching

    # 2. Check for Python Arrays / Lists
    elif "array" in msg_lower or "list" in msg_lower:
        text = (
            "### 📦 Python Arrays & Lists Explained\n\n"
            "In Python, an **Array** or **List** is like an egg carton or a numbered organizer box "
            "where each compartment holds an element and can be accessed by its index.\n\n"
            "#### Key Properties:\n"
            "- **Zero-indexed**: The first element is always at index `0`.\n"
            "- **Dynamic**: Python lists can expand or shrink as needed.\n"
            "- **Homogeneous vs Heterogeneous**: Standard lists hold any data type; NumPy arrays store uniform numerical types for high speed.\n\n"
            "```python\n"
            "# Creating and indexing a list\n"
            "sensors = [\"Temperature\", \"Humidity\", \"Noise\", \"Light\"]\n"
            "print(sensors[0])   # Output: Temperature\n"
            "print(sensors[-1])  # Output: Light (last element)\n\n"
            "# Slicing elements\n"
            "primary_sensors = sensors[0:2]  # ['Temperature', 'Humidity']\n"
            "```\n\n"
            "⚠️ **Common Pitfall**: `IndexError: list index out of range` occurs if you ask for `sensors[4]` when length is 4 (valid indices are 0 to 3)!"
        )
        suggested = [
            "How do multidimensional matrices work in NumPy?",
            "What is time complexity of list append vs insert?",
            "Generate practice quiz on Python Arrays"
        ]
        matching = db.query(models.Resource).filter(models.Resource.topic.ilike("%array%")).limit(2).all()
        related_resources = matching

    # 3. Practice questions generation
    elif "practice" in msg_lower or "quiz" in msg_lower or mode == "practice":
        text = (
            "### 📝 Practice Questions Generated for You\n\n"
            "Here are 3 concept-check questions to test your understanding:\n\n"
            "**Question 1:** In Python, what is the output of `['AI', 'ML', 'IoT'][1]`?\n"
            "- A) 'AI'\n"
            "- B) 'ML'\n"
            "- C) 'IoT'\n"
            "- *Answer:* **B) 'ML'** (0-based indexing: 0 is AI, 1 is ML).\n\n"
            "**Question 2:** Which machine learning algorithm is best suited for categorizing emails as Spam or Not Spam?\n"
            "- A) Linear Regression\n"
            "- B) Logistic Regression / Naive Bayes\n"
            "- C) K-Means Clustering\n"
            "- *Answer:* **B) Logistic Regression** (Classification problem).\n\n"
            "**Question 3:** What communication protocol is standard for lightweight IoT telemetry over low bandwidth?\n"
            "- A) HTTP POST\n"
            "- B) FTP\n"
            "- C) MQTT\n"
            "- *Answer:* **C) MQTT** (Publish-Subscribe architecture)."
        )
        suggested = [
            "Explain Question 2 in more detail",
            "Give me 3 more advanced questions",
            "Show me courses that cover these topics"
        ]

    # 4. Study Plan generation
    elif "study plan" in msg_lower or "plan" in msg_lower or mode == "study_plan":
        text = (
            "### 📅 7-Day Personalized Accelerated Study Plan\n\n"
            "Here is your structured blueprint tailored for mastering modern tech foundations:\n\n"
            "| Day | Focus Area | Learning Activity | Goal |\n"
            "|---|---|---|---|\n"
            "| **Day 1** | Python Fundamentals | Variables, Lists & Array indexing | Complete Module 1 Exercises |\n"
            "| **Day 2** | Algorithms & Loops | `for`, `while`, and List comprehensions | Solve 5 coding puzzles |\n"
            "| **Day 3** | Data Science Basics | NumPy Arrays & Pandas DataFrames | Clean a 500-row dataset |\n"
            "| **Day 4** | Machine Learning Core | Supervised vs Unsupervised Concepts | Train first Scikit-Learn Model |\n"
            "| **Day 5** | Model Evaluation | Accuracy, Precision, Recall & Confusion Matrix | Take SmartLearn ML Quiz |\n"
            "| **Day 6** | IoT & Big Data | Sensor telemetry & Stream processing concepts | Explore IoT Monitoring Tab |\n"
            "| **Day 7** | Assessment & Review | Review weak topics identified by ML Recommender | Score > 85% on Final Quiz |\n\n"
            "🎯 *Tip*: Spend 45 minutes on theory and 45 minutes on hands-on practice daily."
        )
        suggested = [
            "How do I balance Big Data with Machine Learning?",
            "Can I shorten this to a 3-day weekend sprint?",
            "Show me recommended beginner courses"
        ]

    # 5. Machine Learning / AI explanation
    elif "machine learning" in msg_lower or "neural network" in msg_lower or "ai" in msg_lower:
        text = (
            "### 🧠 Machine Learning Demystified\n\n"
            "Traditional programming writes rules: `Input + Rules = Answers`.\n"
            "**Machine Learning** flips this equation: `Input + Answers = Rules (Model)`!\n\n"
            "Instead of hardcoding every scenario, you feed historical data into an algorithm, "
            "and it learns patterns to make predictions on unseen data.\n\n"
            "#### Three Core Paradigms:\n"
            "1. **Supervised Learning**: Learning with labeled examples (e.g., predicting house prices, spam filtering).\n"
            "2. **Unsupervised Learning**: Discovering hidden patterns without labels (e.g., customer segmentation, anomaly detection).\n"
            "3. **Reinforcement Learning**: Learning through trial, penalty, and reward (e.g., game bots, autonomous navigation)."
        )
        suggested = [
            "What is overfitting and how do I prevent it?",
            "How does Gradient Descent find optimal weights?",
            "Recommend beginner ML videos on SmartLearn"
        ]
        matching = db.query(models.Resource).filter(models.Resource.subject == "Machine Learning").limit(2).all()
        related_resources = matching

    # 6. Big Data explanation
    elif "big data" in msg_lower or "spark" in msg_lower or "hadoop" in msg_lower:
        text = (
            "### 📊 Big Data Analytics Explained\n\n"
            "Big Data is characterized by the **5 V's**:\n"
            "- **Volume**: Terabytes to petabytes of information.\n"
            "- **Velocity**: High speed data generation (e.g., IoT telemetry, financial tickers).\n"
            "- **Variety**: Structured (SQL), semi-structured (JSON), and unstructured (video, audio).\n"
            "- **Veracity**: Trustworthiness and data quality.\n"
            "- **Value**: Translating massive datasets into actionable strategic insights.\n\n"
            "SmartLearn simulates large-scale telemetry using event pipelines capable of integrating with **Apache Spark** "
            "for lightning-fast in-memory distributed processing."
        )
        suggested = [
            "How does Apache Spark differ from Hadoop MapReduce?",
            "Explain Delta Lake and batch processing",
            "Show Big Data learning analytics metrics"
        ]
        matching = db.query(models.Resource).filter(models.Resource.subject == "Big Data Analytics").limit(2).all()
        related_resources = matching

    # 7. IoT / Sensors explanation
    elif "iot" in msg_lower or "sensor" in msg_lower:
        text = (
            "### 🌐 Internet of Things (IoT) Overview\n\n"
            "IoT connects physical objects—embedded with sensors, software, and connectivity—to the internet "
            "to exchange real-time data.\n\n"
            "In educational facilities like SmartLearn's smart campus, IoT monitors:\n"
            "- **Environmental Comfort**: Room temperature, humidity, lighting lux.\n"
            "- **Health & Safety**: CO2 air quality and ambient sound noise level in decibels.\n"
            "- **Microcontroller Architecture**: ESP32 microcontrollers read sensor pins (DHT22, BH1750) "
            "and transmit payloads over Wi-Fi to SmartLearn's `POST /api/iot/telemetry` REST endpoint."
        )
        suggested = [
            "How do I wire an ESP32 to a DHT22 sensor?",
            "What is MQTT vs HTTP in IoT systems?",
            "View live IoT classroom telemetry"
        ]
        matching = db.query(models.Resource).filter(models.Resource.subject == "IoT").limit(2).all()
        related_resources = matching

    # 8. SDG 4 explanation
    elif "sdg" in msg_lower or "quality education" in msg_lower:
        text = (
            "### 🌍 UN SDG 4 – Quality Education Alignment\n\n"
            "United Nations Sustainable Development Goal 4 aims to **'Ensure inclusive and equitable quality education "
            "and promote lifelong learning opportunities for all.'**\n\n"
            "SmartLearn contributes to SDG 4 through:\n"
            "1. **Personalized Equity**: Machine learning adjusts to each student's pace, eliminating one-size-fits-all learning barriers.\n"
            "2. **Open Digital Access**: Providing high-quality, curated resources spanning AI, Big Data, and IoT for free.\n"
            "3. **Remediation Feedback Loop**: Automatically catching struggling topics and supplying targeted practice before students fall behind."
        )
        suggested = [
            "How does AI promote educational inclusivity?",
            "View the SDG 4 Impact Section",
            "What are the 10 targets of UN SDG 4?"
        ]
        matching = db.query(models.Resource).filter(models.Resource.subject == "SDG 4").limit(2).all()
        related_resources = matching

    # Generic friendly educational response
    else:
        text = (
            f"### 🤖 SmartLearn AI Assistant\n\n"
            f"I'm here to help you accelerate your learning journey! You asked: *\"{message}\"*\n\n"
            "Here is how I can assist you right now:\n"
            "- **Topic Explanations**: Ask me to explain concepts like *Python Arrays*, *Neural Networks*, *Hadoop*, or *IoT Sensors*.\n"
            "- **Code & Examples**: Ask for step-by-step code samples in Python.\n"
            "- **Practice Quizzes**: Ask for quick test questions to reinforce what you've studied.\n"
            "- **Study Planner**: Request a personalized study timetable based on your goals."
        )
        suggested = [
            "Explain Python loops in simple words",
            "What are the fundamentals of Machine Learning?",
            "Generate a 7-day study plan for Big Data",
            "How do classroom IoT sensors improve learning?"
        ]

    return {
        "response": text,
        "suggested_questions": suggested,
        "related_resources": [schemas.ResourceOut.from_orm(r) for r in related_resources]
    }

@router.post("/query", response_model=schemas.AIQueryResponse)
def query_ai_assistant(
    request: schemas.AIQueryRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    result = generate_educational_response(request.message, request.mode or "chat", db)
    return schemas.AIQueryResponse(
        response=result["response"],
        suggested_questions=result["suggested_questions"],
        related_resources=result["related_resources"]
    )
