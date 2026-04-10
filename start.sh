#!/bin/bash

# Quick start script for the multi-tenant task system

echo "🚀 Multi-Tenant Task Management System"
echo "========================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose is not installed. Please install Docker Desktop."
    exit 1
fi

echo "✅ Docker is installed"
echo ""
echo "🔨 Building and starting services..."
echo ""

# Build and start services
docker-compose up --build

echo ""
echo "✅ All services started!"
echo ""
echo "📍 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo "   Database: localhost:5432"
echo ""
echo "💡 Default credentials (from seed data):"
echo "   Email:    admin@techcorp.com"
echo "   Password: password123"
echo ""
