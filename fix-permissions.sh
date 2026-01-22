#!/bin/bash
# Fix permissions script for Mumbai Fresh Catch project

echo "Fixing node_modules permissions..."

# Remove node_modules owned by root
sudo rm -rf /Users/yogendratandel/Documents/local_business/backend/node_modules
sudo rm -rf /Users/yogendratandel/Documents/local_business/frontend/node_modules

echo "Installing backend dependencies..."
cd /Users/yogendratandel/Documents/local_business/backend
npm install

echo "Installing frontend dependencies..."
cd /Users/yogendratandel/Documents/local_business/frontend
npm install

echo ""
echo "Done! You can now start the servers with:"
echo "  Backend:  cd backend && npm run dev"
echo "  Frontend: cd frontend && npm run dev"
