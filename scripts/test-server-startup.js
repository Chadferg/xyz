#!/usr/bin/env node
/**
 * Server Startup Test Script
 * Tests that the server can start without connectivity errors
 */

import { spawn, exec } from 'child_process';
import http from 'http';

const PORT = 3060;
let serverProcess = null;

async function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Check if port is free
function checkPortFree(port) {
    return new Promise((resolve) => {
        exec(`lsof -t -i :${port} 2>/dev/null || true`, (error, stdout) => {
            resolve(stdout.trim() === '');
        });
    });
}

// Test HTTP response
function testHttpEndpoint(port) {
    return new Promise((resolve) => {
        const req = http.get(`http://localhost:${port}/health`, (res) => {
            resolve(res.statusCode === 200);
        });

        req.on('error', () => resolve(false));
        req.setTimeout(2000, () => resolve(false));
    });
}

async function runServerStartupTest() {
    console.log('🚀 Testing Server Startup...');

    try {
        // 1. Check port availability
        console.log(`📋 Step 1: Checking port ${PORT} availability...`);
        const portFree = await checkPortFree(PORT);
        if (!portFree) {
            console.log(`❌ Port ${PORT} is already in use!`);
            return false;
        }
        console.log(`✅ Port ${PORT} is free`);

        // 2. Attempt server startup
        console.log('📋 Step 2: Starting server...');
        serverProcess = spawn('npm', ['start'], {
            detached: false,
            stdio: 'pipe',
            cwd: process.cwd()
        });

        let startupLogs = '';
        let startupTimeout = 10000; // 10 seconds

        serverProcess.stdout.on('data', (data) => {
            const output = data.toString();
            startupLogs += output;
            process.stdout.write(`📄 ${output}`);
        });

        serverProcess.stderr.on('data', (data) => {
            const output = data.toString();
            startupLogs += output;
            process.stderr.write(`❌ ${output}`);
        });

        // 3. Wait for server to initialize
        console.log('📋 Step 3: Waiting for server initialization...');

        let attempts = 0;
        const maxAttempts = 20;

        while (attempts < maxAttempts) {
            await wait(500);
            const isReady = await testHttpEndpoint(PORT);
            if (isReady) {
                console.log('✅ Server startup successful!');
                console.log(`🌐 Server accessible at http://localhost:${PORT}`);
                return true;
            }

            // Check for error logs
            if (startupLogs.includes('SyntaxError') || startupLogs.includes('Unexpected token')) {
                console.log('❌ Server startup failed due to syntax errors!');
                console.log('Error logs:', startupLogs.slice(-500));
                return false;
            }

            attempts++;
        }

        console.log('❌ Server startup timeout!');
        console.log('Server logs:\n', startupLogs.slice(-1000));
        return false;

    } catch (error) {
        console.log('❌ Server startup test failed:', error.message);
        return false;
    } finally {
        // 4. Cleanup
        if (serverProcess) {
            console.log('🧹 Cleaning up server process...');
            serverProcess.kill();
            await wait(1000); // Give it time to shutdown
        }
    }
}

// Self-executing main function
async function main() {
    const success = await runServerStartupTest();

    if (success) {
        console.log('\n🎉 SERVER STARTUP TEST PASSED!');
        process.exit(0);
    } else {
        console.log('\n💥 SERVER STARTUP TEST FAILED!');
        console.log('\nRun these fixes:');
        console.log('1. Check for syntax errors: ./scripts/validate-syntax.sh');
        console.log('2. Verify import paths: node scripts/validate-imports.js');
        console.log('3. Check server logs for detailed error messages');
        process.exit(1);
    }
}

main();
