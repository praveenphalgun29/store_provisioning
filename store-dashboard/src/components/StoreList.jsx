import StoreCard from './StoreCard';

function StoreList({ stores, onDelete, loading }) {
  if (loading) {
    return <div style={styles.loading}>Loading stores...</div>;
  }

  if (stores.length === 0) {
    return (
      <div style={styles.empty}>
        <p>No stores yet. Create your first store above!</p>
      </div>
    );
  }

  return (
    <div style={styles.list}>
      <h2>Your Stores ({stores.length})</h2>
      {stores.map(store => (
        <StoreCard 
          key={store.id} 
          store={store} 
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

const styles = {
  list: {
    marginTop: '40px',
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    fontSize: '18px',
    color: '#6c757d',
    fontWeight: '500',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 40px',
    background: '#f8f9fa',
    borderRadius: '10px',
    marginTop: '40px',
    border: '2px dashed #dee2e6',
  }
};


export default StoreList;
