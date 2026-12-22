#!/bin/zsh
cd "$(dirname "$0")"
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
echo "=========================================="
echo "  RED PLAY — Home Wi-Fi Server Running!"
echo "=========================================="
if [ -n "$IP" ]; then
  echo "  Open on your iPad in Safari:"
  echo "  http://${IP}:8080"
else
  echo "  Open on your iPad using this Mac's IP on port 8080"
fi
echo ""
echo "  Leave this window open while playing."
echo "  Press Ctrl+C to stop."
echo "=========================================="
python3 -m http.server 8080 --bind 0.0.0.0
