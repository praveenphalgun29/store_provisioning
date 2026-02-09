function generateId() {
  return 'store-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
}

module.exports = { generateId };
