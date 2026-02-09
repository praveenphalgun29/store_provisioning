const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');

// Define routes
router.post('/', storeController.createStore);
router.get('/', storeController.listStores);
router.get('/:id', storeController.getStore);
router.delete('/:id', storeController.deleteStore);

module.exports = router;
