#!/bin/bash
echo "Running LLM Configuration Tests..."

# Run unit tests
NODE_OPTIONS="--experimental-vm-modules" npx jest test/test-llm-configuration-controller.js --verbose

# Run integration tests
NODE_OPTIONS="--experimental-vm-modules" npx jest test/test-llm-configuration-integration.js --verbose

echo "Tests completed"
