#!/bin/bash
set -e

echo "=== Setting up development environment ==="

# ---- Frontend setup ----
echo ">>> Installing frontend dependencies..."
cd /workspace/frontend
if [ -f package.json ]; then
    npm install
else
    echo "    No package.json found in frontend/. Skipping npm install."
    echo "    Run 'npx create-next-app@14 .' in frontend/ to initialize."
fi

# ---- Backend setup ----
echo ">>> Installing backend dependencies..."
cd /workspace/backend
if [ -f requirements.txt ]; then
    python -m venv .venv
    source .venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
else
    echo "    No requirements.txt found in backend/. Skipping pip install."
    echo "    Create requirements.txt with your FastAPI dependencies."
fi

# ---- Database migrations ----
echo ">>> Running database migrations..."
cd /workspace/backend
if [ -d alembic ] && [ -f .venv/bin/activate ]; then
    source .venv/bin/activate
    alembic upgrade head 2>/dev/null || echo "    Alembic migration skipped (no migrations yet or error)."
else
    echo "    Alembic directory not found. Skipping migrations."
fi

# ---- Create uploads directory ----
echo ">>> Ensuring uploads directory exists..."
mkdir -p /workspace/uploads
# devcontainer環境ではrootで作成されることがあるため権限を修正
sudo chown -R "$(whoami):$(whoami)" /workspace/uploads 2>/dev/null || true
chmod 755 /workspace/uploads

# ---- Git safe directory ----
git config --global --add safe.directory /workspace

echo "=== Development environment setup complete ==="
echo ""
echo "To start development servers:"
echo "  Frontend: cd /workspace/frontend && npm run dev"
echo "  Backend:  cd /workspace/backend && source .venv/bin/activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
