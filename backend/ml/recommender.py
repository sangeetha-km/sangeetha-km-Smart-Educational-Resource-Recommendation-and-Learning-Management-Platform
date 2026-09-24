import math
import re
from typing import List, Dict, Any, Optional
from collections import Counter

# Try importing scikit-learn; if available, we use TF-IDF and Cosine Similarity
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False


class PurePythonTfidf:
    """
    Robust pure-Python TF-IDF vectorizer fallback with cosine similarity,
    ensuring 100% reliability regardless of platform C-extension availability.
    """
    def __init__(self):
        self.vocabulary_ = {}
        self.idf_ = {}
        self.stop_words = {
            "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
            "any", "are", "as", "at", "be", "because", "been", "before", "being", "below",
            "between", "both", "but", "by", "could", "did", "do", "does", "doing", "down",
            "during", "each", "few", "for", "from", "further", "had", "has", "have", "having",
            "he", "her", "here", "hers", "herself", "him", "himself", "his", "how", "i", "if",
            "in", "into", "is", "it", "its", "itself", "me", "more", "most", "my", "myself",
            "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought",
            "our", "ours", "ourselves", "out", "over", "own", "same", "she", "should", "so",
            "some", "such", "than", "that", "the", "their", "theirs", "them", "themselves",
            "then", "there", "these", "they", "this", "those", "through", "to", "too", "under",
            "until", "up", "very", "was", "we", "were", "what", "when", "where", "which",
            "while", "who", "whom", "why", "with", "would", "you", "your", "yours", "yourself"
        }

    def _tokenize(self, text: str) -> List[str]:
        words = re.findall(r'\b[a-zA-Z0-9_-]{2,}\b', text.lower())
        return [w for w in words if w not in self.stop_words]

    def fit_transform(self, documents: List[str]):
        doc_tokens = [self._tokenize(doc) for doc in documents]
        n_docs = len(documents)
        df = Counter()
        for tokens in doc_tokens:
            unique_terms = set(tokens)
            for t in unique_terms:
                df[t] += 1
        
        vocab = sorted(df.keys())
        self.vocabulary_ = {term: idx for idx, term in enumerate(vocab)}
        # smooth idf
        self.idf_ = {term: math.log((n_docs + 1) / (df[term] + 1)) + 1.0 for term in vocab}

        return self._transform_tokens(doc_tokens)

    def transform(self, documents: List[str]):
        doc_tokens = [self._tokenize(doc) for doc in documents]
        return self._transform_tokens(doc_tokens)

    def _transform_tokens(self, doc_tokens_list: List[List[str]]):
        matrix = []
        vocab_size = len(self.vocabulary_)
        for tokens in doc_tokens_list:
            row = [0.0] * vocab_size
            if not tokens:
                matrix.append(row)
                continue
            tf = Counter(tokens)
            total = len(tokens)
            for term, count in tf.items():
                if term in self.vocabulary_:
                    idx = self.vocabulary_[term]
                    row[idx] = (count / total) * self.idf_[term]
            
            # L2 normalization
            norm = math.sqrt(sum(val * val for val in row))
            if norm > 0:
                row = [val / norm for val in row]
            matrix.append(row)
        return matrix


def calculate_cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    dot = sum(a * b for a, b in zip(vec1, vec2))
    return float(dot)


class ContentBasedRecommender:
    """
    Production-ready Content-Based Recommendation Engine:
    - Builds TF-IDF features from Resource metadata (Title, Subject, Topic, Difficulty, Description, Tags)
    - Synthesizes personalized student queries from Weak Topics (high priority), Interests, Course enrollments
    - Calculates Cosine Similarity match score
    - Applies pedagogical heuristics (e.g., beginner boost for weak topics, penalizing already completed items)
    - Generates explainable, human-readable recommendation justifications
    """
    def __init__(self):
        self.engine_name = "TF-IDF + Cosine Similarity Recommender v1.0"
        self.vectorizer = TfidfVectorizer(stop_words='english') if SKLEARN_AVAILABLE else PurePythonTfidf()

    def build_resource_document(self, r) -> str:
        tags_str = " ".join(r.tags) if isinstance(r.tags, list) else ""
        return (
            f"{r.title} {r.title} "  # double weight title
            f"{r.subject} {r.topic} {r.topic} "  # double weight topic
            f"{r.difficulty} {r.resource_type} "
            f"{r.description} {tags_str}"
        )

    def recommend(
        self,
        student_profile: Any,
        all_resources: List[Any],
        enrolled_course_categories: List[str] = None,
        viewed_resource_ids: List[int] = None,
        limit: int = 6
    ) -> List[Dict[str, Any]]:
        if not all_resources:
            return []

        enrolled_course_categories = enrolled_course_categories or []
        viewed_resource_ids = viewed_resource_ids or []
        weak_topics = student_profile.weak_topics if hasattr(student_profile, "weak_topics") and student_profile.weak_topics else []
        interests = student_profile.interests if hasattr(student_profile, "interests") and student_profile.interests else []
        skill_level = getattr(student_profile, "skill_level", "Beginner")

        # 1. Prepare corpus documents
        resource_docs = [self.build_resource_document(r) for r in all_resources]

        # 2. Fit TF-IDF matrix
        if SKLEARN_AVAILABLE:
            try:
                tfidf_matrix = self.vectorizer.fit_transform(resource_docs)
            except Exception:
                # In case vocabulary is empty
                pure_vec = PurePythonTfidf()
                tfidf_matrix = pure_vec.fit_transform(resource_docs)
                self.vectorizer = pure_vec
        else:
            tfidf_matrix = self.vectorizer.fit_transform(resource_docs)

        # 3. Formulate targeted queries for the student
        # Weak topics receive maximum weight in student query
        weak_query_parts = []
        for wt in weak_topics:
            weak_query_parts.append(f"{wt} {wt} {wt} Beginner fundamentals practice exercises")
        
        interest_query_parts = []
        for interest in interests:
            interest_query_parts.append(f"{interest} {interest} overview guide tutorial")

        course_query_parts = [cat for cat in enrolled_course_categories]

        combined_query_text = (
            " ".join(weak_query_parts) + " " +
            " ".join(interest_query_parts) + " " +
            " ".join(course_query_parts) + " " +
            skill_level
        ).strip()

        # If user has no history or weak topics, fallback to general quality terms
        if not combined_query_text:
            combined_query_text = "Machine Learning Artificial Intelligence Big Data IoT Cloud Computing"

        # 4. Transform student profile query
        if SKLEARN_AVAILABLE and not isinstance(self.vectorizer, PurePythonTfidf):
            query_vec = self.vectorizer.transform([combined_query_text])
            raw_sims = cosine_similarity(query_vec, tfidf_matrix)[0]
        else:
            query_matrix = self.vectorizer.transform([combined_query_text])
            query_vec = query_matrix[0]
            raw_sims = [calculate_cosine_similarity(query_vec, doc_vec) for doc_vec in tfidf_matrix]

        # 5. Score candidates with contextual weights & reason explanations
        scored_candidates = []

        for idx, resource in enumerate(all_resources):
            base_similarity = float(raw_sims[idx]) if idx < len(raw_sims) else 0.0
            score = base_similarity

            explanation = "Recommended based on your overall learning trajectory."
            trigger = "interest"

            # Check for Weak Topic match (Highest Priority)
            matched_weak_topic = None
            for wt in weak_topics:
                wt_lower = wt.lower()
                if (wt_lower in resource.topic.lower() or 
                    wt_lower in resource.title.lower() or 
                    any(wt_lower in tag.lower() for tag in (resource.tags or []))):
                    matched_weak_topic = wt
                    break

            if matched_weak_topic:
                score += 0.45  # Substantial boost for weak topics
                trigger = "weak_topic"
                # If resource is beginner/intermediate, extra boost to help remediate
                if resource.difficulty.lower() in ["beginner", "intermediate"]:
                    score += 0.15
                explanation = f"Recommended because you need improvement in {matched_weak_topic}."
            else:
                # Check for direct interest match
                matched_interest = None
                for interest in interests:
                    interest_lower = interest.lower()
                    if (interest_lower in resource.subject.lower() or 
                        interest_lower in resource.topic.lower() or
                        any(interest_lower in tag.lower() for tag in (resource.tags or []))):
                        matched_interest = interest
                        break

                if matched_interest:
                    score += 0.25
                    trigger = "interest"
                    explanation = f"Recommended based on your interest in {matched_interest}."
                elif resource.subject in enrolled_course_categories:
                    score += 0.18
                    trigger = "course_alignment"
                    explanation = f"Recommended to support your enrolled course in {resource.subject}."
                elif resource.rating and resource.rating >= 4.7:
                    score += 0.08
                    trigger = "popular"
                    explanation = f"Highly rated {resource.difficulty} resource in {resource.subject}."

            # Slight penalty if student has already interacted with it
            if resource.id in viewed_resource_ids:
                score *= 0.85

            # Skill level alignment bonus
            if resource.difficulty.lower() == skill_level.lower():
                score += 0.05

            # Rating normalized contribution
            if resource.rating:
                score += (resource.rating / 5.0) * 0.05

            scored_candidates.append({
                "resource": resource,
                "score": round(score, 4),
                "explanation": explanation,
                "trigger_factor": trigger
            })

        # 6. Sort descending by score
        scored_candidates.sort(key=lambda x: x["score"], reverse=True)

        return scored_candidates[:limit]


# Global recommender singleton
recommender = ContentBasedRecommender()
