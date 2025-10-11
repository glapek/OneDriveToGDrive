const { spawn } = require('child_process');
const path = require('path');
const net = require('net');

function waitForPort(port, host = '127.0.0.1', timeout = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const socket = net.createConnection(port, host);
      socket.setTimeout(2000);
      socket.once('connect', () => {
        socket.end();
        resolve();
      });
      socket.once('timeout', () => {
        socket.destroy();
        retry();
      });
      socket.once('error', () => {
        socket.destroy();
        retry();
      });
    };

    const retry = () => {
      if (Date.now() - start > timeout) {
        reject(new Error(`Timed out waiting for server on ${host}:${port}`));
        return;
      }
      setTimeout(check, 200);
    };

    check();
  });
}

async function startTestServer({ port = 43101 } = {}) {
  const env = {
    ...process.env,
    TEST_MODE: 'true',
    PORT: String(port)
  };

  const cwd = path.join(__dirname, '..', '..');
  const child = spawn('node', ['backend/index.js'], {
    cwd,
    env,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const logLines = [];

  const handleStdout = (data) => {
    const text = data.toString();
    logLines.push(text);
    if (process.env.DEBUG_TEST_SERVER === 'true') {
      process.stdout.write(text);
    }
  };

  const handleStderr = (data) => {
    const text = data.toString();
    logLines.push(text);
    process.stderr.write(text);
  };

  child.stdout.on('data', handleStdout);
  child.stderr.on('data', handleStderr);

  try {
    await waitForPort(port);
    return {
      process: child,
      port,
      baseUrl: `http://127.0.0.1:${port}`,
      logs: logLines
    };
  } catch (error) {
    if (!child.killed) {
      child.kill('SIGKILL');
    }
    throw error;
  }
}

function stopTestServer(childProcess) {
  if (!childProcess || childProcess.killed) return Promise.resolve();
  const { process: proc } = childProcess;
  return new Promise((resolve) => {
    const done = () => resolve();
    const timer = setTimeout(() => {
      if (!proc.killed) {
        proc.kill('SIGKILL');
      }
      resolve();
    }, 5000);

    proc.once('exit', () => {
      clearTimeout(timer);
      done();
    });

    proc.kill();
  });
}

module.exports = {
  startTestServer,
  stopTestServer
};
