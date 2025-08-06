#!/bin/bash

# This script automates the process of starting the client and server development servers.

# Navigate to the server directory and install dependencies (if needed) and start the server
echo "Starting backend server..."
cd server
npm install # Install dependencies if not already installed
npm run dev & # Start the server in the background

# Navigate to the client directory and install dependencies (if needed) and start the webpack development server
echo "Starting webpack development server..."
cd ../client
npm install # Install dependencies if not already installed
npm run dev & # Start the webpack development server in the background

echo "Client and server development servers are starting..."
echo "Check the terminal output for server URLs and ports."
