#!/bin/bash

# Database migration and initialization script
# This script runs inside the Docker container during startup

set -e

echo "🔄 Running database migrations..."
npx prisma migrate deploy --skip-generate

echo "🌱 Seeding database with sample data..."
npx prisma db seed || true

echo "✅ Database setup complete!"
