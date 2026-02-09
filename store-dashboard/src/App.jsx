import { useState, useEffect } from 'react';
import CreateStoreForm from './components/CreateStoreForm';
import StoreList from './components/StoreList';
import { getStores, createStore, deleteStore } from './services/api';
import './App.css';

function App() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch stores
  const fetchStores = async () => {
    try {
      const data = await getStores();
      setStores(data);
      setError('');
    } catch (err) {
      console.error('Error fetching stores:', err);
      setError('Failed to fetch stores. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchStores();
  }, []);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchStores();
    }, 5000);

    return () => clearInterval(interval); // Cleanup
  }, []);

  // Handle create store
  const handleCreateStore = async (name, adminPassword) => {
    try {
      await createStore(name, adminPassword);
      await fetchStores(); // Refresh list
      alert('Store creation started! Status will update automatically.');
    } catch (err) {
      throw new Error(err.response?.data?.error || 'Failed to create store');
    }
  };

  // Handle delete store
  const handleDeleteStore = async (storeId) => {
    if (!confirm('Are you sure you want to delete this store?')) {
      return;
    }

    try {
      await deleteStore(storeId);
      await fetchStores(); // Refresh list
      alert('Store deleted successfully!');
    } catch (err) {
      alert('Failed to delete store: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="App">
      <header>
        <h1> WooCommerce Store Manager</h1>
        <p>Manage your Kubernetes-based WooCommerce stores</p>
      </header>

      <main>
        {error && <div className="error-banner">{error}</div>}

        <CreateStoreForm onStoreCreated={handleCreateStore} />

        <StoreList 
          stores={stores} 
          onDelete={handleDeleteStore}
          loading={loading}
        />
      </main>

      <footer>
        <small>Auto-refreshing every 5 seconds</small>
      </footer>
    </div>
  );
}

export default App;
