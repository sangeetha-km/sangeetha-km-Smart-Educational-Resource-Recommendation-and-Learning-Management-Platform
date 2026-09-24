import random
from datetime import datetime, timedelta
from database import SessionLocal, engine, Base
import models
from auth_utils import get_password_hash

import sys
import os

# Ensure UTF-8 console encoding on Windows
if sys.platform.startswith("win"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

def seed():
    print("[INFO] Initializing database schema...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        print("[INFO] Seeding user accounts...")
        default_pwd = get_password_hash("password123")


        # 1. Primary Student
        student_user = models.User(
            email="student@smartlearn.edu",
            hashed_password=default_pwd,
            full_name="Alex Rivera",
            role="student",
            avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
            bio="Computer Science undergraduate passionate about Artificial Intelligence and IoT."
        )
        db.add(student_user)

        # 2. Primary Teacher
        teacher_user = models.User(
            email="teacher@smartlearn.edu",
            hashed_password=default_pwd,
            full_name="Dr. Elena Vance",
            role="teacher",
            avatar="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200",
            bio="Professor of Data Science & Machine Learning with 12+ years teaching experience."
        )
        db.add(teacher_user)

        # 3. Primary Admin
        admin_user = models.User(
            email="admin@smartlearn.edu",
            hashed_password=default_pwd,
            full_name="Sarah Connor",
            role="admin",
            avatar="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200",
            bio="System Administrator & Educational Technology Lead."
        )
        db.add(admin_user)

        # Additional students for institutional analytics
        extra_students = [
            ("Marcus Chen", "marcus@smartlearn.edu", "Beginner", ["Python Arrays", "Pointers"], ["HTML", "CSS"]),
            ("Priya Sharma", "priya@smartlearn.edu", "Intermediate", ["MapReduce"], ["Neural Networks", "Pandas"]),
            ("Liam Davis", "liam@smartlearn.edu", "Beginner", ["SQL Joins"], ["Python Loops"]),
            ("Sophia Rodriguez", "sophia@smartlearn.edu", "Advanced", [], ["Backpropagation", "PySpark", "Docker"])
        ]

        created_extra_users = []
        for name, email, skill, weaks, strongs in extra_students:
            u = models.User(
                email=email,
                hashed_password=default_pwd,
                full_name=name,
                role="student",
                avatar=f"https://api.dicebear.com/7.x/avataaars/svg?seed={name.replace(' ', '')}"
            )
            db.add(u)
            db.flush()
            prof = models.StudentProfile(
                user_id=u.id,
                interests=["Machine Learning", "Big Data", "Cloud Computing"],
                skill_level=skill,
                weak_topics=weaks,
                strong_topics=strongs,
                total_study_minutes=random.randint(120, 600),
                learning_streak_days=random.randint(2, 12)
            )
            db.add(prof)
            created_extra_users.append(u)

        db.commit()

        # Student Profile for Alex Rivera
        alex_profile = models.StudentProfile(
            user_id=student_user.id,
            interests=["Machine Learning", "Python Arrays", "IoT Systems"],
            skill_level="Beginner",
            weak_topics=["Python Arrays"],  # Weak topic as specifically requested in user prompt
            strong_topics=["Big Data Basics", "Cloud Fundamentals"],
            total_study_minutes=240,
            learning_streak_days=6
        )
        db.add(alex_profile)

        print("📚 Seeding Courses...")
        courses = [
            models.Course(
                title="Machine Learning Foundations & Supervised Algorithms",
                description="Master linear regression, logistic regression, decision trees, and model evaluation with hands-on Scikit-Learn labs.",
                category="Machine Learning",
                difficulty="Beginner",
                thumbnail="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800",
                instructor_id=teacher_user.id,
                estimated_hours=14.0,
                modules_count=6
            ),
            models.Course(
                title="Deep Learning & Neural Network Architectures",
                description="Understand perceptrons, backpropagation, convolutional networks, and transformers for real-world computer vision and NLP.",
                category="Artificial Intelligence",
                difficulty="Intermediate",
                thumbnail="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800",
                instructor_id=teacher_user.id,
                estimated_hours=20.0,
                modules_count=8
            ),
            models.Course(
                title="Big Data Engineering with Hadoop & Apache Spark",
                description="Build scalable distributed data pipelines using MapReduce, PySpark, and Delta Lake across large datasets.",
                category="Big Data Analytics",
                difficulty="Intermediate",
                thumbnail="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
                instructor_id=teacher_user.id,
                estimated_hours=18.0,
                modules_count=7
            ),
            models.Course(
                title="IoT Sensor Networks & Classroom Telemetry",
                description="Connect ESP32 microcontrollers, DHT22 sensors, and MQTT brokers to build intelligent automated environments.",
                category="IoT",
                difficulty="Beginner",
                thumbnail="https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
                instructor_id=teacher_user.id,
                estimated_hours=10.0,
                modules_count=5
            ),
            models.Course(
                title="Cloud Computing & Microservices Architecture",
                description="Deploy containerized services using Docker, Kubernetes, and serverless architectures on modern cloud platforms.",
                category="Cloud Computing",
                difficulty="Intermediate",
                thumbnail="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800",
                instructor_id=teacher_user.id,
                estimated_hours=16.0,
                modules_count=6
            ),
            models.Course(
                title="UN SDG 4: Technology & AI for Quality Education",
                description="Explore how data-driven personalization, open-access resources, and AI tools empower inclusive and equitable education worldwide.",
                category="SDG 4",
                difficulty="Beginner",
                thumbnail="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800",
                instructor_id=teacher_user.id,
                estimated_hours=8.0,
                modules_count=4
            )
        ]
        db.add_all(courses)
        db.commit()

        # Enroll Alex in 3 courses
        db.add(models.CourseEnrollment(
            user_id=student_user.id,
            course_id=courses[0].id,
            progress_percent=65.0,
            status="in_progress"
        ))
        db.add(models.CourseEnrollment(
            user_id=student_user.id,
            course_id=courses[3].id,
            progress_percent=40.0,
            status="in_progress"
        ))
        db.add(models.CourseEnrollment(
            user_id=student_user.id,
            course_id=courses[5].id,
            progress_percent=90.0,
            status="in_progress"
        ))
        db.commit()

        print("📖 Seeding Educational Resources (26 items)...")
        resources = [
            # Python Arrays & Data Structures (Tailored for weak topic remediation!)
            models.Resource(
                title="Beginner Guide: Mastering Python Arrays and Lists",
                subject="Machine Learning",
                topic="Python Arrays",
                difficulty="Beginner",
                resource_type="Video",
                description="Step-by-step walkthrough on creating, indexing, slicing, and mutating arrays in Python. Perfect for resolving foundational data structure confusion.",
                estimated_time_minutes=15,
                rating=4.9,
                url="https://www.youtube.com/watch?v=sample_arrays",
                content_text="Arrays in Python are zero-indexed sequences. In this video, we cover index boundaries, negative slicing (-1 for last element), and avoiding IndexError.",
                tags=["python", "arrays", "data structures", "beginner", "indexing", "slicing"],
                views_count=1420,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Hands-on Practice: 20 Essential Python Array Exercises",
                subject="Machine Learning",
                topic="Python Arrays",
                difficulty="Beginner",
                resource_type="Practice Question",
                description="Interactive coding drills to solidify array indexing, 2D matrix traversal, and common edge cases. Ideal remediation for quiz errors.",
                estimated_time_minutes=25,
                rating=4.8,
                url="https://smartlearn.edu/practice/python-arrays-20",
                content_text="Exercise 1: Write a function to reverse an array in-place. Exercise 2: Find all duplicate elements in O(n) time.",
                tags=["python", "arrays", "practice", "exercises", "beginner", "drills"],
                views_count=1890,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Cheat Sheet: Python Sequence Types & Array Slicing Syntax",
                subject="Machine Learning",
                topic="Python Arrays",
                difficulty="Beginner",
                resource_type="PDF",
                description="Compact reference guide showing syntax for arr[start:stop:step], memory layout of contiguous arrays, and list comprehensions.",
                estimated_time_minutes=10,
                rating=4.9,
                url="https://smartlearn.edu/docs/python-arrays-cheatsheet.pdf",
                content_text="Slicing rule: arr[start:end] includes start index and excludes end index. arr[::-1] reverses the array cleanly.",
                tags=["python", "arrays", "cheatsheet", "pdf", "beginner", "notes"],
                views_count=2150,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Interactive Guide: Multidimensional NumPy Arrays",
                subject="Machine Learning",
                topic="Python Arrays",
                difficulty="Intermediate",
                resource_type="Article",
                description="Deep dive into NumPy ndarray creation, vectorization, axis-based operations, and broadcasting mechanics for numerical processing.",
                estimated_time_minutes=20,
                rating=4.7,
                url="https://smartlearn.edu/articles/numpy-multidimensional-arrays",
                content_text="Broadcasting allows binary operations on arrays of different shapes provided their trailing dimensions match or equal 1.",
                tags=["python", "arrays", "numpy", "vectors", "intermediate", "machine learning"],
                views_count=980,
                created_by=teacher_user.id
            ),

            # Machine Learning & AI
            models.Resource(
                title="Visual Explanation: How Backpropagation & Gradient Descent Work",
                subject="Artificial Intelligence",
                topic="Neural Networks",
                difficulty="Intermediate",
                resource_type="Video",
                description="High-clarity animated explanation of the chain rule in calculus applied to artificial neural networks to minimize loss functions.",
                estimated_time_minutes=22,
                rating=4.9,
                url="https://www.youtube.com/watch?v=sample_backprop",
                content_text="Backpropagation computes the gradient of the loss function with respect to each weight by applying the chain rule from output back to input.",
                tags=["ai", "neural networks", "gradient descent", "backpropagation", "calculus"],
                views_count=3200,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Supervised Learning Foundations: Linear & Logistic Regression",
                subject="Machine Learning",
                topic="Supervised Learning",
                difficulty="Beginner",
                resource_type="Article",
                description="Learn the fundamental distinction between continuous regression predictions and discrete probability classification.",
                estimated_time_minutes=18,
                rating=4.8,
                url="https://smartlearn.edu/articles/supervised-learning-foundations",
                content_text="Linear regression fits a hyperplane minimizing residual sum of squares. Logistic regression wraps logit via sigmoid for probabilities.",
                tags=["machine learning", "regression", "classification", "supervised", "beginner"],
                views_count=2400,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Comprehensive Notes: Model Evaluation Metrics (Accuracy vs F1-Score)",
                subject="Machine Learning",
                topic="Model Evaluation",
                difficulty="Beginner",
                resource_type="Note",
                description="Why accuracy is misleading on imbalanced datasets. Learn confusion matrix, precision, recall, and ROC-AUC curve interpretation.",
                estimated_time_minutes=12,
                rating=4.8,
                url="https://smartlearn.edu/notes/ml-evaluation-metrics",
                content_text="Precision = TP / (TP + FP). Recall = TP / (TP + FN). F1-Score represents the harmonic mean balancing both.",
                tags=["machine learning", "evaluation", "metrics", "f1-score", "beginner"],
                views_count=1650,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Convolutional Neural Networks for Image Recognition",
                subject="Artificial Intelligence",
                topic="Computer Vision",
                difficulty="Intermediate",
                resource_type="Video",
                description="Explore convolution filters, pooling layers, feature maps, and building a ResNet-style architecture for image classification.",
                estimated_time_minutes=35,
                rating=4.9,
                url="https://www.youtube.com/watch?v=sample_cnn",
                content_text="CNNs preserve spatial topology through sliding kernel convolutions and downsampling pooling stages.",
                tags=["ai", "computer vision", "cnn", "deep learning", "images"],
                views_count=2890,
                created_by=teacher_user.id
            ),

            # Big Data Analytics
            models.Resource(
                title="Distributed Computing Primer: Hadoop Ecosystem & HDFS",
                subject="Big Data Analytics",
                topic="Hadoop Ecosystem",
                difficulty="Beginner",
                resource_type="Note",
                description="Understanding how HDFS breaks petabytes of data into 128MB blocks across commodity server clusters with 3x replication.",
                estimated_time_minutes=15,
                rating=4.7,
                url="https://smartlearn.edu/notes/hadoop-hdfs-primer",
                content_text="NameNode manages cluster filesystem metadata; DataNodes store actual raw blocks and send heartbeats.",
                tags=["big data", "hadoop", "hdfs", "distributed storage", "beginner"],
                views_count=1780,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Architecting Real-Time Pipelines with Apache Spark & PySpark",
                subject="Big Data Analytics",
                topic="Spark Processing",
                difficulty="Intermediate",
                resource_type="Article",
                description="Why Spark is 100x faster than traditional MapReduce. In-memory Resilient Distributed Datasets (RDDs) and Spark SQL DataFrames.",
                estimated_time_minutes=25,
                rating=4.9,
                url="https://smartlearn.edu/articles/pyspark-real-time-pipelines",
                content_text="Spark leverages lazy evaluation via Directed Acyclic Graphs (DAGs), executing transformations only when an action is called.",
                tags=["big data", "spark", "pyspark", "rdd", "streaming", "intermediate"],
                views_count=2340,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Lab Guide: Big Data Aggregations on 1-Million Student Records",
                subject="Big Data Analytics",
                topic="Spark Processing",
                difficulty="Advanced",
                resource_type="Course",
                description="Hands-on cloud cluster deployment aggregating 1.4M simulated student telemetry events to extract hourly engagement patterns.",
                estimated_time_minutes=45,
                rating=4.8,
                url="https://smartlearn.edu/courses/big-data-million-records",
                content_text="Full PySpark notebook demonstrating groupBy, window functions, and exporting partitioned Parquet tables.",
                tags=["big data", "pyspark", "analytics", "parquet", "advanced"],
                views_count=870,
                created_by=teacher_user.id
            ),

            # IoT & Embedded Systems
            models.Resource(
                title="ESP32 Microcontroller: Sensor Wiring & Telemetry Protocols",
                subject="IoT",
                topic="Sensor Networks",
                difficulty="Beginner",
                resource_type="Video",
                description="Step-by-step wiring guide for ESP32 with DHT22 temperature/humidity and sound level sensors communicating over Wi-Fi.",
                estimated_time_minutes=20,
                rating=4.9,
                url="https://www.youtube.com/watch?v=sample_esp32",
                content_text="Learn GPIO pin allocation, analog-to-digital reading, and posting telemetry JSON via HTTP and MQTT protocols.",
                tags=["iot", "esp32", "hardware", "sensors", "arduino", "beginner"],
                views_count=2100,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Smart Campus: Optimizing Classroom Learning Environments via IoT",
                subject="IoT",
                topic="Environmental Monitoring",
                difficulty="Beginner",
                resource_type="PDF",
                description="Research study detailing the direct correlation between classroom CO2 levels, ambient temperature, acoustic noise, and cognitive focus.",
                estimated_time_minutes=18,
                rating=4.8,
                url="https://smartlearn.edu/papers/smart-campus-iot-environment.pdf",
                content_text="Maintaining CO2 under 800ppm and acoustic noise below 50dB increases student exam scores by up to 14%.",
                tags=["iot", "classroom", "sensors", "sdg 4", "environment", "telemetry"],
                views_count=1450,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="MQTT vs HTTP: Selecting the Ideal IoT Transport Protocol",
                subject="IoT",
                topic="IoT Protocols",
                difficulty="Intermediate",
                resource_type="Article",
                description="Detailed architectural benchmark comparing MQTT publish-subscribe overhead against traditional REST API calls for constrained microcontrollers.",
                estimated_time_minutes=14,
                rating=4.8,
                url="https://smartlearn.edu/articles/mqtt-vs-http-iot",
                content_text="MQTT headers are only 2 bytes compared to HTTP headers (hundreds of bytes), reducing power and cellular data costs.",
                tags=["iot", "mqtt", "protocols", "network", "intermediate"],
                views_count=1320,
                created_by=teacher_user.id
            ),

            # Cloud Computing
            models.Resource(
                title="Cloud Fundamentals: IaaS, PaaS, SaaS, and Serverless Explained",
                subject="Cloud Computing",
                topic="Cloud Architecture",
                difficulty="Beginner",
                resource_type="Video",
                description="Clear conceptual overview comparing shared responsibility models from AWS, Azure, and Google Cloud Platform.",
                estimated_time_minutes=16,
                rating=4.8,
                url="https://www.youtube.com/watch?v=sample_cloud",
                content_text="IaaS provides virtual machines; PaaS provides runtime platforms; SaaS provides complete applications.",
                tags=["cloud", "aws", "gcp", "azure", "serverless", "beginner"],
                views_count=1920,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="Deploying Modern APIs with Docker Containers & Kubernetes",
                subject="Cloud Computing",
                topic="Containerization",
                difficulty="Intermediate",
                resource_type="Article",
                description="Learn to dockerize FastAPI backends and manage replica pods, ingress routing, and health probes inside Kubernetes.",
                estimated_time_minutes=24,
                rating=4.9,
                url="https://smartlearn.edu/articles/docker-kubernetes-fastapi",
                content_text="Containerization packages application code and dependencies into portable images ensuring environmental parity.",
                tags=["cloud", "docker", "kubernetes", "containers", "intermediate"],
                views_count=1640,
                created_by=teacher_user.id
            ),

            # SDG 4 (Quality Education)
            models.Resource(
                title="UN SDG 4 Blueprint: Ensuring Inclusive & Equitable Quality Education",
                subject="SDG 4",
                topic="Educational Equity",
                difficulty="Beginner",
                resource_type="PDF",
                description="Official United Nations framework examining targets 4.1 through 4.7 to eliminate disparities in education and ensure lifelong learning.",
                estimated_time_minutes=25,
                rating=4.9,
                url="https://smartlearn.edu/docs/un-sdg4-framework.pdf",
                content_text="Target 4.4 specifically focuses on substantially increasing the number of youth and adults with relevant technical and vocational skills.",
                tags=["sdg 4", "quality education", "equity", "united nations", "lifelong learning"],
                views_count=2300,
                created_by=teacher_user.id
            ),
            models.Resource(
                title="How AI & Machine Learning Democratize Access to High-Quality Learning",
                subject="SDG 4",
                topic="AI in Education",
                difficulty="Beginner",
                resource_type="Article",
                description="Case studies showing how personalized recommendation algorithms prevent student dropout by tailoring content to individual learning speeds.",
                estimated_time_minutes=15,
                rating=4.9,
                url="https://smartlearn.edu/articles/ai-democratizing-education",
                content_text="Personalized AI education acts as an equitable 1-on-1 tutor, bridging gaps between underfunded schools and premier institutions.",
                tags=["sdg 4", "ai", "machine learning", "equity", "personalized learning"],
                views_count=2780,
                created_by=teacher_user.id
            )
        ]
        db.add_all(resources)
        db.commit()

        print("📝 Seeding Quizzes & Question Banks...")
        # Quiz 1: Python Data Structures & Arrays (Demonstrating weak topic diagnosis)
        quiz1 = models.Quiz(
            title="Python & Data Structures Mastery",
            subject="Machine Learning",
            topic="Python Arrays",
            difficulty="Beginner",
            description="Assess your grasp of Python array indexing, list slicing boundaries, iteration, and memory models.",
            time_limit_minutes=10,
            passing_score=70.0,
            created_by=teacher_user.id
        )
        db.add(quiz1)
        db.flush()

        quiz1_questions = [
            models.QuizQuestion(
                quiz_id=quiz1.id,
                question_text="In Python, if arr = [10, 20, 30, 40, 50], what is the result of arr[1:4]?",
                topic="Python Arrays",
                options=["[10, 20, 30]", "[20, 30, 40]", "[20, 30, 40, 50]", "[10, 20, 30, 40]"],
                correct_answer=1,  # [20, 30, 40]
                explanation="Python list slicing arr[start:stop] starts at index 1 (value 20) up to but NOT including index 4 (value 50)."
            ),
            models.QuizQuestion(
                quiz_id=quiz1.id,
                question_text="What happens when attempting to access arr[5] in a list with length 5 (e.g. arr = [1, 2, 3, 4, 5])?",
                topic="Python Arrays",
                options=["Returns None", "Returns 0", "Raises IndexError: list index out of range", "Returns the last item"],
                correct_answer=2,
                explanation="Python arrays are zero-indexed from 0 to len-1 (0 to 4). Index 5 is outside the bounds, raising an IndexError."
            ),
            models.QuizQuestion(
                quiz_id=quiz1.id,
                question_text="Which Python slice operation reverses a list or array in a single expression?",
                topic="Python Arrays",
                options=["arr.reverse()", "arr[::-1]", "arr[-1:0]", "arr[reverse]"],
                correct_answer=1,
                explanation="arr[::-1] uses a step value of -1 to traverse the entire list from right to left, returning a reversed copy."
            ),
            models.QuizQuestion(
                quiz_id=quiz1.id,
                question_text="What is the average time complexity of accessing an arbitrary element in a Python list by index (e.g. arr[i])?",
                topic="Python Arrays",
                options=["O(1) constant time", "O(n) linear time", "O(log n) logarithmic time", "O(n^2) quadratic time"],
                correct_answer=0,
                explanation="Python lists are backed by contiguous memory arrays of pointers, allowing direct O(1) random pointer arithmetic."
            ),
            models.QuizQuestion(
                quiz_id=quiz1.id,
                question_text="What is the key difference between arr.append([4, 5]) and arr.extend([4, 5]) on arr = [1, 2, 3]?",
                topic="Python Arrays",
                options=[
                    "append adds [4, 5] as a single nested list; extend unpacks both 4 and 5 into individual items",
                    "extend only works on sets; append works on lists",
                    "Both produce the exact same array [1, 2, 3, 4, 5]",
                    "extend creates a new array while append mutates in-place"
                ],
                correct_answer=0,
                explanation="append() inserts the parameter object as a single nested element ([1, 2, 3, [4, 5]]), while extend() iterates and appends each element ([1, 2, 3, 4, 5])."
            )
        ]
        db.add_all(quiz1_questions)

        # Quiz 2: Machine Learning Foundations
        quiz2 = models.Quiz(
            title="Machine Learning Foundations & Supervised Models",
            subject="Artificial Intelligence",
            topic="Machine Learning",
            difficulty="Beginner",
            description="Test your understanding of classification vs regression, model overfitting, and gradient descent.",
            time_limit_minutes=12,
            passing_score=70.0,
            created_by=teacher_user.id
        )
        db.add(quiz2)
        db.flush()

        quiz2_questions = [
            models.QuizQuestion(
                quiz_id=quiz2.id,
                question_text="Which problem is an example of Classification rather than Regression?",
                topic="Supervised Learning",
                options=["Predicting real estate sales price", "Predicting ambient temperature in Celsius", "Predicting whether an email is Spam or Ham", "Estimating annual GDP growth"],
                correct_answer=2,
                explanation="Spam vs Ham is discrete categorization (binary classification), whereas price and temperature are continuous values (regression)."
            ),
            models.QuizQuestion(
                quiz_id=quiz2.id,
                question_text="What is the primary indicator of an overfitted Machine Learning model?",
                topic="Model Evaluation",
                options=[
                    "High training error and high validation error",
                    "Extremely low training error but poor accuracy on unseen validation data",
                    "Fast training time on CPU",
                    "Low variance and high bias"
                ],
                correct_answer=1,
                explanation="Overfitting happens when a model memorizes training noise and fails to generalize to unseen test/validation sets."
            ),
            models.QuizQuestion(
                quiz_id=quiz2.id,
                question_text="In Gradient Descent optimization, what does the Learning Rate (alpha) parameter control?",
                topic="Gradient Descent",
                options=["Number of features in the dataset", "The step size taken along the negative gradient towards the minimum", "The batch size of the GPU", "The maximum tree depth"],
                correct_answer=1,
                explanation="The learning rate determines how large of a step the optimizer takes in parameter space to minimize the loss."
            )
        ]
        db.add_all(quiz2_questions)

        # Quiz 3: IoT Sensor Telemetry & Protocols
        quiz3 = models.Quiz(
            title="IoT Embedded Systems & Microcontrollers",
            subject="IoT",
            topic="Sensor Networks",
            difficulty="Beginner",
            description="Examine your knowledge of ESP32 GPIO, sensor interfacing, and MQTT pub/sub mechanisms.",
            time_limit_minutes=10,
            passing_score=70.0,
            created_by=teacher_user.id
        )
        db.add(quiz3)
        db.flush()

        quiz3_questions = [
            models.QuizQuestion(
                quiz_id=quiz3.id,
                question_text="Which sensor is commonly used in classrooms to measure both ambient temperature and relative humidity?",
                topic="Sensor Hardware",
                options=["DHT22 / SHT31", "HC-SR04 Ultrasonic", "BH1750", "MQ-135 Gas Sensor"],
                correct_answer=0,
                explanation="DHT22 and SHT31 are digital sensors measuring both temperature in Celsius and relative humidity percentage."
            ),
            models.QuizQuestion(
                quiz_id=quiz3.id,
                question_text="Why is the MQTT protocol preferred over HTTP in battery-operated IoT sensor nodes?",
                topic="IoT Protocols",
                options=[
                    "MQTT uses heavyweight XML payloads",
                    "MQTT requires high-bandwidth fiber connections",
                    "MQTT has minimal packet overhead (2-byte header) and efficient publish/subscribe architecture",
                    "MQTT only works on local networks"
                ],
                correct_answer=2,
                explanation="MQTT is lightweight with low packet header overhead, ideal for constrained devices with limited power and bandwidth."
            )
        ]
        db.add_all(quiz3_questions)
        db.commit()

        print("📊 Seeding Initial Student Quiz Attempt (triggering weak topic feedback loop)...")
        # Alex took Quiz 1 and struggled on Python Arrays, getting 60%
        # Question IDs: quiz1_questions[0], etc.
        alex_attempt = models.QuizAttempt(
            user_id=student_user.id,
            quiz_id=quiz1.id,
            score=60.0,
            total_questions=5,
            correct_count=3,
            answers_json={
                quiz1_questions[0].id: 1, # correct
                quiz1_questions[1].id: 0, # WRONG (chose Returns None instead of IndexError)
                quiz1_questions[2].id: 1, # correct
                quiz1_questions[3].id: 1, # WRONG (chose O(n) instead of O(1))
                quiz1_questions[4].id: 0  # correct
            },
            weak_topics_identified=["Python Arrays"],
            completed_at=datetime.utcnow() - timedelta(hours=3)
        )
        db.add(alex_attempt)

        # Log activities for Alex
        db.add(models.ActivityLog(
            user_id=student_user.id,
            activity_type="quiz_completed",
            description="Completed 'Python & Data Structures Mastery' (Score: 60%)",
            timestamp=datetime.utcnow() - timedelta(hours=3)
        ))
        db.add(models.ActivityLog(
            user_id=student_user.id,
            activity_type="course_enrolled",
            description="Enrolled in 'UN SDG 4: Technology & AI for Quality Education'",
            timestamp=datetime.utcnow() - timedelta(days=1)
        ))
        db.add(models.ActivityLog(
            user_id=student_user.id,
            activity_type="resource_viewed",
            description="Viewed 'Distributed Computing Primer: Hadoop Ecosystem & HDFS'",
            timestamp=datetime.utcnow() - timedelta(days=2)
        ))

        print("🌡️ Seeding IoT Classroom Telemetry...")
        classrooms = [
            ("Classroom 101 (AI Lecture Hall)", 22.8, 48.5, 520.0, 42.0, 34, 490.0, "Normal"),
            ("Lab 204 (Big Data & Cloud Lab)", 24.2, 54.0, 480.0, 58.5, 28, 620.0, "Normal"),
            ("IoT Systems Workshop Room", 27.4, 68.2, 390.0, 64.0, 19, 880.0, "Warning") # High temp and noise warning
        ]

        # Generate 15 historical points for each classroom
        for room, base_temp, base_hum, base_light, base_noise, base_occ, base_co2, base_stat in classrooms:
            for i in range(15, -1, -1):
                t_stamp = datetime.utcnow() - timedelta(minutes=i * 10)
                temp = round(base_temp + random.uniform(-0.8, 0.8), 1)
                hum = round(base_hum + random.uniform(-2.0, 2.0), 1)
                light = round(base_light + random.uniform(-20, 20), 1)
                noise = round(base_noise + random.uniform(-4.0, 4.0), 1)
                occ = max(0, base_occ + random.randint(-3, 3))
                co2 = round(base_co2 + random.uniform(-30, 30), 1)
                stat = "Warning" if temp > 26.5 or noise > 62 or co2 > 850 else "Normal"
                reading = models.IoTSensorReading(
                    classroom_name=room,
                    temperature=temp,
                    humidity=hum,
                    light_lux=light,
                    noise_db=noise,
                    occupancy_count=occ,
                    co2_ppm=co2,
                    status=stat,
                    timestamp=t_stamp
                )
                db.add(reading)

        db.commit()
        print("✅ Database seeding completed successfully!")
        print("--------------------------------------------------")
        print("Demo Accounts:")
        print("  - Student: student@smartlearn.edu / password123")
        print("  - Teacher: teacher@smartlearn.edu / password123")
        print("  - Admin:   admin@smartlearn.edu   / password123")
        print("--------------------------------------------------")

    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed()
