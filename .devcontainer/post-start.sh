#!/bin/bash
set -e

echo "=== Starting development environment ==="

# Ensure uploads directory exists
mkdir -p /workspace/uploads

# Wait for database to be ready
echo ">>> Waiting for PostgreSQL..."
for i in $(seq 1 30); do
    if pg_isready -h db -U postgres -q 2>/dev/null; then
        echo "    PostgreSQL is ready!"
        break
    fi
    if [ "$i" -eq 30 ]; then
        echo "    WARNING: PostgreSQL did not become ready in time."
    fi
    sleep 1
done

echo "=== Development environment ready ==="
echo ""
echo "Available commands:"
echo "  Frontend: cd /workspace/frontend && npm run dev"
echo "  Backend:  cd /workspace/backend && source .venv/bin/activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
