const express = require('express');
const cors = require('cors');
const storeRoutes = require('./src/routes/storeRoutes');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/stores', storeRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Store Provisioning API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n Store Provisioning Backend Started`);
  console.log(` Running on: http://localhost:${PORT}`);
  console.log(`\n API Endpoints:`);
  console.log(`   POST   /stores          - Create a new store`);
  console.log(`   GET    /stores          - List all stores`);
  console.log(`   GET    /stores/:id      - Get single store`);
  console.log(`   DELETE /stores/:id      - Delete a store`);
  console.log(`   GET    /health          - Health check\n`);
});
