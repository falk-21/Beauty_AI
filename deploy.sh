#!/bin/bash
set -e

echo "============================================="
echo " Deploying Aura AI Beauty Platform "
echo "============================================="

# Ensure Docker is installed
if ! [ -x "$(command -v docker)" ]; then
  echo "Error: Docker is not installed. Please install Docker first."
  echo "Run: curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh"
  exit 1
fi

# Ensure Docker Compose is installed
if ! [ -x "$(command -v docker-compose)" ] && ! docker compose version >/dev/null 2>&1; then
  echo "Error: Docker Compose is not installed."
  exit 1
fi

echo "[1/3] Pulling latest repository updates (if using git)..."
# git pull origin main || echo "Not a git repository, skipping pull..."

echo "[2/3] Building production containers..."
# Using the newer 'docker compose' or fallback to 'docker-compose'
if docker compose version >/dev/null 2>&1; then
  docker compose -f docker-compose.prod.yml build
else
  docker-compose -f docker-compose.prod.yml build
fi

echo "[3/3] Starting services in detached mode..."
if docker compose version >/dev/null 2>&1; then
  docker compose -f docker-compose.prod.yml up -d
else
  docker-compose -f docker-compose.prod.yml up -d
fi

echo "============================================="
echo " Deployment Complete!"
echo " The application should now be running on port 80."
echo " Run 'docker ps' to verify the containers."
echo "============================================="
