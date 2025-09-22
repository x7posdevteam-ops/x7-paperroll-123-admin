import AccessibilityWrapper from '../../../components/AccessibilityWrapper';
import AppLogo from '../../../components/AppLogo';
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { useEffect, useState } from 'react';
import '../../../styles/productsStyles.css';
// import { getMerchantsApi, Merchant } from '../../api/merchantsApi';

interface Merchant {
  id: number;
  merchantId: string;
  createdAt: string;
  updatedAt: string;
}

export const MerchantsListScreen = () => {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  // const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // getMerchantsApi()
    //   .then(data => setMerchants(data))
    //   .catch(err => setError(err.message))
    //   .finally(() => setLoading(false));
    setTimeout(() => {
      setMerchants([
        { id: 1, merchantId: 'Merchant 1', createdAt: '', updatedAt: '' },
        { id: 2, merchantId: 'Merchant 2', createdAt: '', updatedAt: '' },
        { id: 3, merchantId: 'Merchant 3', createdAt: '', updatedAt: '' },
        { id: 4, merchantId: 'Merchant 4', createdAt: '', updatedAt: '' },
        { id: 5, merchantId: 'Merchant 5', createdAt: '', updatedAt: '' },
        { id: 6, merchantId: 'Merchant 6', createdAt: '', updatedAt: '' },
        { id: 7, merchantId: 'Merchant 7', createdAt: '', updatedAt: '' },
        { id: 8, merchantId: 'Merchant 8', createdAt: '', updatedAt: '' },
        { id: 9, merchantId: 'Merchant 9', createdAt: '', updatedAt: '' },
        { id: 10, merchantId: 'Merchant 10', createdAt: '', updatedAt: '' },
        { id: 11, merchantId: 'Merchant 11', createdAt: '', updatedAt: '' },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleEdit = () => {
    // Implementar navegación web si es necesario
  };

  const handleCreate = () => {
    // Implementar navegación web si es necesario
  };

  return (
    <AccessibilityWrapper>
      <ResponsiveContainer>
        <div className="merchant-list-container" style={{ backgroundColor: '#f1ece4', alignItems: 'center', padding: 16, width: '100%', minHeight: '100vh', position: 'relative' }}>
          <AppLogo />
          <PoppinsText weight="bold" style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 16, color: '#333' }}>Merchants</PoppinsText>
          {loading ? (
            <PoppinsText>Loading...</PoppinsText>
          ) : merchants.length === 0 ? (
            <PoppinsText>No merchants found.</PoppinsText>
          ) : (
            <div style={{ width: 320, margin: '0 auto' }}>
              {merchants.map((item) => (
                <button
                  key={item.id}
                  className="merchant-item"
                  style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#fff', borderRadius: 10, padding: 16, marginBottom: 10, width: '100%', border: 'none', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                  aria-label={`Edit merchant ${item.merchantId}`}
                  onClick={handleEdit}
                >
                  <PoppinsText weight="medium" style={{ fontSize: 17, color: '#333' }}>{item.id}</PoppinsText>
                  <PoppinsText weight="medium" style={{ fontSize: 17, color: '#333' }}>{item.merchantId}</PoppinsText>
                  <span style={{ fontSize: 20, color: '#d51f2c' }} role="img" aria-label="Edit">✏️</span>
                </button>
              ))}
            </div>
          )}
          <button
            className="fab"
            style={{ position: 'absolute', right: 24, bottom: 32, background: '#d51f2c', borderRadius: 32, width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', cursor: 'pointer' }}
            aria-label="Add Merchant"
            onClick={handleCreate}
          >
            <span style={{ fontSize: 32, color: '#fff' }} role="img" aria-label="Add">＋</span>
          </button>
        </div>
      </ResponsiveContainer>
    </AccessibilityWrapper>
  );
};


export default MerchantsListScreen;