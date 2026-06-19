#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# MindMate — GitHub Setup Script
# Run this ONCE from the mindmate/ root directory.
#
# Usage:
#   chmod +x setup_github.sh
#   ./setup_github.sh
# ─────────────────────────────────────────────────────────────────

set -e

echo ""
echo "🧠  MindMate GitHub Setup"
echo "──────────────────────────"

# 1. Check git
if ! command -v git &>/dev/null; then
  echo "❌  git not found. Install git first: https://git-scm.com"
  exit 1
fi

# 2. Check gh CLI (optional but helpful)
HAS_GH=false
if command -v gh &>/dev/null; then
  HAS_GH=true
fi

# 3. Get GitHub username
read -rp "👤  Your GitHub username: " GH_USER
read -rp "📦  Repo name (default: mindmate): " REPO_NAME
REPO_NAME=${REPO_NAME:-mindmate}

# 4. Init git
echo ""
echo "📁  Initializing git repository..."
git init
git add .
git commit -m "🧠 Initial commit — MindMate v2.0

Features:
- Transformer emotion detection (DistilRoBERTa)
- Voice-to-journal with Web Speech API
- Real-time emotion heatmap calendar
- Burnout prediction algorithm
- AI therapy-style reflections (Claude API)
- Cognitive pattern recognition (CBT-based)
- Weekly insights dashboard with Chart.js
- FastAPI backend + React 18 frontend
- MongoDB Atlas database
- JWT authentication"

# 5. Create remote & push
REMOTE="https://github.com/${GH_USER}/${REPO_NAME}.git"
echo ""
echo "🔗  Remote: $REMOTE"

if $HAS_GH; then
  echo "✅  GitHub CLI detected — creating repo automatically..."
  gh repo create "${GH_USER}/${REPO_NAME}" \
    --public \
    --description "🧠 AI-powered emotion intelligence journal with transformer NLP, burnout prediction, and therapy-style AI responses" \
    --push \
    --source=. \
    --remote=origin
else
  echo ""
  echo "⚠️   GitHub CLI not found. Do this manually:"
  echo "  1. Go to https://github.com/new"
  echo "  2. Create a repo named: ${REPO_NAME}"
  echo "  3. Run these commands:"
  echo ""
  echo "     git remote add origin ${REMOTE}"
  echo "     git branch -M main"
  echo "     git push -u origin main"
  echo ""
  read -rp "Press Enter once you've created the repo on GitHub..."
  git remote add origin "$REMOTE"
  git branch -M main
  git push -u origin main
fi

echo ""
echo "✅  MindMate is live on GitHub!"
echo "   https://github.com/${GH_USER}/${REPO_NAME}"
echo ""
echo "📋  Next steps:"
echo "   1. Add secrets in repo Settings → Secrets:"
echo "      ANTHROPIC_API_KEY, MONGODB_URI, JWT_SECRET"
echo "   2. cd backend && cp .env.example .env  → fill in values"
echo "   3. cd frontend && cp .env.example .env → set VITE_API_URL"
echo "   4. pip install -r backend/requirements.txt"
echo "   5. cd frontend && npm install && npm run dev"
echo ""
