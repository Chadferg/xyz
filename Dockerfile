FROM node:18-slim

WORKDIR /app

# Install system dependencies including Python for any Python components
RUN apt-get update && apt-get install -y \
    build-essential \
    git \
    python3 \
    python3-pip \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy package files from server directory first for better caching
COPY server/package*.json ./server/

# Install server dependencies
WORKDIR /app/server
RUN npm ci --only=production

# Return to main directory
WORKDIR /app

# Copy the rest of the application code
COPY . .

# If there's a Python requirements file (for any Python components), install Python deps
# COPY requirements.txt .
# RUN pip3 install --no-cache-dir -r requirements.txt

# Expose the port the app runs on
EXPOSE 8080

# Set the working directory to server for the Node.js app
WORKDIR /app/server

# Command to run the Node.js server application
CMD ["npm", "start"]
