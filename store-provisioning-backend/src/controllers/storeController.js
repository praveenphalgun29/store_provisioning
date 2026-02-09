const { generateId } = require('../utils/idGenerator');
const { readStores, writeStores, updateStore } = require('../utils/fileStore');
const { createNamespace, deleteNamespace, namespaceExists, checkPodsReady } = require('../services/k8sService');
const { installChart, uninstallRelease, generateValuesFile } = require('../services/helmService');
const fs = require('fs');

// Background monitoring
async function monitorStoreStatus(storeId, namespace) {
  let attempts = 0;
  const maxAttempts = 30; // 5 minutes (check every 10s)
  
  const checkInterval = setInterval(async () => {
    attempts++;
    console.log(` Checking ${storeId} status... (attempt ${attempts}/${maxAttempts})`);
    
    const podStatus = await checkPodsReady(namespace);
    
    if (podStatus.ready) {
      console.log(` Store ${storeId} is READY!`);
      const minikubeIp = '127.0.0.1';
      const storeUrl = `http://${storeId}.${minikubeIp}.nip.io`;
      updateStore(storeId, { 
        status: 'Ready',
        url: storeUrl
    });
      clearInterval(checkInterval);
    } else if (attempts >= maxAttempts) {
      console.log(` Store ${storeId} FAILED (timeout)`);
      updateStore(storeId, { 
        status: 'Failed',
        error: 'Pods did not become ready within 5 minutes'
      });
      clearInterval(checkInterval);
    }
  }, 10000); // Check every 10 seconds
}

// CREATE STORE
async function createStore(req, res) {
  try {
    const { name, adminPassword } = req.body;
    
    // Validate input
    if (!name || !adminPassword) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and adminPassword are required' 
      });
    }
    
    const storeId = generateId();
    console.log(` Creating store: ${storeId}`);
    
    // Check if namespace already exists (basic idempotency)
    const exists = await namespaceExists(storeId);
    if (exists) {
      return res.status(409).json({ 
        success: false, 
        error: 'Store with this ID already exists' 
      });
    }
    
    // Create namespace
    await createNamespace(storeId);
    console.log(` Namespace created: ${storeId}`);
    
    // Generate Helm values file
    const valuesFile = generateValuesFile(storeId, { name, adminPassword });
    
    // Install with Helm
    await installChart(storeId, storeId, valuesFile);
    console.log(` Helm install started: ${storeId}`);
    
    // Save store info
    const store = {
      id: storeId,
      name,
      namespace: storeId,
      releaseName: storeId,
      status: 'Provisioning',
      url: null,
      createdAt: new Date().toISOString(),
      error: null
    };
    
    const stores = readStores();
    stores.push(store);
    writeStores(stores);
    
    // Start background monitoring
    monitorStoreStatus(storeId, storeId);
    
    res.status(201).json({ 
      success: true, 
      store,
      message: `Store provisioning started. Check status with GET /stores/${storeId}`
    });
    
  } catch (error) {
    console.error(' Error creating store:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

// LIST ALL STORES
function listStores(req, res) {
  try {
    const stores = readStores();
    res.json({ 
      success: true,
      count: stores.length,
      stores 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

// GET SINGLE STORE
function getStore(req, res) {
  try {
    const stores = readStores();
    const store = stores.find(s => s.id === req.params.id);
    
    if (!store) {
      return res.status(404).json({ 
        success: false, 
        error: 'Store not found' 
      });
    }
    
    res.json({ 
      success: true, 
      store 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

// DELETE STORE
async function deleteStore(req, res) {
  try {
    const storeId = req.params.id;
    const stores = readStores();
    const store = stores.find(s => s.id === storeId);
    
    if (!store) {
      return res.status(404).json({ 
        success: false, 
        error: 'Store not found' 
      });
    }
    
    console.log(`  Deleting store: ${storeId}`);
    
    // Uninstall Helm release
    try {
      await uninstallRelease(store.releaseName, store.namespace);
      console.log(` Helm uninstall successful`);
    } catch (e) {
      console.warn(`  Helm uninstall warning: ${e.message}`);
    }
    
    // Wait for cleanup
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Delete namespace
    try {
      await deleteNamespace(store.namespace);
      console.log(` Namespace deleted`);
    } catch (e) {
      console.warn(`  Namespace delete warning: ${e.message}`);
    }
    
    // Remove from stores file
    const updatedStores = stores.filter(s => s.id !== storeId);
    writeStores(updatedStores);
    
    // Delete values file
    try {
      fs.unlinkSync(`values-${storeId}.yaml`);
    } catch (e) {
      // Ignore if file doesn't exist
    }
    
    res.json({ 
      success: true, 
      message: `Store ${storeId} deleted successfully` 
    });
    
  } catch (error) {
    console.error(' Error deleting store:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

module.exports = { createStore, listStores, getStore, deleteStore };
