import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductsTab() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/productsList');
  }, [navigate]);

  localStorage.removeItem('source_option');
  localStorage.setItem('source_option', 'products');
    
  return (
    <div style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: 48, height: 48, border: '6px solid #eee', borderTop: '6px solid #d51f2c', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}