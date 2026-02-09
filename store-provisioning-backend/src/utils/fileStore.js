const fs = require('fs');
const path = require('path');

const STORES_FILE = path.join(__dirname, '../../data/stores.json');

// Initialize stores.json if doesn't exist
function initFile() {
  const dir = path.dirname(STORES_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STORES_FILE)) {
    fs.writeFileSync(STORES_FILE, JSON.stringify([], null, 2));
  }
}

// Read all stores
function readStores() {
  initFile();
  const data = fs.readFileSync(STORES_FILE, 'utf8');
  return JSON.parse(data);
}

// Write all stores
function writeStores(stores) {
  initFile();
  fs.writeFileSync(STORES_FILE, JSON.stringify(stores, null, 2));
}

// Update a single store
function updateStore(storeId, updates) {
  const stores = readStores();
  const index = stores.findIndex(s => s.id === storeId);
  if (index !== -1) {
    stores[index] = { ...stores[index], ...updates };
    writeStores(stores);
  }
}

module.exports = { readStores, writeStores, updateStore };
