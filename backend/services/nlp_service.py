"""
MindMate NLP Service
- Transformer-based emotion detection (DistilRoBERTa)
- Cognitive pattern recognition
- Burnout risk scoring
- Emotional weather mapping
"""

import re
import math
from typing import Optional
from dataclasses import dataclass

try:
    from transformers import pipeline
    HF_AVAILABLE = True
except ImportError:
    HF_AVAILABLE = False


@dataclass
class EmotionResult:
    label: str
    score: float


@dataclass
class AnalysisResult:
    emotions: list[EmotionResult]
    dominant_emotion: str
    cognitive_patterns: list[str]
    burnout_risk: float
    burnout_level: str
    emotional_weather: dict
    sentiment_score: float


# Cognitive distortion patterns (CBT-based)
COGNITIVE_PATTERNS = {
    "rumination": [
        r"\b(keep thinking|can't stop thinking|over and over|why did i|why didn't i|replaying|stuck on)\b"
    ],
    "catastrophizing": [
        r"\b(worst|disaster|terrible|everything is ruined|always fails|never works|hopeless|pointless)\b"
    ],
    "all_or_nothing": [
        r"\b(always|never|everyone|no one|everything|nothing|perfect|complete failure|totally wrong)\b"
    ],
    "positive_reframe": [
        r"\b(at least|silver lining|grateful|good thing|one positive|try to see|could be worse)\b"
    ],
    "self_compassion": [
        r"\b(be kind to myself|forgive myself|it's okay|doing my best|that's okay|human to feel)\b"
    ],
    "avoidance": [
        r"\b(don't want to think|avoiding|not ready|deal with it later|push it away|ignore it)\b"
    ],
    "mind_reading": [
        r"\b(they think|she thinks|he thinks|they must think|everyone thinks|judging me|must hate me)\b"
    ],
    "emotional_reasoning": [
        r"\b(feel like a failure|feel worthless|feel stupid|feel unloved|feel like nothing)\b"
    ],
}

EMOTIONAL_WEATHER_MAP = {
    "joy":        {"icon": "☀️",  "label": "Sunny",       "description": "High positive energy, clear headspace"},
    "sadness":    {"icon": "🌧",  "label": "Rainy",        "description": "Processing heavy feelings, low energy"},
    "anger":      {"icon": "⛈",  "label": "Stormy",       "description": "Intense emotional activity, high tension"},
    "fear":       {"icon": "🌫",  "label": "Foggy",        "description": "Uncertainty present, unclear direction"},
    "disgust":    {"icon": "🌪",  "label": "Turbulent",    "description": "Strong aversion, unsettled state"},
    "surprise":   {"icon": "⚡",  "label": "Electric",     "description": "Sudden shift, heightened alertness"},
    "neutral":    {"icon": "🌤",  "label": "Partly clear", "description": "Stable baseline, mild variation"},
}

# Linguistic markers associated with burnout
BURNOUT_MARKERS = {
    "high_stress":    [r"\b(exhausted|drained|burned out|burnt out|can't anymore|overwhelmed|collapsing)\b"],
    "disengagement":  [r"\b(don't care|what's the point|meaningless|going through motions|autopilot|numb)\b"],
    "sleep_issues":   [r"\b(can't sleep|no sleep|tired all the time|exhausted|insomnia|woke up)\b"],
    "negativity":     [r"\b(hate|awful|terrible|worst|miserable|horrible|unbearable)\b"],
    "isolation":      [r"\b(alone|isolated|no one understands|no one cares|by myself|disconnected)\b"],
}


class NLPService:
    def __init__(self):
        self._classifier = None
        self.model_name = "j-hartmann/emotion-english-distilroberta-base"

    async def load_model(self):
        """Load the HuggingFace transformer model."""
        if not HF_AVAILABLE:
            print("⚠️  transformers not installed — using rule-based fallback.")
            return
        try:
            self._classifier = pipeline(
                "text-classification",
                model=self.model_name,
                top_k=None,
                device=-1,  # CPU; set to 0 for GPU
            )
            print(f"✅ Loaded: {self.model_name}")
        except Exception as e:
            print(f"⚠️  Model load failed: {e}. Using fallback.")

    def _classify_emotions(self, text: str) -> list[EmotionResult]:
        """Run emotion classification — transformer or rule-based fallback."""
        if self._classifier:
            try:
                results = self._classifier(text[:512])[0]
                return [EmotionResult(label=r["label"].lower(), score=round(r["score"], 4)) for r in results]
            except Exception:
                pass
        return self._rule_based_emotions(text)

    def _rule_based_emotions(self, text: str) -> list[EmotionResult]:
        """Simple lexicon-based emotion scoring as fallback."""
        t = text.lower()
        scores = {
            "joy":     len(re.findall(r"\b(happy|joy|excited|great|wonderful|love|amazing|grateful)\b", t)),
            "sadness": len(re.findall(r"\b(sad|depressed|cry|miss|lonely|empty|hopeless|heartbroken)\b", t)),
            "anger":   len(re.findall(r"\b(angry|frustrated|annoyed|hate|furious|mad|rage|irritated)\b", t)),
            "fear":    len(re.findall(r"\b(anxious|worried|scared|nervous|fear|panic|terrified|dread)\b", t)),
            "disgust": len(re.findall(r"\b(disgusting|gross|awful|repulsed|revolted)\b", t)),
            "surprise":len(re.findall(r"\b(shocked|surprised|unexpected|unbelievable|wow|suddenly)\b", t)),
            "neutral": 1,
        }
        total = sum(scores.values()) or 1
        return sorted(
            [EmotionResult(label=k, score=round(v / total, 4)) for k, v in scores.items()],
            key=lambda x: x.score, reverse=True
        )

    def _detect_cognitive_patterns(self, text: str) -> list[str]:
        """Match CBT cognitive distortion patterns via regex."""
        detected = []
        t = text.lower()
        for pattern_name, regexes in COGNITIVE_PATTERNS.items():
            for rx in regexes:
                if re.search(rx, t):
                    detected.append(pattern_name)
                    break
        return detected or ["neutral_processing"]

    def _score_burnout(self, text: str, emotions: list[EmotionResult]) -> float:
        """
        Burnout Risk Score (0.0 – 1.0).

        Algorithm:
          - Emotion contribution: fear + anger + sadness weighted sum
          - Linguistic markers: each burnout category adds weight
          - Combined and sigmoid-normalized
        """
        t = text.lower()
        emotion_dict = {e.label: e.score for e in emotions}

        # Emotion contribution (max ~0.6)
        stress_score = (
            emotion_dict.get("fear", 0) * 0.4 +
            emotion_dict.get("anger", 0) * 0.3 +
            emotion_dict.get("sadness", 0) * 0.2 +
            (1 - emotion_dict.get("joy", 0)) * 0.1
        )

        # Linguistic marker contribution (max ~0.4)
        marker_score = 0.0
        for category, patterns in BURNOUT_MARKERS.items():
            for rx in patterns:
                if re.search(rx, t):
                    marker_score += 0.08
                    break

        raw = stress_score + marker_score
        # Sigmoid to keep in [0, 1]
        normalized = 1 / (1 + math.exp(-10 * (raw - 0.5)))
        return round(min(0.97, max(0.03, normalized)), 3)

    def _burnout_level(self, risk: float) -> str:
        if risk >= 0.75: return "high"
        if risk >= 0.45: return "moderate"
        return "low"

    def _sentiment_score(self, emotions: list[EmotionResult]) -> float:
        """Aggregate sentiment: -1.0 (very negative) to +1.0 (very positive)."""
        em = {e.label: e.score for e in emotions}
        positive = em.get("joy", 0) + em.get("surprise", 0) * 0.3
        negative = em.get("sadness", 0) + em.get("anger", 0) + em.get("fear", 0) + em.get("disgust", 0)
        return round((positive - negative) / max(positive + negative, 0.01), 3)

    def analyze(self, text: str) -> AnalysisResult:
        """Full analysis pipeline — call this from the route handler."""
        emotions = self._classify_emotions(text)
        dominant = emotions[0].label if emotions else "neutral"
        patterns = self._detect_cognitive_patterns(text)
        burnout = self._score_burnout(text, emotions)
        sentiment = self._sentiment_score(emotions)
        weather = EMOTIONAL_WEATHER_MAP.get(dominant, EMOTIONAL_WEATHER_MAP["neutral"])

        return AnalysisResult(
            emotions=emotions,
            dominant_emotion=dominant,
            cognitive_patterns=patterns,
            burnout_risk=burnout,
            burnout_level=self._burnout_level(burnout),
            emotional_weather=weather,
            sentiment_score=sentiment,
        )
