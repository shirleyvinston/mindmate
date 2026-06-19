# 🧠 MindMate — AI-Powered Emotion Intelligence Journal

> **Next-gen mental wellness platform** using transformer-based NLP, real-time emotion heatmaps, burnout prediction, and AI therapy-style reflections.

[![MIT License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-green.svg)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.11-yellow.svg)](https://python.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-darkgreen.svg)](https://mongodb.com)

---

## ✨ Features

### 🎙️ Voice-to-Journal
Speak your thoughts — MindMate transcribes using Web Speech API and immediately begins emotion analysis as you talk.

### 🤖 Transformer Emotion Detection
Multi-label emotion classification using **j-hartmann/emotion-english-distilroberta-base** (HuggingFace). Detects 7 distinct emotions simultaneously — not just positive/negative.

### 🔥 Real-Time Emotion Heatmap
A GitHub-style contribution calendar showing daily mood. Color-coded by emotional state. Hover for details.

### 💬 AI Therapy Responses
Every journal entry receives a personalized, therapy-style reflection powered by Claude API — empathetic, non-diagnostic, grounded in CBT techniques.

### ⚠️ Burnout Prediction Engine
Proprietary algorithm analyzing:
- Emotion trend velocity (how fast stress is increasing)
- Sleep/energy sentiment patterns
- Negative-to-positive ratio over rolling 7-day windows
- Linguistic markers of cognitive overload

### 🌊 Emotional Weather Forecast
Maps your dominant emotional state to a "weather" metaphor — a human-readable summary of your mental climate.

### 🧩 Cognitive Pattern Recognition
Automatically detects CBT-defined cognitive distortions in your writing:
- Rumination, Catastrophizing, All-or-nothing thinking
- Positive reframing, Self-compassion, Avoidance

### 📊 Weekly Insights Dashboard
Mood trend chart, emotion frequency analysis, pattern tracking — all visualized with Chart.js.

---

## 🏗️ Architecture

```
mindmate/
├── frontend/          # React 18 + Vite + TailwindCSS
│   └── src/
│       ├── components/    # UI components
│       ├── hooks/         # Custom React hooks
│       ├── pages/         # Route pages
│       └── utils/         # Helpers & API client
├── backend/           # FastAPI + Python 3.11
│   ├── routes/        # API endpoints
│   ├── models/        # MongoDB schemas (Pydantic)
│   ├── services/      # NLP, AI, burnout engine
│   └── middleware/    # Auth, CORS, rate limiting
└── docs/              # Architecture diagrams
```

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, Chart.js |
| Backend | FastAPI (Python 3.11) |
| NLP Model | HuggingFace Transformers (DistilRoBERTa) |
| AI Responses | Anthropic Claude API |
| Database | MongoDB Atlas |
| Voice Input | Web Speech API |
| Auth | JWT + bcrypt |
| Deployment | Vercel (frontend) + Railway (backend) |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Anthropic API key

### 1. Clone & install

```bash
git clone https://github.com/shirleyvinston/mindmate.git
cd mindmate

# Backend
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

### 2. Environment variables

```bash
# backend/.env
MONGODB_URI=mongodb+srv://your-uri
ANTHROPIC_API_KEY=sk-ant-...
JWT_SECRET=your-secret-key
MODEL_NAME=j-hartmann/emotion-english-distilroberta-base

# frontend/.env
VITE_API_URL=http://localhost:8000
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend && uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📡 API Reference

### `POST /api/analyze`
Analyze a journal entry for emotions and cognitive patterns.

**Request:**
```json
{
  "text": "I've been feeling really overwhelmed at work lately...",
  "user_id": "user_123"
}
```

**Response:**
```json
{
  "emotions": [
    { "label": "anxiety", "score": 0.82 },
    { "label": "sadness", "score": 0.41 }
  ],
  "cognitive_patterns": ["rumination", "catastrophizing"],
  "burnout_risk": 0.67,
  "emotional_weather": {
    "icon": "⛅",
    "label": "Overcast",
    "description": "Elevated tension, moderate energy drain"
  },
  "ai_reflection": "I notice you're carrying quite a bit right now..."
}
```

### `GET /api/heatmap/{user_id}`
Returns 5 weeks of mood data for the heatmap calendar.

### `GET /api/insights/{user_id}`
Returns aggregated weekly stats, top patterns, and trend data.

### `POST /api/entries`
Save a journal entry with analysis results.

---

## 🧠 NLP Pipeline

```
Raw text input
      ↓
Preprocessing (clean, tokenize)
      ↓
DistilRoBERTa Emotion Classifier
(7-class multi-label output)
      ↓
Cognitive Pattern Regex Engine
      ↓
Burnout Risk Scorer
(trend velocity + linguistic markers)
      ↓
Claude API → Empathetic reflection
      ↓
MongoDB → Persist entry + scores
```

---

## 🔒 Privacy & Ethics

- All journal data is **encrypted at rest** (AES-256)
- No data is sold or shared with third parties
- AI responses are clearly labeled as non-clinical
- Users can export or delete all data at any time

---

## 📸 Screenshots

> See `/docs/screenshots/` after running the app

---

## 🤝 Contributing

Pull requests welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

---

## 📄 License

MIT © Shirley V
