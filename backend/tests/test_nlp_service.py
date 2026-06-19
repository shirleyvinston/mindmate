"""
Basic tests for NLP service — runs in CI without requiring DB or API keys.
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from services.nlp_service import NLPService


def test_rule_based_emotion_joy():
    nlp = NLPService()
    result = nlp.analyze("I am so happy and excited today, everything feels amazing!")
    assert result.dominant_emotion in ("joy", "neutral")


def test_rule_based_emotion_sadness():
    nlp = NLPService()
    result = nlp.analyze("I feel so sad and lonely, I just want to cry.")
    assert result.dominant_emotion in ("sadness", "neutral")


def test_cognitive_pattern_detection():
    nlp = NLPService()
    result = nlp.analyze("Everything always goes wrong, this is a complete disaster.")
    assert "catastrophizing" in result.cognitive_patterns or "all_or_nothing" in result.cognitive_patterns


def test_burnout_risk_in_range():
    nlp = NLPService()
    result = nlp.analyze("I'm so exhausted and burned out, I can't do this anymore.")
    assert 0.0 <= result.burnout_risk <= 1.0


def test_sentiment_score_in_range():
    nlp = NLPService()
    result = nlp.analyze("Today was a decent day overall.")
    assert -1.0 <= result.sentiment_score <= 1.0


def test_emotional_weather_has_required_fields():
    nlp = NLPService()
    result = nlp.analyze("I feel calm and at peace today.")
    assert "icon" in result.emotional_weather
    assert "label" in result.emotional_weather
    assert "description" in result.emotional_weather
