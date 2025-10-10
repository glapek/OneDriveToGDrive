// Simple in-memory token store for demo purposes
const store = {
  onedrive: null,
  gdrive: null,
};

function setToken(service, token) {
  if (!['onedrive', 'gdrive'].includes(service)) return false;
  store[service] = token;
  return true;
}

function getToken(service) {
  return store[service];
}

function clearTokens() {
  store.onedrive = null;
  store.gdrive = null;
}

module.exports = { setToken, getToken, clearTokens };
