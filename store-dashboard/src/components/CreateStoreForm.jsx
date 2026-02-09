import { useState } from 'react';

function CreateStoreForm({ onStoreCreated }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name || !password) {
      setError('Name and password are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onStoreCreated(name, password);
      setName('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.form}>
      <h2>Create New Store</h2>
      <form onSubmit={handleSubmit}>
        
        <div style={styles.formGroup}>
          <label style={{fontWeight: '600', fontSize: '14px', color: '#495057'}}>
            Store Name:
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My WooCommerce Store"
            style={styles.input}
            disabled={loading}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={{fontWeight: '600', fontSize: '14px', color: '#495057'}}>
            Admin Password:
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Strong password"
            style={styles.input}
            disabled={loading}
          />
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button 
          type="submit" 
          style={styles.button}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Store'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  form: {
    background: '#f8f9fa',
    padding: '30px',
    borderRadius: '10px',
    marginBottom: '40px',
    border: '2px solid #e9ecef',
  },
  formGroup: {
    marginBottom: '20px',
  },
  input: {
    width: '100%',
    padding: '12px 15px',
    fontSize: '16px',
    borderRadius: '6px',
    border: '2px solid #dee2e6',
    marginTop: '8px',
    background: 'white',
    color: '#212529',
    fontFamily: 'inherit',
  },
  button: {
    background: '#28a745',
    color: 'white',
    padding: '14px 28px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600',
    width: '100%',
    marginTop: '10px',
  },
  error: {
    color: '#dc3545',
    marginBottom: '15px',
    padding: '12px 15px',
    background: '#f8d7da',
    borderRadius: '6px',
    border: '1px solid #f5c6cb',
    fontSize: '14px',
  }
};

export default CreateStoreForm;
