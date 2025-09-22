import '../../../styles/productsStyles.css';
import '../../../styles/fabStyles.css';
import '../../../index.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Product, ViewMode } from '../../../types/product';
import { getProductsPortal } from '../../../api/productsApi';
// import AccessibilityWrapper from '../../../components/AccessibilityWrapper';
// import AppLogo from '../../../components/AppLogo';
import ErrorDisplay from '../../../components/ErrorDisplay';
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { ProductCategory } from '../../../constants/productCategory.enum';
import { getApiErrorMessage, shouldRetryError } from '../../../utils/errorUtils';
import { FaImage, FaStore, FaTh, FaList, FaArrowUp, FaArrowDown, FaPlusCircle, FaTimesCircle } from 'react-icons/fa';
import type { ApiError } from '../../../hooks/useApiError';
import TabBar from '../../../components/TabBar';
import TopBar from '../../../components/TopBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
// import PageTitle from '../../../components/PageTitle';
import type { User } from '../../../context/UserContext.types';
import { renderPageHeader } from '../../../components/topPageInfo';


export default function ProductsList({ user }: { user: User | null }) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [sortBy, setSortBy] = useState<'id' | 'name' | 'price'>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  useEffect(() => {
    setToken(localStorage.getItem('access_token'));
  }, []);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getNumColumns = () => {
    if (screenWidth < 768) return 2;
    if (screenWidth < 1024) return 3;
    return 4;
  };

  const numColumns = getNumColumns();
  const gridItemWidth = `calc(${100 / (numColumns)}% - 20px)`;

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return products;
    if (selectedCategory === '__NO_CATEGORY__') {
      return products.filter(p => !p.productCategory);
    }
    return products.filter(p => p.productCategory === selectedCategory);
  }, [products, selectedCategory]);

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];
    sorted.sort((a, b) => {
      let valA: string | number = a[sortBy];
      let valB: string | number = b[sortBy];
      if (sortBy === 'name') {
        valA = typeof valA === 'string' ? valA.toLowerCase() : '';
        valB = typeof valB === 'string' ? valB.toLowerCase() : '';
      } else if (sortBy === 'price') {
        valA = typeof valA === 'number' ? valA : parseFloat(String(valA));
        valB = typeof valB === 'number' ? valB : parseFloat(String(valB));
      } else {
        valA = Number(valA);
        valB = Number(valB);
      }
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredProducts, sortBy, sortDirection]);

  const loadProducts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getProductsPortal(token);
      setProducts(data);
    } catch (err: unknown) {
      let errorObj: Partial<ApiError> = {};
      if (typeof err === "object" && err !== null) {
        errorObj = err as ApiError;
      }

      const friendlyMessage = getApiErrorMessage(errorObj);
      const canRetry = shouldRetryError(errorObj);

        setError({
            message: friendlyMessage,
            type:
              ('isSessionExpired' in errorObj && errorObj.isSessionExpired) ? 'session' :
              ('isNetworkError' in errorObj && errorObj.isNetworkError) ? 'network' :
              ('isServerError' in errorObj && errorObj.isServerError) ? 'server' :
              'unknown',
            shouldRetry: canRetry
          });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadProducts();
    }
  }, [token, loadProducts]);

  const getImageUrl = (imageUrl: string | undefined) => {
    if (!imageUrl) return undefined;
    const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
    return fullUrl;
  };

  const handleAddProduct = useCallback(() => {
    navigate('/productAdd');
  }, [navigate]);

  const handleProductPress = useCallback((product: Product) => {
    navigate(`/product/${product.id}`);
  }, [navigate]);

  // GRID Card
  const renderGridItem = (item: Product, index: number) => (
    <div
      className="pl-gridItem"
      style={{ 
        width: gridItemWidth, 
        minWidth: 220,
        marginLeft: index % numColumns !== 0 ? 4 : 0, 
        marginRight: index % numColumns !== numColumns - 1 ? 4 : 0 }}
      onClick={() => handleProductPress(item)}
      role="button"
      tabIndex={0}
      aria-label={`See details of ${item.name}`}
    >
      {item.imageUrl ? (
        <img src={getImageUrl(item.imageUrl)} alt={item.name} className="pl-productImage" />
      ) : (
        <div className="pl-productImagePlaceholder">
          <FaImage size={24} color="#999999" />
          <PoppinsText weight="regular" className="pl-productImagePlaceholderText">No Image</PoppinsText>
        </div>
      )}
      <div className="pl-gridContent">
        <PoppinsText weight="semiBold" className="pl-productName">{item.name}</PoppinsText>
        <PoppinsText weight="regular" className="pl-productDescription">{item.description}</PoppinsText>
        <PoppinsText weight="bold" className="pl-productPrice">${parseFloat(item.price).toFixed(2)}</PoppinsText>
      </div>
    </div>
  );

  // LIST Card
  const renderListItem = (item: Product) => (
    <div className="pl-listItem" onClick={() => handleProductPress(item)} role="button" tabIndex={0} aria-label={`See details of ${item.name}`}>
      <div className="pl-listImageContainer">
        {item.imageUrl ? (
          <img src={getImageUrl(item.imageUrl)} alt={item.name} className="pl-listProductImage" />
        ) : (
          <div className="pl-listProductImagePlaceholder">
            <FaImage size={20} color="#999999" />
          </div>
        )}
      </div>
      <div className="pl-listContent">
        <PoppinsText weight="semiBold" className="pl-listProductName">{item.name}</PoppinsText>
        <PoppinsText weight="regular" className="pl-listProductDescription">{item.description}</PoppinsText>
        <PoppinsText weight="bold" className="pl-listProductPrice">${parseFloat(item.price).toFixed(2)}</PoppinsText>
      </div>
    </div>
  );

  const sourceOption = localStorage.getItem('source_option') || 'products';

  if (sourceOption !== 'settings') {
    localStorage.removeItem('source_option');
    localStorage.setItem('source_option', 'products');
  }

  function renderViewModes () {
    return (
      <div className="pl-viewModeContainer">
        <PoppinsText size={"lg"} weight="medium" style={{ marginRight: 8, alignSelf: 'center', color: '#213547' }}>
          View Mode
        </PoppinsText>
        <button
          className={`pl-viewModeButton${viewMode === 'grid' ? ' pl-viewModeButtonActive' : ''}`}
          onClick={() => setViewMode('grid')}
          aria-label="Switch to grid view"
          title="Grid view"
        >
          <FaTh size={20} color={viewMode === 'grid' ? '#f1ece4' : '#d51f2c'} />
          {screenWidth >= 1024 && (
            <PoppinsText weight="regular" size="lg" style={{ color: viewMode === 'grid' ? '#f1ece4' : '#d51f2c' }}>
              Grid
            </PoppinsText>
          )}
        </button>
        <button
          className={`pl-viewModeButton${viewMode === 'list' ? ' pl-viewModeButtonActive' : ''}`}
          onClick={() => setViewMode('list')}
          aria-label="Switch to list view"
          title="List view"
        >
          <FaList size={20} color={viewMode === 'list' ? '#f1ece4' : '#d51f2c'} />
          {screenWidth >= 1024 && (
            <PoppinsText weight="regular" size="lg" style={{ color: viewMode === 'list' ? '#f1ece4' : '#d51f2c' }}>
              List
            </PoppinsText>
          )}
        </button>
      </div>
    );
  }

  function renderFilters () {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: 12, gap: 8, flexWrap: "wrap" }}>
        <PoppinsText weight="medium" style={{ marginRight: 8, fontWeight: '500' }}>Filter by category:</PoppinsText>
        <button className={`pl-viewModeButton${!selectedCategory ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSelectedCategory(null)}>
          <PoppinsText weight="regular" size="md" style={{ color: !selectedCategory ? '#fff' : '#666' }}>All</PoppinsText>
        </button>
        {Object.values(ProductCategory).map((cat) => (
          <button key={cat} className={`pl-viewModeButton${selectedCategory === cat ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSelectedCategory(cat)}>
            <PoppinsText weight="regular" size="md" style={{ color: selectedCategory === cat ? '#fff' : '#666' }}>{cat}</PoppinsText>
          </button>
        ))}
        <button className={`pl-viewModeButton${selectedCategory === '__NO_CATEGORY__' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSelectedCategory('__NO_CATEGORY__')}>
          <PoppinsText weight="regular" size="md" style={{ color: selectedCategory === '__NO_CATEGORY__' ? '#fff' : '#666' }}>No Category</PoppinsText>
        </button>
        {selectedCategory && (
          <button className={`pl-viewModeButton`} onClick={() => setSelectedCategory(null)}>
            <FaTimesCircle size={20} color="#d51f2c" style={{ alignSelf: 'center' }} />
            <PoppinsText weight="regular" style={{ marginLeft: 4 }}>Clear</PoppinsText>
          </button>
        )}
      </div>
    )
  }

  function renderSorts () {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 12, gap: 8, flexWrap: "wrap" }}>
        <PoppinsText weight="medium" style={{ marginRight: 8, fontWeight: '500' }}>Sort by:</PoppinsText>
        <button className={`pl-viewModeButton${sortBy === 'id' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortBy('id')}>
          <PoppinsText weight="regular" size="md" style={{ color: sortBy === 'id' ? '#fff' : '#666' }}>ID</PoppinsText>
        </button>
        <button className={`pl-viewModeButton${sortBy === 'name' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortBy('name')}>
          <PoppinsText weight="regular" size="md" style={{ color: sortBy === 'name' ? '#fff' : '#666' }}>Name</PoppinsText>
        </button>
        <button className={`pl-viewModeButton${sortBy === 'price' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortBy('price')}>
          <PoppinsText weight="regular" size="md" style={{ color: sortBy === 'price' ? '#fff' : '#666' }}>Price</PoppinsText>
        </button>
        <button className={`pl-viewModeButton${sortDirection === 'asc' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortDirection('asc')} title="Ascending">
          <FaArrowUp size={18} color={sortDirection === 'asc' ? '#fff' : '#666'} />
        </button>
        <button className={`pl-viewModeButton${sortDirection === 'desc' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortDirection('desc')} title="Descending">
          <FaArrowDown size={18} color={sortDirection === 'desc' ? '#fff' : '#666'} />
        </button>
      </div>
    ) 
  }

  function renderProductsData () {
    return (
      <>
        {products.length === 0 ? (
          <div className="pl-emptyContainer">
            <FaStore size={64} color="#cccccc" />
            <PoppinsText weight="medium" className="pl-emptyText">
              No Products Available
            </PoppinsText>
            <PoppinsText weight="regular" className="pl-emptySubtext">
              There are no products configured yet.
            </PoppinsText>
          </div>
        ) : (
          <div 
            className="pl-dataContainer" 
            style={{ 
              justifyContent: 'space-around', 
              display: 'flex', 
              flexDirection: viewMode === 'grid' ? 'row' : 'column', 
              flexWrap: viewMode === 'grid' ? 'wrap' : 'nowrap', gap: 4 }}>
            {sortedProducts.map((item, idx) =>
              viewMode === 'grid' ? renderGridItem(item, idx) : renderListItem(item)
            )}
          </div>
        )}
      </>
    )
  }

  function renderFabAddButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleAddProduct}
          aria-label="Add new product"
          title="Add product"
        >
          <FaPlusCircle size={28} color="#fff" />
          {screenWidth >= 1024 && (
            <PoppinsText weight="bold" className="fabText">
              Add product
            </PoppinsText>
          )}
        </button>
      </div>
    )
  }

  return (
    <div className="bodyContainer">
      <TopBar title="Products" showBackArrow={true} backTarget={sourceOption === 'settings' ? `/settings` : `/home`} />
      <ResponsiveContainer>
      {loading ? (
        showLoading("Loading products...")
      ) : error ? (
        <ErrorDisplay 
              error={error} 
              onRetry={loadProducts} 
              onDismiss={() => setError(null)} 
        />
      ) : (
        <div className="td-mainContainer">
          {renderPageHeader(user?.name || null)}
          <div className="pl-container">
            <div className="pl-header">
              {renderViewModes ()}
            </div>
            {/* Filtering & ordering UI */}
            <div className={numColumns === 4 ? 'pl-rowContainer' : 'pl-columnContainer'}>
              {/* Filtering UI */}
              {renderFilters ()}
              {/* Ordering UI */}
              {renderSorts ()}
            </div>
            {renderProductsData ()}

            {sourceOption === 'settings' && renderFabAddButton()}

          </div>
        </div>
      )}
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}



