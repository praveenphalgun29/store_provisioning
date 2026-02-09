import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

// Get all stores
export const getStores = async () => {
  const response = await axios.get(`${API_BASE_URL}/stores`);
  return response.data.stores;
};

// Create a new store
export const createStore = async (name, adminPassword) => {
  const response = await axios.post(`${API_BASE_URL}/stores`, {
    name,
    adminPassword
  });
  return response.data;
};

// Delete a store
export const deleteStore = async (storeId) => {
  const response = await axios.delete(`${API_BASE_URL}/stores/${storeId}`);
  return response.data;
};

// Health check
export const checkHealth = async () => {
  const response = await axios.get(`${API_BASE_URL}/health`);
  return response.data;
};
