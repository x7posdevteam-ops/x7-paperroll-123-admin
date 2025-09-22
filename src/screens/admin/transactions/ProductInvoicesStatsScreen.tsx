import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { useEffect, useState } from 'react';
import { getProductByIdPortal } from '../../../api/productsApi';
import { renderPageHeader } from '../../../components/topPageInfo';
import PoppinsText from '../../../components/PoppinsText';
import { ProductInvoiceStats } from '../../../components/ProductInvoiceStats';
import './../../../styles/productDetailStyles.css';
import './../../../styles/productsStyles.css';
import type { Product } from '../../../types/product';
import type { User } from '../../../context/UserContext.types';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
import CustomModal from '../../../components/CustomModal';
import { useNavigate, useParams } from 'react-router-dom';
import { IoAlertCircleOutline, IoImageOutline } from 'react-icons/io5';

export default function ProductInvoicesStatsScreen({ user }: { user: User | null }) {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getDetailDirection = () => (screenWidth < 600 ? 'column' : 'row' );
  const detailDirection = getDetailDirection();

  useEffect(() => {
    let isMounted = true;
    const fetchProduct = async () => {
      setLoading(true);
      setError(undefined);
      try {
        const tokenValue = localStorage.getItem('access_token');
        if (!tokenValue) throw new Error('Not authenticated. Please log in.');
        setToken(tokenValue);
        const prod = await getProductByIdPortal(Number(productId), tokenValue);
        if (isMounted) setProduct(prod);
      } catch (err: unknown) {
        setShowGenericDialog(true);
        const errorObj: Partial<import("../../../hooks/useApiError").ApiError> = {};
        if (isMounted) {
          const friendlyMessage = (await import("../../../utils/errorUtils")).getApiErrorMessage(errorObj);
          const canRetry = (await import("../../../utils/errorUtils")).shouldRetryError(errorObj);
          setError({
            message: friendlyMessage || (err instanceof Error ? err.message : 'Unknown error'),
            type:
              ('isSessionExpired' in errorObj && errorObj.isSessionExpired) ? 'session' :
              ('isNetworkError' in errorObj && errorObj.isNetworkError) ? 'network' :
              ('isServerError' in errorObj && errorObj.isServerError) ? 'server' : 'unknown',
            shouldRetry: canRetry
          });
        }
      // setError(err instanceof Error ? err.message : 'The product could not be loaded.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProduct();
    return () => { isMounted = false; };
  }, [productId]);
  
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  const handleStatPress = () => {};

  function renderGenericModal () {
    return (
      <CustomModal
        visible={showGenericDialog}
        title="Error"
        message={error?.message || "An unexpected error occurred."}
        primaryText="Ok"
        onPrimary={handleCloseGeneric}
      />
    );
  }
  const handleCloseGeneric = () => {
    console.log('handleCloseGeneric called:', { preventNavigation });

    setPreventNavigation(false);
    setShowGenericDialog(false);
    navigate(`/`);
  };

  const getImageUrl = (imageUrl: string | undefined) => {
    if (!imageUrl) return undefined;
    return imageUrl.startsWith('http') ? imageUrl : `http://localhost:3000${imageUrl}`;
  };

  function renderImageSection() {
    if (!product) return null;
    return (
      <div 
        className={detailDirection === 'row' ? "pd-detailImageContainer" : "pd-detailSmallImageContainer"} 
        style={{display: detailDirection === 'row' ? 'block' : 'none' }}
      >
        {product.imageUrl ? (
          <img src={getImageUrl(product.imageUrl)} alt={product.name} className="pd-image" />
        ) : (
          <div className={"pd-imagePlaceholder"}>
            <IoImageOutline size={48} color="#999" />
            <PoppinsText weight="regular" className={"pd-imagePlaceholderText"}>
              No Image
            </PoppinsText>
          </div>
        )}
      </div>
    )  
  }

  function renderProductData (product: Product | null) {
    if (!product) return null;
    return (
      <div className={"pd-detailDataContainer"}>
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold" >Name: </PoppinsText>
          <PoppinsText size="md" weight="regular">{product.name}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Description:</PoppinsText>
          <PoppinsText size="md" weight="regular">{product.description}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">Price: </PoppinsText>
          <PoppinsText size="md" weight="regular">${parseFloat(product.price).toFixed(2)}</PoppinsText>
        </div>
        {product.productCategory && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Category:</PoppinsText>
            <PoppinsText size="md" weight="regular">{product.productCategory}</PoppinsText>
          </div>
        )}
        {typeof product.stock === 'number' && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Stock: </PoppinsText>
            <PoppinsText size="md" weight="regular">{product.stock}</PoppinsText>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bodyContainer">
      <TopBar title="Product Stats" showBackArrow={true} backTarget={`/product/${product ? product.id : '1'}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected product...")
        ) : error ? (
          renderGenericModal()
        ) : product ? (
          <div className="ptl-mainContainer">
            <div className="ptl-container">
              {renderPageHeader(user?.name || null)}
              <PoppinsText size="2xl" weight="bold">
                Product Stats in orders
              </PoppinsText>
              <div className="ptl-productHeaderContainer">
                <section className={detailDirection === 'row' ? 'ptl-productHeaderRowContainer' : 'ptl-productHeaderColumnContainer'}>

                    {renderImageSection()}
                    {renderProductData(product)}

                </section>
              </div>

            </div>
            <div style={{ flex: 1, width: '100%', marginTop: 8 }}>
              <div style={{ backgroundColor: '#f1ece4', flex: 1, width: '100%', height: '100%', paddingBottom: 4, marginTop: 4 }}>
                {token && (
                  <ProductInvoiceStats
                    productId={product.id}
                    token={token}
                    onStatPress={handleStatPress}
                  />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="loader-container loaderContainer">
            <IoAlertCircleOutline size={48} color="#d51f2c" />
            <PoppinsText weight="medium" style={{ marginTop: 16, color: '#d51f2c' }}>
              Product not found.
            </PoppinsText>
          </div>
        )}        
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );

}
