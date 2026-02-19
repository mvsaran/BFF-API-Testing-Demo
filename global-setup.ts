import { ChildProcess, spawn } from 'child_process';
import * as http from 'http';
import * as path from 'path';
import * as fs from 'fs';

const MOCK_PORT = 3001;
const MAX_RETRIES = 30;
const RETRY_INTERVAL_MS = 500;

let serverProcess: ChildProcess;

/**
 * Restores the original db.json from db.seed.json before each test run,
 * so tests always start with a clean, predictable dataset.
 */
function resetDatabase() {
    const dbPath = path.resolve(__dirname, 'db.json');
    const seedPath = path.resolve(__dirname, 'db.seed.json');

    if (!fs.existsSync(seedPath)) {
        // Create seed backup on first run
        fs.copyFileSync(dbPath, seedPath);
        console.log('✅ Created db.seed.json snapshot');
    } else {
        // Restore from seed for a clean state
        fs.copyFileSync(seedPath, dbPath);
        console.log('✅ Restored db.json from seed snapshot');
    }
}

/**
 * Polls the mock server until it responds or times out.
 */
function waitForServer(port: number, retries: number): Promise<void> {
    return new Promise((resolve, reject) => {
        let attempts = 0;

        const check = () => {
            const req = http.get(`http://localhost:${port}/users`, (res) => {
                if (res.statusCode === 200) {
                    resolve();
                } else {
                    retry();
                }
            });

            req.on('error', () => retry());

            function retry() {
                attempts++;
                if (attempts >= retries) {
                    reject(new Error(`Mock server did not start on port ${port} after ${retries} attempts`));
                } else {
                    setTimeout(check, RETRY_INTERVAL_MS);
                }
            }
        };

        check();
    });
}

export default async function globalSetup() {
    console.log('\n🚀 Starting mock server (json-server)...');

    resetDatabase();

    serverProcess = spawn(
        'npx',
        ['json-server', 'db.json', '--port', '3001', '--delay', '100'],
        {
            cwd: __dirname,
            shell: true,
            stdio: 'pipe',
            detached: false,
        });

    serverProcess.stdout?.on('data', (data) => {
        const msg = data.toString().trim();
        if (msg) console.log(`[mock-server] ${msg}`);
    });

    serverProcess.stderr?.on('data', (data) => {
        const msg = data.toString().trim();
        if (msg) console.error(`[mock-server] ${msg}`);
    });

    serverProcess.on('error', (err) => {
        console.error('❌ Failed to start mock server:', err);
    });

    // Store PID for teardown
    process.env.MOCK_SERVER_PID = String(serverProcess.pid);

    await waitForServer(MOCK_PORT, MAX_RETRIES);
    console.log(`✅ Mock server is ready at http://localhost:${MOCK_PORT}\n`);
}
