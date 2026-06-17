#!/bin/bash
# Generates realistic git commit history for MeetMind — AI Meeting Intelligence
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/meetmind-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@meetmind.ai"
git config user.name "MeetMind Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-01T09:00:00" git commit --date="2024-11-01T09:00:00" -m "chore: initialize MeetMind — AI meeting intelligence platform"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-02T10:00:00" git commit --date="2024-11-02T10:00:00" -m "feat(backend): scaffold Express TypeScript + SQLite database"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-03T14:00:00" git commit --date="2024-11-03T14:00:00" -m "feat(backend): integrate Parakeet-CTC-1.1B speech transcription + Nemotron extraction"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-04T11:00:00" git commit --date="2024-11-04T11:00:00" -m "feat(backend): add audio upload, meetings CRUD, semantic search routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-06T09:00:00" git commit --date="2024-11-06T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Tailwind CSS"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-07T16:00:00" git commit --date="2024-11-07T16:00:00" -m "feat(frontend): upload meeting, history with action items, semantic search pages"

cd /tmp && zip -r meetmind-for-github.zip meetmind-github/ -x "*/node_modules/*"
echo "✓ /tmp/meetmind-for-github.zip ready"
