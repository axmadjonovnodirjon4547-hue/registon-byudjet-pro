#!/bin/bash
cd "$(dirname "$0")"
PORT=8765
echo "🚀 Registon Byudjet Pro ishga tushmoqda: http://localhost:$PORT"
(sleep 1 && open "http://localhost:$PORT") &
python3 -m http.server "$PORT" --bind 127.0.0.1
