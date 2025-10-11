const MAX_HISTORY = 50;

const state = {
  totalTransfers: 0,
  successes: 0,
  failures: 0,
  totalBytes: 0,
  totalDuration: 0,
  history: []
};

function recordTransfer({ id, name, size = 0, success, elapsedMs, direction }) {
  state.totalTransfers += 1;
  state.totalBytes += size;
  state.totalDuration += elapsedMs || 0;
  if (success) {
    state.successes += 1;
  } else {
    state.failures += 1;
  }
  const entry = {
    id,
    name,
    size,
    success,
    elapsedMs,
    direction,
    timestamp: Date.now()
  };
  state.history.unshift(entry);
  if (state.history.length > MAX_HISTORY) {
    state.history.length = MAX_HISTORY;
  }
}

function getStats() {
  const averageDuration = state.totalTransfers ? Math.round(state.totalDuration / state.totalTransfers) : 0;
  return {
    totalTransfers: state.totalTransfers,
    successes: state.successes,
    failures: state.failures,
    totalBytes: state.totalBytes,
    averageDuration,
    history: state.history
  };
}

function reset() {
  state.totalTransfers = 0;
  state.successes = 0;
  state.failures = 0;
  state.totalBytes = 0;
  state.totalDuration = 0;
  state.history = [];
}

module.exports = { recordTransfer, getStats, reset };
