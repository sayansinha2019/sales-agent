#!/usr/bin/env bash
# Start OpenOutreach locally (matches openoutreach.app quick-start).
set -euo pipefail

CONTAINER_NAME="${OPENOUTREACH_CONTAINER_NAME:-openoutreach-atelier}"
VOLUME_NAME="${OPENOUTREACH_VOLUME:-openoutreach_db}"

DOCKER=""
for candidate in \
  "${DOCKER_BIN:-}" \
  "/usr/local/bin/docker" \
  "/opt/homebrew/bin/docker" \
  "/Applications/Docker.app/Contents/Resources/bin/docker" \
  "docker"
do
  [[ -z "$candidate" ]] && continue
  if command -v "$candidate" &>/dev/null; then
    DOCKER="$candidate"
    break
  fi
done

if [[ -z "$DOCKER" ]]; then
  echo "❌ Docker not found. Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  exit 1
fi

echo "Using docker: $DOCKER"

if "$DOCKER" ps --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "✓ Container '$CONTAINER_NAME' is already running."
  echo "  VNC (browser): http://localhost:6080/vnc.html"
  echo "  VNC (client):  localhost:5900"
  exit 0
fi

if "$DOCKER" ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "Starting existing container '$CONTAINER_NAME'..."
  "$DOCKER" start "$CONTAINER_NAME"
else
  echo "Pulling and starting OpenOutreach (detached)..."
  "$DOCKER" run --pull always -d \
    -p 5900:5900 \
    -p 6080:6080 \
    -v "${VOLUME_NAME}:/app" \
    --name "$CONTAINER_NAME" \
    ghcr.io/eracle/openoutreach:latest
fi

echo ""
echo "✓ OpenOutreach is up."
echo "  Watch live:  http://localhost:6080/vnc.html"
echo "  VNC client:  localhost:5900"
echo "  CRM admin:   http://localhost:8000/admin/ (after onboarding)"
echo ""
echo "Campaign config from Atelier is saved to: .openoutreach/onboard.json"
echo "Copy into container: docker cp .openoutreach/onboard.json ${CONTAINER_NAME}:/app/data/onboard.json"
