import { execSync } from 'child_process';

export default async function globalTeardown() {
    console.log('\n🛑 Stopping mock server...');
    const pid = process.env.MOCK_SERVER_PID;

    if (pid) {
        try {
            // Windows-compatible kill
            execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'pipe' });
            console.log(`✅ Mock server (PID ${pid}) stopped.`);
        } catch {
            console.warn(`⚠️  Could not stop mock server PID ${pid} (may have already exited).`);
        }
    }
}
