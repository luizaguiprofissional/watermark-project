#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo ""
echo "  ╔══════════════════════════════════╗"
echo "  ║   WatermarkPro — Web Dashboard   ║"
echo "  ╚══════════════════════════════════╝"
echo ""

# Python check
if ! command -v python3 &>/dev/null; then
  echo "❌  Python 3 não encontrado. Instale via: brew install python3"; exit 1
fi
echo "✅  Python: $(python3 --version)"

# Venv
if [ ! -d ".venv" ]; then
  echo "📦  Criando ambiente virtual…"
  python3 -m venv .venv
fi
source .venv/bin/activate

# Dependencies
echo "📦  Instalando dependências…"
pip install --quiet --upgrade pip
pip install --quiet -r backend/requirements.txt

# FFmpeg check
if command -v ffmpeg &>/dev/null; then
  echo "✅  FFmpeg: $(ffmpeg -version 2>&1 | head -1 | cut -d' ' -f3)"
else
  echo "⚠️   FFmpeg não encontrado! Instale: brew install ffmpeg"
fi

# Frontend check
echo "⚛️   Construindo Frontend React (Vite)…"
cd frontend
npm install --silent
npm run build --silent
cd ..

echo ""
echo "🌐  Abrindo em http://localhost:8000"
echo "    Ctrl+C para parar o servidor"
echo ""

cd backend && python3 server.py
