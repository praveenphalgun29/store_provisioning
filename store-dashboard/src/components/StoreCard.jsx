function StoreCard({ store, onDelete }) {
  const getStatusColor = (status) => {
    switch(status) {
      case 'Ready': return '#4CAF50';
      case 'Provisioning': return '#FF9800';
      case 'Failed': return '#f44336';
      default: return '#999';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.name}>{store.name}</h3>
        <span 
          style={{
            ...styles.status,
            background: getStatusColor(store.status)
          }}
        >
          {store.status}
        </span>
      </div>

      <div style={styles.info}>
        <div style={styles.infoRow}>
          <strong>Store ID:</strong> 
          <code style={styles.code}>{store.id}</code>
        </div>

        <div style={styles.infoRow}>
          <strong>Created:</strong> {formatDate(store.createdAt)}
        </div>

        {store.url && (
          <div style={styles.infoRow}>
            <strong>URL:</strong> 
            <a 
              href={store.url} 
              target="_blank" 
              rel="noopener noreferrer"
              style={styles.link}
            >
              {store.url}
            </a>
          </div>
        )}

        {store.error && (
          <div style={styles.infoRow}>
            <strong>Error:</strong> 
            <span style={styles.errorText}>{store.error}</span>
          </div>
        )}
      </div>

      <button
        onClick={() => onDelete(store.id)}
        style={styles.deleteButton}
        disabled={store.status === 'Provisioning'}
      >
        {store.status === 'Provisioning' ? 'Provisioning...' : 'Delete Store'}
      </button>
    </div>
  );
}

const styles = {
  card: {
    background: 'white',
    border: '2px solid #e9ecef',
    borderRadius: '10px',
    padding: '25px',
    marginBottom: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  name: {
    margin: 0,
    fontSize: '22px',
    color: '#212529',
    fontWeight: '600',
  },
  status: {
    color: 'white',
    padding: '6px 18px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  info: {
    marginBottom: '20px',
    background: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
  },
  infoRow: {
    marginBottom: '10px',
    fontSize: '15px',
    color: '#495057',
  },
  code: {
    background: '#e9ecef',
    padding: '3px 8px',
    borderRadius: '4px',
    fontSize: '13px',
    marginLeft: '8px',
    fontFamily: 'Monaco, Consolas, monospace',
    color: '#495057',
  },
  link: {
    color: '#007bff',
    marginLeft: '8px',
    textDecoration: 'none',
    fontWeight: '500',
  },
  errorText: {
    color: '#dc3545',
    marginLeft: '8px',
    fontWeight: '500',
  },
  deleteButton: {
    background: '#dc3545',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '600',
    width: '100%',
  }
};


export default StoreCard;
