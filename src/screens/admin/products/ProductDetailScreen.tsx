// import AccessibilityWrapper from '../../../components/AccessibilityWrapper';
// import AppLogo from '../../../components/AppLogo';
// import PageTitle from '../../../components/PageTitle';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { IoAlertCircleOutline, IoCartOutline, IoBagOutline, IoReceiptOutline, IoImageOutline, IoCreateOutline } from 'react-icons/io5';
// import { IoAlertCircleOutline, IoCreateOutline, IoCartOutline, IoBagOutline, IoReceiptOutline, IoImageOutline } from 'react-icons/io5';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getProductByIdPortal } from '../../../api/productsApi';
import type { Product } from '../../../types/product';
import PoppinsText from '../../../components/PoppinsText';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productsStyles.css';
import '../../../styles/screenMenuStyles.css';
import { useParams, useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TabBar from '../../../components/TabBar';
import TopBar from '../../../components/TopBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
import { renderPageHeader } from '../../../components/topPageInfo';
import CustomModal from '../../../components/CustomModal';
// import ErrorDisplay from '../../../components/ErrorDisplay';

export default function ProductDetailScreen({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);
  const [preventNavigation, setPreventNavigation] = useState(false);
// Removed unused token state
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });
  
  let buttonSizeClass = 'sizeLarge';
  if (screenWidth < 524) {
    buttonSizeClass = 'sizeSmall';
  } else if (screenWidth < 1200) {
    buttonSizeClass = 'sizeMedium';
  }
  const getDetailDirection = () => {
    if (screenWidth > 768) 
      return 'row'
    else 
      return 'column';
  };

  const detailDirection = getDetailDirection();
  // const categoryItemsStyle = detailDirection === 'row' ? "category" : "categoryHidden";
  // const formatDate = (dateString: string | undefined) => {
  //   if (!dateString) return '';
  //   const date = new Date(dateString);
  //   const dd = String(date.getDate()).padStart(2, '0');
  //   const mmm = date.toLocaleString('en-US', { month: 'short' });
  //   const yyyy = date.getFullYear();
  //   return `${dd}-${mmm}-${yyyy}`;
  // };

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadingRef = useRef(false);

  const loadProduct = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(undefined);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) throw new Error('No authentication token found');

      const productData = await getProductByIdPortal(Number(productId), token);
      setProduct(productData);
    } catch (err) {
      setShowGenericDialog(true);
      let errorObj: Partial<import("../../../hooks/useApiError").ApiError> = {};
      if (typeof err === "object" && err !== null) {
        errorObj = err as import("../../../hooks/useApiError").ApiError;
      }

      const friendlyMessage = (await import("../../../utils/errorUtils")).getApiErrorMessage(errorObj);
      const canRetry = (await import("../../../utils/errorUtils")).shouldRetryError(errorObj);

      setError({
        message: friendlyMessage || (err instanceof Error ? err.message : 'Unknown error'),
        type:
          ('isSessionExpired' in errorObj && errorObj.isSessionExpired) ? 'session' :
          ('isNetworkError' in errorObj && errorObj.isNetworkError) ? 'network' :
          ('isServerError' in errorObj && errorObj.isServerError) ? 'server' :
          'unknown',
        shouldRetry: canRetry
      });
    } finally {
      setLoading(false);
      // loadingRef.current = false;
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
    // Optional: Cleanup if you need to avoid updates on disassembled components
    // return () => { loadingRef.current = false; };
  }, [loadProduct]);

  const getImageUrl = (imageUrl: string | undefined) => {
    if (!imageUrl) return undefined;
    const fullUrl = imageUrl.startsWith('http') ? imageUrl : `http://localhost:3000${imageUrl}`;
    return fullUrl;
  };

  // You can customize the navigation or filter here
  // Removed unused handleStatPress function

  const handleEditProduct = () => {
    if (product) {
      navigate(`/productEdit/${product.id}`);
    }
  };

  function renderFabEditButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleEditProduct}
          aria-label="Edit product"
          title="Edit product"
        >
          <IoCreateOutline size={28} color="#fff" />
          {screenWidth >= 1024 && (
            <PoppinsText weight="bold" className="fabText">
              Edit
            </PoppinsText>
          )}
        </button>
      </div>
    )
  }

  function renderStatisticsSection() {
    return (
      <div className={"productStatisticsContainer"}>
        <div className={"pd-header"}>
          <PoppinsText weight="bold" size={'2xl'}>
            Product statistics
          </PoppinsText>
        </div>
        <div className={"menuButtonContainer"}>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/productCartStats/${productId}`)} aria-label="Carts Stats">
            <IoCartOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Carts Stats</PoppinsText>
          </button>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/productOrderStats/${productId}`)} aria-label="Orders Stats">
            <IoBagOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Orders Stats</PoppinsText>
          </button>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/productInvoiceStats/${productId}`)} aria-label="Invoices Stats">
            <IoReceiptOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Invoices Stats</PoppinsText>
          </button>
        </div>
      </div>
    )
  }

  function renderImageSection() {
    if (!product) return null;
    return (
      <div className={detailDirection === 'row' ? "pd-detailImageContainer" : "pd-detailSmallImageContainer"}>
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
          <PoppinsText weight="regular">{product.name}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Description:</PoppinsText>
          <PoppinsText weight="regular">{product.description}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">Price: </PoppinsText>
          <PoppinsText weight="regular">${parseFloat(product.price).toFixed(2)}</PoppinsText>
        </div>
        {product.productCategory && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Category:</PoppinsText>
            <PoppinsText weight="regular">{product.productCategory}</PoppinsText>
          </div>
        )}
        {typeof product.stock === 'number' && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Stock: </PoppinsText>
            <PoppinsText weight="regular">{product.stock}</PoppinsText>
          </div>
        )}
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Status: </PoppinsText>
          <PoppinsText weight="regular">{product.productStatus}</PoppinsText>
        </div>
      </div>
    )
  }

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

  const sourceOption = localStorage.getItem('source_option') || 'home';
  if (sourceOption !== 'settings') {
    localStorage.removeItem('source_option');
    localStorage.setItem('source_option', 'products');
  }
    
  return (
    <div className="bodyContainer">
      <TopBar title="Product detail" showBackArrow={true} backTarget={`/productsList`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected product...")
        ) : error ? (
          renderGenericModal()            
        ) : product ? (
          <div className="pd-mainContainer">

            <div className="pd-container">
              {renderPageHeader(user?.name || null)}
              <div className={detailDirection === 'row' ? "pd-detailRowContainer" : "pd-detailColumnContainer"}>

                {renderImageSection()}

                {renderProductData(product)}

              </div>
            </div>

            {sourceOption !== 'settings' && renderStatisticsSection()}

            {sourceOption === 'settings' && renderFabEditButton()}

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
