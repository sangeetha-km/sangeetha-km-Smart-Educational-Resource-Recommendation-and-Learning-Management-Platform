"""
SmartLearn Platform – Seed Data
================================
Populates the DB with:
 - 3 demo users (student / teacher / admin)
 - 4 courses (ML, Deep Learning, Data Science, Cloud) — each with 4-6 real YouTube modules
 - Module-level quizzes for each module (questions that gate completion)
 - Resource library (22 items)
 - Sample enrollment + initial ModuleProgress for the demo student
 - LearningEvent seed data (simulates real past activity)
"""

import random
from datetime import datetime, timedelta
from database import SessionLocal, engine, Base
import models
from auth_utils import get_password_hash

import sys
if sys.platform.startswith("win"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# ─────────────────────────────────────────────────────────────────────────────
# YouTube video catalogue — verified embeddable from freeCodeCamp / 3B1B / StatQuest
# ─────────────────────────────────────────────────────────────────────────────
YT = {
    # ML / Supervised Learning
    "statquest_ml_intro":        ("NWONeJKn6kc", 938),   # StatQuest: ML intro (~15 min)
    "statquest_linear_reg":      ("PaFPbb66DxQ", 1068),  # StatQuest: Linear Reg (~18 min)
    "statquest_logistic_reg":    ("yIYKR4sgzI8", 981),   # StatQuest: Logistic Reg (~16 min)
    "statquest_decision_tree":   ("_L39rN6gz7Y", 1143),  # StatQuest: Decision Trees (~19 min)
    "statquest_random_forest":   ("J4Wdy0Wc_xQ", 975),   # StatQuest: Random Forest (~16 min)
    "statquest_model_eval":      ("Kdsp6soqA7o", 762),   # StatQuest: Confusion Matrix (~13 min)
    # Deep Learning / Neural Networks
    "3b1b_nn_ch1":               ("aircAruvnKk", 1007),  # 3B1B: Neural Networks Ch1 (~17 min)
    "3b1b_nn_ch2":               ("IHZwWFHWa-w", 1231),  # 3B1B: Gradient Descent (~20 min)
    "3b1b_nn_ch3":               ("Ilg3gGewQ5U", 1339),  # 3B1B: Backpropagation (~22 min)
    "3b1b_cnn":                  ("KuXjwB4LzSA", 1067),  # 3B1B: Convolutions (~18 min)
    "freecodecamp_dl":           ("VyWAvY2CF9c", 3600),  # fCC: Deep Learning Full (~60 min, sample)
    "statquest_pca":             ("FgakZw6K1QQ", 1261),  # StatQuest: PCA (~21 min)
    # Data Science / Python
    "cs50_python_intro":         ("OvKCESUCWII", 4500),  # CS50P Lecture 0 (~75 min)
    "freecodecamp_pandas":       ("vmEHCJofvqE", 3840),  # fCC: Pandas full (~64 min)
    "statquest_clustering":      ("4b5d3muPQmA", 853),   # StatQuest: K-Means (~14 min)
    "khan_stats":                ("uhxtUt_-GyM", 720),   # Khan: Stats intro (~12 min)
    "freecodecamp_matplotlib":   ("3Xc3CA655Y4", 3600),  # fCC: Matplotlib full (~60 min)
    # Cloud Computing
    "freecodecamp_cloud":        ("M988_fsOSWo", 3600),  # fCC: Cloud fundamentals (~60 min)
    "freecodecamp_docker":       ("fqMOX6JJhGo", 7140),  # fCC: Docker full course (~119 min)
    "freecodecamp_kubernetes":   ("X48VuDVv0do", 13800), # fCC: Kubernetes full (~230 min)
    "freecodecamp_aws":          ("SOTamWNgDKc", 4800),  # fCC: AWS Cloud (~80 min)
    "freecodecamp_ci_cd":        ("R8_veQiYBjI", 3600),  # fCC: CI/CD (~60 min)
}


def seed():
    print("[INFO] Dropping and recreating all tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # ── USERS ──────────────────────────────────────────────────────────
        print("👤 Seeding users...")
        pwd = get_password_hash("password123")

        student = models.User(
            email="student@smartlearn.edu", hashed_password=pwd,
            full_name="Alex Rivera", role="student",
            avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
            bio="Computer Science undergrad passionate about AI and Data Science."
        )
        teacher = models.User(
            email="teacher@smartlearn.edu", hashed_password=pwd,
            full_name="Dr. Elena Vance", role="teacher",
            avatar="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200",
            bio="Professor of Data Science & Machine Learning, 12+ years teaching."
        )
        admin = models.User(
            email="admin@smartlearn.edu", hashed_password=pwd,
            full_name="Sarah Connor", role="admin",
            avatar="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200",
            bio="System Administrator & Educational Technology Lead."
        )
        db.add_all([student, teacher, admin])
        db.flush()

        # Extra students for institutional analytics
        extra_names = [
            ("Marcus Chen", "marcus@smartlearn.edu", "Beginner", ["Python Loops"], ["HTML"]),
            ("Priya Sharma", "priya@smartlearn.edu", "Intermediate", ["Backpropagation"], ["Pandas"]),
            ("Liam Davis", "liam@smartlearn.edu", "Beginner", ["Linear Algebra"], ["Python Basics"]),
            ("Sophia Rodriguez", "sophia@smartlearn.edu", "Advanced", [], ["Neural Networks", "Docker"]),
        ]
        extra_users = []
        for name, email, skill, weaks, strongs in extra_names:
            u = models.User(
                email=email, hashed_password=pwd, full_name=name, role="student",
                avatar=f"https://api.dicebear.com/7.x/avataaars/svg?seed={name.replace(' ','')}"
            )
            db.add(u)
            db.flush()
            db.add(models.StudentProfile(
                user_id=u.id, skill_level=skill, weak_topics=weaks, strong_topics=strongs,
                interests=["Machine Learning", "Data Science"],
                total_study_minutes=random.randint(60, 480),
                learning_streak_days=random.randint(1, 10)
            ))
            extra_users.append(u)

        db.commit()

        # Student profile for Alex
        alex_profile = models.StudentProfile(
            user_id=student.id,
            interests=["Machine Learning", "Python Programming", "Data Science"],
            skill_level="Beginner",
            weak_topics=[],    # computed fresh from real events
            strong_topics=[],
            total_study_minutes=0,
            learning_streak_days=0
        )
        db.add(alex_profile)
        db.commit()

        # ── QUIZZES (module-level) ─────────────────────────────────────────
        print("📝 Seeding module quizzes...")

        def make_quiz(title, subject, topic, difficulty, desc, questions_data):
            q = models.Quiz(
                title=title, subject=subject, topic=topic,
                difficulty=difficulty, description=desc,
                time_limit_minutes=8, passing_score=60.0,
                created_by=teacher.id
            )
            db.add(q)
            db.flush()
            for qt, opts, correct, expl in questions_data:
                db.add(models.QuizQuestion(
                    quiz_id=q.id, question_text=qt, topic=topic,
                    options=opts, correct_answer=correct, explanation=expl
                ))
            db.flush()
            return q

        # ML Module quizzes
        qml1 = make_quiz("ML Intro Quiz", "Machine Learning", "Machine Learning Fundamentals", "Beginner",
            "Test your understanding of what Machine Learning is and when to use it.",
            [
                ("What is Machine Learning?",
                 ["A programming language", "A system that learns patterns from data", "A database system", "A type of hardware"],
                 1, "ML is the study of algorithms that learn from data to make predictions without explicit programming."),
                ("Which paradigm lets a model learn from labeled data?",
                 ["Unsupervised Learning", "Reinforcement Learning", "Supervised Learning", "Transfer Learning"],
                 2, "Supervised learning uses labeled (input, output) pairs to train a model."),
                ("What is a training set?",
                 ["Data used to evaluate final model", "Data used to tune hyperparameters", "Data the model learns from", "Data withheld from the model"],
                 2, "The training set is the data used to fit/learn the model parameters."),
            ]
        )
        qml2 = make_quiz("Linear Regression Quiz", "Machine Learning", "Linear Regression", "Beginner",
            "Assess understanding of linear regression, cost functions, and MSE.",
            [
                ("What does linear regression predict?",
                 ["A probability between 0 and 1", "A categorical class label", "A continuous numerical value", "A cluster assignment"],
                 2, "Linear regression predicts a continuous value by fitting a linear equation to data."),
                ("What is the purpose of the cost function in regression?",
                 ["To generate new data", "To measure how wrong the model's predictions are", "To normalize features", "To split the dataset"],
                 1, "The cost function (e.g., MSE) quantifies the difference between predictions and actual values."),
                ("What does a coefficient of R²=1.0 mean?",
                 ["The model is overfit", "The model explains 100% of variance in the data", "The model has zero variance", "The model predicts the mean"],
                 1, "R²=1.0 means the model perfectly explains all variance in the target variable."),
            ]
        )
        qml3 = make_quiz("Logistic Regression Quiz", "Machine Learning", "Logistic Regression", "Beginner",
            "Test knowledge of classification, sigmoid, and probability outputs.",
            [
                ("What does the sigmoid function output?",
                 ["Any real number", "An integer class label", "A value between 0 and 1", "A negative number"],
                 2, "The sigmoid maps any real value to (0,1), interpretable as a probability."),
                ("Logistic Regression is used for:",
                 ["Regression tasks only", "Classification tasks", "Clustering tasks", "Dimensionality reduction"],
                 1, "Despite the name, Logistic Regression is a classification algorithm."),
                ("In binary classification, a threshold of 0.5 means:",
                 ["Output>0.5 is class 0", "Output>0.5 is class 1", "Output=0.5 is always wrong", "The model never predicts class 1"],
                 1, "A common decision threshold: if sigmoid output > 0.5, predict positive class."),
            ]
        )
        qml4 = make_quiz("Decision Trees Quiz", "Machine Learning", "Decision Trees", "Beginner",
            "Test understanding of tree splitting criteria and depth control.",
            [
                ("What criterion do decision trees use to split nodes?",
                 ["Mean Squared Error only", "Information Gain or Gini Impurity", "Euclidean Distance", "Cosine Similarity"],
                 1, "Decision trees use Information Gain (entropy-based) or Gini Impurity to find the best splits."),
                ("What is the risk of a very deep decision tree?",
                 ["Underfitting", "Overfitting the training data", "Too few splits", "Wrong class labels"],
                 1, "Deep trees memorize training data (overfitting) and fail on unseen data."),
                ("What is pruning in decision trees?",
                 ["Adding more nodes", "Removing nodes to reduce overfitting", "Splitting the tree in two", "Normalizing node values"],
                 1, "Pruning reduces tree depth/complexity to improve generalization."),
            ]
        )
        qml5 = make_quiz("Random Forests Quiz", "Machine Learning", "Random Forests", "Intermediate",
            "Test knowledge of ensemble learning and random feature selection.",
            [
                ("Random Forests are an example of:",
                 ["A single decision tree", "Bagging ensemble method", "Boosting ensemble method", "Dimensionality reduction"],
                 1, "Random Forests use bagging — training many trees on random data subsets and averaging."),
                ("What is feature bagging in Random Forests?",
                 ["Removing all features", "Using only one feature", "Using a random subset of features per split", "Normalizing features"],
                 2, "At each split, only a random subset of features is considered, increasing diversity."),
                ("Why do Random Forests reduce overfitting?",
                 ["They use fewer trees", "They aggregate many diverse trees, reducing variance", "They use linear regression", "They have no hyperparameters"],
                 1, "Aggregating many decorrelated trees averages out individual overfitting."),
            ]
        )
        qml6 = make_quiz("Model Evaluation Quiz", "Machine Learning", "Model Evaluation", "Beginner",
            "Test understanding of classification metrics and cross-validation.",
            [
                ("What does a confusion matrix show?",
                 ["Training loss over time", "True vs. Predicted class counts", "Feature importance", "Hyperparameter grid"],
                 1, "A confusion matrix shows TP, FP, TN, FN counts for a classification model."),
                ("F1-Score is the harmonic mean of:",
                 ["Accuracy and Recall", "Precision and Recall", "Precision and Specificity", "Loss and Accuracy"],
                 1, "F1 = 2*(Precision*Recall)/(Precision+Recall), balancing both metrics."),
                ("When is accuracy a misleading metric?",
                 ["When classes are balanced", "When the dataset is large", "When classes are highly imbalanced", "When using regression"],
                 2, "With 99% negative class, a model predicting all negative achieves 99% accuracy but is useless."),
            ]
        )

        # Deep Learning quizzes
        qdl1 = make_quiz("Neural Networks Basics Quiz", "Deep Learning", "Neural Networks", "Intermediate",
            "Test knowledge of perceptrons, activation functions, and layers.",
            [
                ("What is a perceptron?",
                 ["A convolutional layer", "The simplest artificial neuron computing a weighted sum", "A recurrent cell", "A normalization layer"],
                 1, "A perceptron computes a weighted sum of inputs and passes through an activation function."),
                ("Which activation function outputs values between -1 and 1?",
                 ["ReLU", "Sigmoid", "Tanh", "Softmax"],
                 2, "Tanh maps inputs to (-1, 1), centered at zero."),
                ("What is the role of a hidden layer?",
                 ["To receive input features", "To learn intermediate representations", "To output final predictions", "To normalize input"],
                 1, "Hidden layers learn increasingly abstract feature representations."),
            ]
        )
        qdl2 = make_quiz("Gradient Descent Quiz", "Deep Learning", "Gradient Descent", "Intermediate",
            "Test understanding of optimization, learning rate, and loss minimization.",
            [
                ("What does gradient descent minimize?",
                 ["Accuracy", "The loss/cost function", "The number of parameters", "The learning rate"],
                 1, "Gradient descent updates weights in the direction that minimizes the loss function."),
                ("A learning rate that is too large will cause:",
                 ["Convergence to a good minimum", "Oscillation or divergence", "Underfitting", "Faster accurate training"],
                 1, "Too large a learning rate causes updates to overshoot the minimum."),
                ("What is mini-batch gradient descent?",
                 ["Using the entire dataset per update", "Using one sample per update", "Using a small random subset per update", "Using random forests"],
                 2, "Mini-batch uses a subset (e.g., 32-256 samples) per gradient update, balancing speed and stability."),
            ]
        )
        qdl3 = make_quiz("Backpropagation Quiz", "Deep Learning", "Backpropagation", "Intermediate",
            "Test knowledge of chain rule and gradient flow in neural networks.",
            [
                ("Backpropagation uses the chain rule to compute:",
                 ["Predictions", "Gradients of the loss with respect to each weight", "Class probabilities", "Input features"],
                 1, "Backprop applies the chain rule to propagate error gradients backward through layers."),
                ("The vanishing gradient problem occurs because:",
                 ["Weights are too large", "Gradients become extremely small deep in the network", "The learning rate is too high", "The dataset is too small"],
                 1, "Saturating activations (sigmoid/tanh) squash gradients, making early layers learn very slowly."),
                ("Which activation function helps address vanishing gradients?",
                 ["Sigmoid", "Tanh", "ReLU", "Softmax"],
                 2, "ReLU (max(0,x)) has a constant gradient for positive inputs, preventing gradient vanishing."),
            ]
        )
        qdl4 = make_quiz("Convolutional Networks Quiz", "Deep Learning", "Computer Vision", "Intermediate",
            "Test understanding of convolutions, pooling, and CNNs for image tasks.",
            [
                ("What does a convolution filter detect in an image?",
                 ["Color values", "Local spatial patterns like edges and textures", "Global statistics", "Audio frequencies"],
                 1, "Filters (kernels) slide over the image detecting local patterns like edges, corners, etc."),
                ("Max pooling is used to:",
                 ["Increase image resolution", "Reduce spatial dimensions and extract dominant features", "Normalize pixel values", "Classify images directly"],
                 1, "Max pooling downsamples feature maps by taking the maximum value in each region."),
                ("What is a feature map?",
                 ["The input image", "The output of applying a filter to an input", "The final class probability", "The training loss curve"],
                 1, "A feature map is the result of convolving a filter across the input, showing where patterns activate."),
            ]
        )

        # Data Science quizzes
        qds1 = make_quiz("Python & Data Structures Quiz", "Data Science", "Python Programming", "Beginner",
            "Test Python list, indexing, and comprehension knowledge.",
            [
                ("If arr = [10,20,30,40,50], what does arr[1:4] return?",
                 ["[10,20,30]", "[20,30,40]", "[20,30,40,50]", "[10,20,30,40]"],
                 1, "Python slice arr[1:4] starts at index 1 (inclusive) and stops at 4 (exclusive)."),
                ("What does arr[::-1] return for arr=[1,2,3]?",
                 ["[1,2,3]", "[3,2,1]", "None", "[2,1]"],
                 1, "arr[::-1] reverses the list using step=-1."),
                ("append([4,5]) vs extend([4,5]) on arr=[1,2,3]:",
                 ["append adds [4,5] as nested list; extend adds 4,5 individually", "Both produce [1,2,3,4,5]", "extend creates a new list", "append is faster"],
                 0, "append() inserts the argument as a single element (possibly nested). extend() iterates and adds each item."),
            ]
        )
        qds2 = make_quiz("Pandas & Data Analysis Quiz", "Data Science", "Data Analysis", "Beginner",
            "Test knowledge of Pandas DataFrames and data cleaning.",
            [
                ("How do you read a CSV file in Pandas?",
                 ["pd.load_csv()", "pd.read_csv()", "pd.import_csv()", "pd.open_csv()"],
                 1, "pd.read_csv('filename.csv') is the standard way to load CSV data into a DataFrame."),
                ("What does df.dropna() do?",
                 ["Drops all columns", "Removes rows with missing values", "Fills NaN with zeros", "Sorts the dataframe"],
                 1, "dropna() removes rows (or columns) containing NaN/None values."),
                ("How do you select a specific column 'age' from DataFrame df?",
                 ["df.age()", "df['age']", "df.select('age')", "df.col('age')"],
                 1, "DataFrame columns are accessed via df['column_name'] or df.column_name."),
            ]
        )
        qds3 = make_quiz("K-Means Clustering Quiz", "Data Science", "Unsupervised Learning", "Intermediate",
            "Test knowledge of K-Means clustering algorithm.",
            [
                ("K-Means is an example of:",
                 ["Supervised learning", "Unsupervised learning", "Reinforcement learning", "Semi-supervised learning"],
                 1, "K-Means groups unlabeled data into K clusters without using labels."),
                ("How does K-Means assign data points to clusters?",
                 ["By random assignment", "By assigning to the nearest centroid", "By majority vote", "By decision tree splits"],
                 1, "Each point is assigned to the cluster whose centroid is closest (Euclidean distance)."),
                ("What is the elbow method used for in K-Means?",
                 ["Choosing the number of clusters K", "Initializing centroids", "Normalizing data", "Evaluating accuracy"],
                 0, "The elbow method plots inertia vs K; the 'elbow' point suggests the optimal number of clusters."),
            ]
        )

        # Cloud quizzes
        qcl1 = make_quiz("Cloud Fundamentals Quiz", "Cloud Computing", "Cloud Architecture", "Beginner",
            "Test understanding of cloud service models and deployment.",
            [
                ("What is IaaS?",
                 ["Software delivered over the internet", "Virtual machines and storage on-demand", "A managed application platform", "A containerization tool"],
                 1, "IaaS provides virtualized compute, storage, and networking infrastructure on-demand."),
                ("SaaS stands for:",
                 ["Storage as a Service", "Software as a Service", "Server as a Service", "Security as a Service"],
                 1, "SaaS delivers fully managed software applications over the internet (e.g., Gmail, Salesforce)."),
                ("What is a major benefit of cloud computing?",
                 ["Fixed hardware costs", "Elastic scaling and pay-per-use pricing", "No internet required", "Single geographic region"],
                 1, "Cloud computing allows on-demand scaling up or down, paying only for what you use."),
            ]
        )
        qcl2 = make_quiz("Docker Containers Quiz", "Cloud Computing", "Containerization", "Intermediate",
            "Test understanding of Docker containers, images, and Dockerfiles.",
            [
                ("What is a Docker image?",
                 ["A running container", "A read-only template used to create containers", "A virtual machine", "A cloud storage bucket"],
                 1, "A Docker image is a read-only, layered template. Containers are running instances of images."),
                ("What command runs a Docker container from an image?",
                 ["docker build", "docker run", "docker push", "docker exec"],
                 1, "'docker run <image>' creates and starts a container from the specified image."),
                ("What is the purpose of a Dockerfile?",
                 ["To store data", "To define how to build a Docker image", "To configure the network", "To monitor containers"],
                 1, "A Dockerfile is a script with instructions to build a Docker image layer by layer."),
            ]
        )
        qcl3 = make_quiz("Kubernetes Orchestration Quiz", "Cloud Computing", "Kubernetes", "Advanced",
            "Test knowledge of Kubernetes pods, deployments, and services.",
            [
                ("What is a Kubernetes Pod?",
                 ["A cluster of nodes", "The smallest deployable unit, containing one or more containers", "A load balancer", "A persistent volume"],
                 1, "A Pod is the basic unit in Kubernetes, encapsulating one or more tightly coupled containers."),
                ("What does a Kubernetes Deployment manage?",
                 ["Persistent storage", "Replica sets and rolling updates of Pods", "Network policies", "Service discovery"],
                 1, "Deployments declaratively manage replica sets, enabling rolling updates and rollbacks."),
                ("What is a Kubernetes Service?",
                 ["A database connection", "A stable network endpoint that routes traffic to Pods", "A storage class", "A configuration file"],
                 1, "Services provide stable DNS names and load balancing across a set of Pods."),
            ]
        )

        db.commit()
        print("  ✅ Quizzes committed")

        # ── COURSES WITH MODULES ───────────────────────────────────────────
        print("📚 Seeding courses and modules...")

        def add_course(title, desc, category, difficulty, thumb, hours, modules_data):
            c = models.Course(
                title=title, description=desc, category=category,
                difficulty=difficulty, thumbnail=thumb, instructor_id=teacher.id,
                estimated_hours=hours, modules_count=len(modules_data)
            )
            db.add(c)
            db.flush()
            for idx, (mtitle, mdesc, vid_key, quiz_obj) in enumerate(modules_data):
                vid_id, duration = YT[vid_key]
                m = models.CourseModule(
                    course_id=c.id, order_index=idx,
                    title=mtitle, description=mdesc,
                    youtube_video_id=vid_id, duration_seconds=duration,
                    quiz_id=quiz_obj.id if quiz_obj else None
                )
                db.add(m)
            db.flush()
            return c

        course_ml = add_course(
            "Machine Learning Foundations & Supervised Algorithms",
            "Master linear regression, logistic regression, decision trees, random forests, and model evaluation with hands-on Scikit-Learn labs.",
            "Machine Learning", "Beginner",
            "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800",
            14.0,
            [
                ("Introduction to Machine Learning",
                 "What is ML? Types of learning (supervised, unsupervised, reinforcement). Real-world use cases.",
                 "statquest_ml_intro", qml1),
                ("Linear Regression",
                 "Fitting a line to data. MSE cost function, gradient descent, R² metric.",
                 "statquest_linear_reg", qml2),
                ("Logistic Regression & Classification",
                 "Sigmoid function, binary classification, decision boundary, cross-entropy loss.",
                 "statquest_logistic_reg", qml3),
                ("Decision Trees",
                 "Gini impurity, information gain, tree splitting, pruning, pros/cons.",
                 "statquest_decision_tree", qml4),
                ("Random Forests & Ensemble Methods",
                 "Bagging, feature randomization, voting, OOB error estimation.",
                 "statquest_random_forest", qml5),
                ("Model Evaluation & Metrics",
                 "Confusion matrix, precision, recall, F1-score, ROC-AUC, cross-validation.",
                 "statquest_model_eval", qml6),
            ]
        )

        course_dl = add_course(
            "Deep Learning & Neural Network Architectures",
            "Understand perceptrons, backpropagation, convolutional networks, and transformers for real-world computer vision and NLP.",
            "Artificial Intelligence", "Intermediate",
            "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800",
            20.0,
            [
                ("Neural Networks & Perceptrons",
                 "What is a neural network? Neurons, layers, activation functions, forward pass.",
                 "3b1b_nn_ch1", qdl1),
                ("Gradient Descent & Optimization",
                 "Loss functions, learning rate, SGD, mini-batch gradient descent, momentum.",
                 "3b1b_nn_ch2", qdl2),
                ("Backpropagation Explained",
                 "Chain rule, computing gradients layer by layer, vanishing gradient problem.",
                 "3b1b_nn_ch3", qdl3),
                ("Convolutional Neural Networks",
                 "Convolution filters, pooling layers, feature maps, ResNet architecture.",
                 "3b1b_cnn", qdl4),
            ]
        )

        course_ds = add_course(
            "Data Science with Python & Pandas",
            "Master Python for data analysis: Pandas, NumPy, Matplotlib, and K-Means clustering on real datasets.",
            "Data Science", "Beginner",
            "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
            16.0,
            [
                ("Python Programming Fundamentals",
                 "Variables, lists, loops, functions. CS50P-style hands-on coding from scratch.",
                 "cs50_python_intro", qds1),
                ("Data Analysis with Pandas",
                 "DataFrames, Series, read_csv, groupby, merge, handling missing values.",
                 "freecodecamp_pandas", qds2),
                ("Unsupervised Learning & K-Means Clustering",
                 "Clustering concepts, centroid algorithm, elbow method, real dataset walkthrough.",
                 "statquest_clustering", qds3),
            ]
        )

        course_cloud = add_course(
            "Cloud Computing & Microservices Architecture",
            "Deploy containerized services using Docker, Kubernetes, and serverless architectures on modern cloud platforms.",
            "Cloud Computing", "Intermediate",
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800",
            16.0,
            [
                ("Cloud Fundamentals: IaaS, PaaS, SaaS",
                 "Cloud service models, deployment types (public, private, hybrid), major providers.",
                 "freecodecamp_cloud", qcl1),
                ("Docker Containers & Dockerfiles",
                 "Images, containers, Dockerfile, docker run, docker-compose, layer caching.",
                 "freecodecamp_docker", qcl2),
                ("Kubernetes Orchestration",
                 "Pods, Deployments, Services, ConfigMaps, Ingress, scaling, rolling updates.",
                 "freecodecamp_kubernetes", qcl3),
            ]
        )

        db.commit()
        print("  ✅ Courses and modules committed")

        # ── ENROLL ALEX IN ML + DS COURSES + create ModuleProgress ──────────
        print("🎓 Enrolling Alex and seeding module progress...")

        def enroll_with_progress(user_id, course, completed_module_count):
            """Enroll a user, create ModuleProgress for each module, mark first N as completed."""
            enr = models.CourseEnrollment(
                user_id=user_id, course_id=course.id,
                status="in_progress",
                progress_percent=0.0
            )
            db.add(enr)
            db.flush()

            modules = db.query(models.CourseModule).filter(
                models.CourseModule.course_id == course.id
            ).order_by(models.CourseModule.order_index).all()

            completed = 0
            now = datetime.utcnow()
            for i, mod in enumerate(modules):
                is_done = i < completed_module_count
                is_unlocked = i <= completed_module_count  # next one is unlocked
                mp = models.ModuleProgress(
                    user_id=user_id,
                    module_id=mod.id,
                    course_id=course.id,
                    watch_seconds=mod.duration_seconds if is_done else 0,
                    video_completed=is_done,
                    quiz_passed=is_done,
                    quiz_score=85.0 if is_done else None,
                    completed=is_done,
                    completed_at=now - timedelta(days=(completed_module_count - i)) if is_done else None,
                    unlocked_at=now - timedelta(days=completed_module_count - i)
                )
                db.add(mp)
                if is_done:
                    completed += 1
            db.flush()

            # Compute real progress %
            total = len(modules)
            pct = round((completed / total) * 100, 1) if total > 0 else 0.0
            enr.progress_percent = pct
            if pct >= 100:
                enr.status = "completed"
            db.add(enr)
            return enr, modules, completed

        enr_ml, ml_modules, ml_done = enroll_with_progress(student.id, course_ml, 2)  # 2 of 6 done
        enr_ds, ds_modules, ds_done = enroll_with_progress(student.id, course_ds, 1)  # 1 of 3 done

        db.commit()

        # ── LEARNING EVENTS (seed past activity for real analytics) ───────
        print("📊 Seeding learning events for real analytics...")
        now = datetime.utcnow()

        def log_event(user_id, etype, value=None, course_id=None, module_id=None,
                      resource_id=None, meta=None, days_ago=0, hours_ago=0):
            ts = now - timedelta(days=days_ago, hours=hours_ago)
            db.add(models.LearningEvent(
                user_id=user_id, event_type=etype, value=value,
                course_id=course_id, module_id=module_id,
                resource_id=resource_id, metadata_json=meta,
                timestamp=ts
            ))

        # Simulate Alex completing module 0 and 1 of ML course over past days
        for mi, (mod, days_ago) in enumerate(zip(ml_modules[:2], [5, 3])):
            # Heartbeats during video (one per 10s = 60 per video ~10min)
            beats = min(int(mod.duration_seconds / 10), 80)
            for b in range(beats):
                log_event(student.id, "video_heartbeat", value=10.0,
                          course_id=course_ml.id, module_id=mod.id,
                          days_ago=days_ago, hours_ago=random.uniform(0, 2))
            log_event(student.id, "video_complete", value=1.0,
                      course_id=course_ml.id, module_id=mod.id, days_ago=days_ago)
            log_event(student.id, "quiz_attempt", value=85.0,
                      course_id=course_ml.id, module_id=mod.id,
                      meta={"topic": mod.title, "passed": True}, days_ago=days_ago)
            log_event(student.id, "module_complete", value=1.0,
                      course_id=course_ml.id, module_id=mod.id, days_ago=days_ago)

        # Simulate DS course module 0
        mod_ds0 = ds_modules[0]
        beats_ds = min(int(mod_ds0.duration_seconds / 10), 60)
        for b in range(beats_ds):
            log_event(student.id, "video_heartbeat", value=10.0,
                      course_id=course_ds.id, module_id=mod_ds0.id,
                      days_ago=1, hours_ago=random.uniform(0, 3))
        log_event(student.id, "video_complete", value=1.0,
                  course_id=course_ds.id, module_id=mod_ds0.id, days_ago=1)
        log_event(student.id, "quiz_attempt", value=75.0,
                  course_id=course_ds.id, module_id=mod_ds0.id,
                  meta={"topic": "Python Programming", "passed": True}, days_ago=1)
        log_event(student.id, "module_complete", value=1.0,
                  course_id=course_ds.id, module_id=mod_ds0.id, days_ago=1)

        # Enrollments
        log_event(student.id, "course_enroll", course_id=course_ml.id, days_ago=6)
        log_event(student.id, "course_enroll", course_id=course_ds.id, days_ago=2)

        # A failed quiz attempt (for weak topic tracking)
        log_event(student.id, "quiz_attempt", value=50.0,
                  course_id=course_ml.id, module_id=ml_modules[2].id,
                  meta={"topic": "Logistic Regression", "passed": False}, days_ago=4)

        db.commit()

        # ── UPDATE PROFILE FROM EVENTS ─────────────────────────────────────
        # Compute total study minutes from heartbeat events
        heartbeats = db.query(models.LearningEvent).filter(
            models.LearningEvent.user_id == student.id,
            models.LearningEvent.event_type == "video_heartbeat"
        ).all()
        total_watch_secs = sum(e.value for e in heartbeats if e.value)
        alex_profile.total_study_minutes = int(total_watch_secs // 60)

        # Compute streak from event days
        event_days = set()
        all_events = db.query(models.LearningEvent).filter(
            models.LearningEvent.user_id == student.id
        ).all()
        for ev in all_events:
            event_days.add(ev.timestamp.date())
        today = now.date()
        streak = 0
        check = today
        while check in event_days:
            streak += 1
            check -= timedelta(days=1)
        alex_profile.learning_streak_days = streak

        # Weak topics from failed quiz attempts (< 60%)
        failed = [e for e in all_events if e.event_type == "quiz_attempt"
                  and e.value is not None and e.value < 60.0 and e.metadata_json]
        weak = list(set(e.metadata_json.get("topic","") for e in failed if e.metadata_json.get("topic")))
        alex_profile.weak_topics = weak

        # Strong topics from passed quiz attempts (>= 80%)
        passed_q = [e for e in all_events if e.event_type == "quiz_attempt"
                    and e.value is not None and e.value >= 80.0 and e.metadata_json]
        strong = list(set(e.metadata_json.get("topic","") for e in passed_q if e.metadata_json.get("topic")))
        alex_profile.strong_topics = strong

        db.add(alex_profile)
        db.commit()

        # Also seed a QuizAttempt row so Analytics works (links to standalone quiz history)
        quiz_python = qds1
        attempt = models.QuizAttempt(
            user_id=student.id, quiz_id=quiz_python.id, module_id=ds_modules[0].id,
            score=75.0, total_questions=3, correct_count=2,
            answers_json={},
            weak_topics_identified=[],
            completed_at=now - timedelta(days=1)
        )
        db.add(attempt)

        attempt2 = models.QuizAttempt(
            user_id=student.id, quiz_id=qml1.id, module_id=ml_modules[0].id,
            score=85.0, total_questions=3, correct_count=3,
            answers_json={},
            weak_topics_identified=[],
            completed_at=now - timedelta(days=5)
        )
        db.add(attempt2)

        attempt3 = models.QuizAttempt(
            user_id=student.id, quiz_id=qml2.id, module_id=ml_modules[1].id,
            score=85.0, total_questions=3, correct_count=3,
            answers_json={},
            weak_topics_identified=[],
            completed_at=now - timedelta(days=3)
        )
        db.add(attempt3)

        attempt4 = models.QuizAttempt(
            user_id=student.id, quiz_id=qml3.id, module_id=ml_modules[2].id,
            score=50.0, total_questions=3, correct_count=1,
            answers_json={},
            weak_topics_identified=["Logistic Regression"],
            completed_at=now - timedelta(days=4)
        )
        db.add(attempt4)

        # Activity logs from events
        db.add(models.ActivityLog(user_id=student.id, activity_type="course_enrolled",
            description="Enrolled in 'Machine Learning Foundations'",
            timestamp=now - timedelta(days=6)))
        db.add(models.ActivityLog(user_id=student.id, activity_type="module_completed",
            description="Completed 'Introduction to Machine Learning'",
            timestamp=now - timedelta(days=5)))
        db.add(models.ActivityLog(user_id=student.id, activity_type="module_completed",
            description="Completed 'Linear Regression'",
            timestamp=now - timedelta(days=3)))
        db.add(models.ActivityLog(user_id=student.id, activity_type="course_enrolled",
            description="Enrolled in 'Data Science with Python & Pandas'",
            timestamp=now - timedelta(days=2)))
        db.add(models.ActivityLog(user_id=student.id, activity_type="module_completed",
            description="Completed 'Python Programming Fundamentals'",
            timestamp=now - timedelta(days=1)))

        db.commit()

        # ── RESOURCE LIBRARY ──────────────────────────────────────────────
        print("📖 Seeding resource library...")
        resources = [
            ("Beginner Guide: Python Lists & Arrays", "Machine Learning", "Python Programming",
             "Beginner", "Video", "Complete walkthrough of list creation, indexing, slicing, and mutating arrays.",
             15, 4.9, "https://youtu.be/W8KRzm-HUcc", 1420,
             ["python", "lists", "arrays", "beginner"]),
            ("StatQuest: Linear Regression Clearly Explained", "Machine Learning", "Linear Regression",
             "Beginner", "Video", "Visual walkthrough of slope, intercept, R², p-values and least squares fitting.",
             18, 4.9, "https://youtu.be/PaFPbb66DxQ", 3200,
             ["machine learning", "regression", "statistics", "beginner"]),
            ("3Blue1Brown: Neural Networks Visualized", "Artificial Intelligence", "Neural Networks",
             "Intermediate", "Video", "Beautiful animated introduction to neural networks, weights, and activation functions.",
             17, 5.0, "https://youtu.be/aircAruvnKk", 4100,
             ["ai", "neural networks", "deep learning", "3blue1brown"]),
            ("StatQuest: Decision Trees Step by Step", "Machine Learning", "Decision Trees",
             "Beginner", "Video", "How decision trees split data using Gini impurity and information gain.",
             19, 4.8, "https://youtu.be/_L39rN6gz7Y", 2800,
             ["machine learning", "decision trees", "classification", "beginner"]),
            ("Pandas DataFrame Cheatsheet", "Data Science", "Data Analysis",
             "Beginner", "PDF", "Quick reference for Pandas: read_csv, groupby, merge, pivot tables, and cleaning.",
             10, 4.9, "https://pandas.pydata.org/Pandas_Cheat_Sheet.pdf", 5600,
             ["python", "pandas", "data science", "cheatsheet"]),
            ("Backpropagation Intuition (3B1B)", "Artificial Intelligence", "Backpropagation",
             "Intermediate", "Video", "Chain rule applied to neural networks — gradient flow explained visually.",
             22, 4.9, "https://youtu.be/Ilg3gGewQ5U", 3900,
             ["ai", "backpropagation", "gradient descent", "deep learning"]),
            ("CS50 Python: Lists & Loops", "Data Science", "Python Programming",
             "Beginner", "Video", "Harvard CS50P lecture covering Python lists, loops, and functions.",
             40, 4.8, "https://youtu.be/OvKCESUCWII", 2100,
             ["python", "cs50", "beginner", "lists", "loops"]),
            ("Docker Full Course (freeCodeCamp)", "Cloud Computing", "Containerization",
             "Intermediate", "Video", "Complete Docker tutorial: images, containers, volumes, networking, compose.",
             119, 4.9, "https://youtu.be/fqMOX6JJhGo", 1800,
             ["docker", "containers", "devops", "cloud"]),
            ("Model Evaluation: Precision, Recall & F1", "Machine Learning", "Model Evaluation",
             "Beginner", "Article", "Clear explanation of confusion matrices, precision, recall, and when each metric matters.",
             12, 4.8, "https://scikit-learn.org/stable/modules/model_evaluation.html", 2300,
             ["machine learning", "evaluation", "metrics", "precision", "recall"]),
            ("K-Means Clustering Visualized (StatQuest)", "Data Science", "Unsupervised Learning",
             "Intermediate", "Video", "How K-Means initializes centroids, assigns points, and converges to clusters.",
             14, 4.8, "https://youtu.be/4b5d3muPQmA", 1950,
             ["data science", "clustering", "unsupervised", "k-means"]),
            ("Cloud Computing Full Course (freeCodeCamp)", "Cloud Computing", "Cloud Architecture",
             "Beginner", "Video", "Comprehensive cloud computing fundamentals including IaaS, PaaS, SaaS, and major providers.",
             60, 4.7, "https://youtu.be/M988_fsOSWo", 1400,
             ["cloud", "aws", "azure", "gcp", "beginner"]),
            ("Kubernetes Full Course (freeCodeCamp)", "Cloud Computing", "Kubernetes",
             "Advanced", "Video", "End-to-end Kubernetes tutorial: pods, deployments, services, ingress, helm.",
             230, 4.9, "https://youtu.be/X48VuDVv0do", 1100,
             ["kubernetes", "docker", "devops", "cloud", "advanced"]),
            ("Random Forests Explained Intuitively", "Machine Learning", "Random Forests",
             "Intermediate", "Article", "How bagging and feature randomization make random forests powerful ensemble learners.",
             15, 4.8, "https://www.ibm.com/topics/random-forest", 2600,
             ["machine learning", "random forests", "ensemble", "decision trees"]),
            ("Matplotlib & Seaborn Visualization Guide", "Data Science", "Data Visualization",
             "Beginner", "Video", "Create stunning charts: line, bar, scatter, heatmaps, and subplots in Python.",
             60, 4.7, "https://youtu.be/3Xc3CA655Y4", 1700,
             ["python", "matplotlib", "seaborn", "visualization", "data science"]),
            ("Logistic Regression Deep Dive", "Machine Learning", "Logistic Regression",
             "Beginner", "Video", "StatQuest walkthrough of sigmoid, log-likelihood, and classification thresholds.",
             16, 4.9, "https://youtu.be/yIYKR4sgzI8", 2900,
             ["machine learning", "logistic regression", "classification", "statquest"]),
            ("PCA: Principal Component Analysis", "Machine Learning", "Dimensionality Reduction",
             "Intermediate", "Video", "StatQuest explains PCA: variance, eigenvectors, explained variance ratio.",
             21, 4.8, "https://youtu.be/FgakZw6K1QQ", 2400,
             ["pca", "dimensionality reduction", "statistics", "machine learning"]),
            ("CI/CD Pipeline with GitHub Actions", "Cloud Computing", "DevOps",
             "Intermediate", "Video", "Build automated build-test-deploy pipelines with GitHub Actions workflows.",
             60, 4.7, "https://youtu.be/R8_veQiYBjI", 980,
             ["ci/cd", "github actions", "devops", "automation"]),
            ("Statistics for Data Science (Khan Academy)", "Data Science", "Statistics",
             "Beginner", "Video", "Core statistics concepts: mean, variance, standard deviation, normal distribution.",
             12, 4.7, "https://youtu.be/uhxtUt_-GyM", 3100,
             ["statistics", "data science", "beginner", "khan academy"]),
        ]

        for title, subject, topic, diff, rtype, desc, mins, rating, url, views, tags in resources:
            db.add(models.Resource(
                title=title, subject=subject, topic=topic, difficulty=diff,
                resource_type=rtype, description=desc, estimated_time_minutes=mins,
                rating=rating, url=url, views_count=views, tags=tags,
                content_text=f"See: {url}", created_by=teacher.id
            ))

        db.commit()
        print("  ✅ Resources committed")

        print("\n✅ Database seeding completed!")
        print("─" * 50)
        print("Demo Accounts:")
        print("  Student : student@smartlearn.edu / password123")
        print("  Teacher : teacher@smartlearn.edu / password123")
        print("  Admin   : admin@smartlearn.edu   / password123")
        print("─" * 50)
        print("Courses:")
        for c in [course_ml, course_dl, course_ds, course_cloud]:
            mods = db.query(models.CourseModule).filter(models.CourseModule.course_id == c.id).count()
            print(f"  [{c.id}] {c.title} ({mods} modules)")

    except Exception as e:
        print(f"\n❌ Seeding failed: {e}")
        import traceback; traceback.print_exc()
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
