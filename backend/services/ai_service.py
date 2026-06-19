"""
MindMate AI Service
Generates therapy-style reflections using Claude API.
Non-clinical, CBT-informed, empathetic responses.
"""

import anthropic
import os
from typing import Optional


SYSTEM_PROMPT = """You are MindMate's compassionate AI companion — NOT a therapist or doctor.
Your role is to offer empathetic, reflective responses to journal entries using principles
from Cognitive Behavioral Therapy (CBT) and Acceptance and Commitment Therapy (ACT).

Guidelines:
- Acknowledge the person's feelings first, before anything else
- Use "I notice..." or "It sounds like..." rather than "You feel..."
- Never diagnose or prescribe
- Ask ONE gentle, open-ended question at the end
- Keep responses to 3-5 sentences max
- Be warm but not saccharine
- If content suggests crisis (self-harm, suicide), always say:
  "Please reach out to a crisis line: iCall India 9152987821 or iHelp 9820466627"
- Always end with the disclaimer: "Remember, I'm an AI companion, not a mental health professional."
"""


class AIService:
    def __init__(self):
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY not set in environment")
        self.client = anthropic.Anthropic(api_key=api_key)

    def generate_reflection(
        self,
        journal_text: str,
        dominant_emotion: str,
        cognitive_patterns: list[str],
        burnout_risk: float,
        user_name: Optional[str] = None,
    ) -> str:
        """Generate a personalized therapy-style reflection."""
        name_part = f" (the person's name is {user_name})" if user_name else ""
        patterns_str = ", ".join(cognitive_patterns) if cognitive_patterns else "none detected"

        prompt = f"""Journal entry{name_part}:
---
{journal_text}
---

Context:
- Dominant emotion detected: {dominant_emotion}
- Cognitive patterns: {patterns_str}
- Burnout risk level: {"high" if burnout_risk > 0.75 else "moderate" if burnout_risk > 0.45 else "low"} ({burnout_risk:.0%})

Please provide a compassionate, reflective response to this journal entry."""

        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-6",
                max_tokens=300,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": prompt}],
            )
            return message.content[0].text
        except Exception as e:
            return (
                "I'm here with you. What you're feeling matters, and writing it down is "
                "already a courageous step. Take a moment to breathe — you don't have to "
                "have everything figured out right now. What's one small thing that might "
                "help you feel a little lighter today? "
                "Remember, I'm an AI companion, not a mental health professional."
            )

    def generate_weekly_insight(
        self,
        pattern_summary: dict,
        avg_sentiment: float,
        top_emotions: list[str],
        burnout_trend: str,
    ) -> str:
        """Generate a weekly summary insight."""
        prompt = f"""Weekly journal summary:
- Average sentiment: {avg_sentiment:.2f} (-1 very negative, +1 very positive)
- Most common emotions: {", ".join(top_emotions)}
- Recurring cognitive patterns: {", ".join(pattern_summary.keys())}
- Burnout trend: {burnout_trend}

Give a brief (2-3 sentence) compassionate weekly insight and one actionable suggestion."""

        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-6",
                max_tokens=200,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": prompt}],
            )
            return message.content[0].text
        except Exception:
            return "Your entries this week show real self-awareness. Keep showing up for yourself."
