// @ts-check
import assert from 'assert';
import { handleRead, handleWrite } from '../src/agent/tools.js';
import { LocalSandbox } from '../src/sandbox/localSandbox.js';
import fs from 'fs/promises';
import path from 'path';

async function runTests() {
    console.log('--- Running Mock Tests ---');

    // Test 1: Write Tool
    console.log('Test 1: Write Tool');
    const testFile = 'example-project/dummy.txt';
    const content = 'Hello from AI Agent!';
    const writeRes = await handleWrite({ file_path: testFile, content });
    assert.match(writeRes, /Successfully wrote to/);
    console.log('✅ Write Tool Passed');

    // Test 2: Read Tool
    console.log('Test 2: Read Tool');
    const readRes = await handleRead({ file_path: testFile });
    assert.strictEqual(readRes, content);
    console.log('✅ Read Tool Passed');

    // Test 3: Sandbox Restriction
    console.log('Test 3: Local Sandbox Restrictions');
    const sandbox = new LocalSandbox();
    await sandbox.init();
    try {
        await sandbox.execute('rm -rf /');
        assert.fail('Should have blocked rm -rf');
    } catch (err) {
        assert.match(err.message, /Blocked dangerous command/);
        console.log('✅ Local Sandbox Restriction Passed');
    }

    // Cleanup
    await fs.unlink(path.resolve(process.cwd(), testFile));
    console.log('--- All Mock Tests Passed ---');
}

runTests().catch(err => {
    console.error('Test Failed:', err);
    process.exit(1);
});
