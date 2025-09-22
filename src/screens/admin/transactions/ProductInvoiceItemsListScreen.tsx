import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { useEffect, useState } from 'react';
import { getProductInvoiceItemsApi } from '../../../api/productsApi';
import { renderPageHeader } from '../../../components/topPageInfo';
import type { InvoiceItem } from '../../../types/invoice';
import type { Product } from '../../../types/product';
import PoppinsText from '../../../components/PoppinsText';
import '../../../styles/transactionDetailStyles.css';
import '../../../styles/productsStyles.css';
import '../../../styles/ProductTransactionItemsListStyles.css';
import type { User } from '../../../context/UserContext.types';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { showLoading } from '../../../components/showLoading';
import CustomModal from '../../../components/CustomModal';
import { IoImageOutline } from 'react-icons/io5';

export const ProductInvoiceItemsListScreen = ({ user }: { user: User | null }) => {
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') || 'ALL';

  const [token, setToken] = useState<string | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);

  const getDetailDirection = () => (screenWidth > 768 ? 'row' : 'column');
  const isNarrow = screenWidth < 1024;
  const detailDirection = getDetailDirection();
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setToken(localStorage.getItem('access_token'));
  }, []);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    setError(null);
    getProductInvoiceItemsApi(parseInt(productId || '0'), token)
      .then((data: Product & { invoiceItems: InvoiceItem[] }) => {
        setProduct(data);
        setItems(status === 'ALL' ? data.invoiceItems.filter(item => (item.invoiceId !== null)) : data.invoiceItems.filter((item: InvoiceItem) => (item.invoiceItemStatus === status) && (item.invoiceId !== null)));
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Error loading items'))
      .finally(() => setLoading(false));
  }, [productId, status, token]);
  
  const getImageUrl = (imageUrl: string | undefined) => {
    if (!imageUrl) return undefined;
    return imageUrl.startsWith('http') ? imageUrl : `http://localhost:3000${imageUrl}`;
  };

  function renderGenericModal (error: string  | null) {
    return (
      <CustomModal
        visible={showGenericDialog}
        title="Error"
        message={error || "An unexpected error occurred."}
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

  function renderImageSection() {
    if (!product) return null;
    if (detailDirection === 'column') return null;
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

  const handleCartItemPress = (invoiceId: number | 0) => {
    navigate(`/invoiceDetail/${invoiceId}`);
  };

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
  function renderTransactionCards(screenWidth: number) {
    return (
    <div className={"ptl-compactDataRows"} style={{  maxHeight: screenWidth < 768 ? 'calc(100vh - 420px)' : 'calc(100vh - 430px)' }}>
      <div className={"td-cardsContainer"}>
        {items.map((item, index) => (
          <button
            key={item.id}
            className="td-compact-item"
            style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: 0, marginBottom: 8 }}
            aria-label={`View details for invoice ${item.invoiceId}`}
            // onClick={() => window.location.href = `/invoice/${item.invoiceId}`}
          >
            <div key={item.id || index} className={"td-compactItem"}>
              <button className="ps-cell" onClick={() => handleCartItemPress(item.invoiceId)} aria-label="Show invoice detail">

                <div className={"td-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
                  <div className="td-compactField">
                    <PoppinsText weight="medium" className="td-compact-label">Cart:</PoppinsText>
                    <PoppinsText weight="regular" className="td-compact-value">{item.invoiceId ? item.invoiceId : '-'}</PoppinsText>
                  </div>
                  <div className="td-compactField">
                    <PoppinsText weight="medium" className="td-compact-label">Item No.:</PoppinsText>
                    <PoppinsText weight="regular" className="td-compact-value">{item.itemNo ? item.itemNo : '-'}</PoppinsText>
                  </div>
                  <div className="td-compactField">
                    <PoppinsText weight="medium" className="td-compact-label">Quantity:</PoppinsText>
                    <PoppinsText weight="regular" className="td-compact-value">{item.quantity}</PoppinsText>
                  </div>
                  <div className="td-compactField">
                    <PoppinsText weight="medium" className="td-compact-label">Price:</PoppinsText>
                    <PoppinsText weight="regular" className="td-compact-value">${item.price}</PoppinsText>
                  </div>
                  <div className="td-compactField">
                    <PoppinsText weight="medium" className="td-compact-label">Status:</PoppinsText>
                    <PoppinsText weight="regular" className="td-compact-value">{item.invoiceItemStatus}</PoppinsText>
                  </div>
                </div>
              </button>
            </div>
          </button>
        ))}

      </div>
    </div>
    )
  }

  function renderTransactionTable() {
    return (
      <div>
        <div className={"td-dataRows"}>
          <div>
            <div className="td-headerRow">
              <PoppinsText weight="bold" className="td-headerCell td-headerCellCentered td-dataCell-min100">Cart</PoppinsText>
              <PoppinsText weight="bold" className="td-headerCell td-headerCellCentered td-dataCell-min60">Item No.</PoppinsText>
              <PoppinsText weight="bold" className="td-headerCell td-headerCellCentered td-dataCell-min80">Product Qty</PoppinsText>
              <PoppinsText weight="bold" className="td-headerCell td-headerCellCentered td-dataCell-min100">Price</PoppinsText>
              <PoppinsText weight="bold" className="td-headerCell td-headerCellCentered td-dataCell-min120">Status</PoppinsText>
            </div>
            <div className={"ptl-table"}>

              {items.map((item) => (
                <button
                  key={item.id}
                  className="td-dataRow"
                  style={{ width: '100%', textAlign: 'left', background: 'none', padding: 4, cursor: 'pointer' }}
                  aria-label={`View details for invoice ${item.invoiceId}`}
                  onClick={() => handleCartItemPress(item.invoiceId)}
                >
                  <PoppinsText weight="regular" className="td-dataCell td-dataCellCentered td-dataCell-min100">{item.invoiceId ? item.invoiceId : '-'}</PoppinsText>
                  <PoppinsText weight="regular" className="td-dataCell td-dataCellCentered td-dataCell-min60">{item.itemNo}</PoppinsText>
                  <PoppinsText weight="regular" className="td-dataCell td-dataCellCentered td-dataCell-min80">{item.quantity}</PoppinsText>
                  <PoppinsText weight="regular" className="td-dataCell td-dataCellCentered td-dataCell-min100">{item.price}</PoppinsText>
                  <PoppinsText weight="regular" className="td-dataCell td-dataCellCentered td-dataCell-min120">{item.invoiceItemStatus}</PoppinsText>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="bodyContainer">
      <TopBar title="Invoice Items" showBackArrow={true} backTarget={`/productInvoiceStats/${productId}`} />
      <ResponsiveContainer>
      {loading ? (
        showLoading("Loading filtered items invoices with selected product...")
        ) : error ? (
          <>{renderGenericModal(error)}</>
        ) : (
          <div className="ptl-mainContainer">
            <div className="ptl-container">
              {renderPageHeader(user?.name || null)}
              <PoppinsText size={'xl'} weight="bold" >
                Product in {status} invoices items
              </PoppinsText>
              <div className="ptl-productHeaderContainer">
                <section className={detailDirection === 'row' ? 'ptl-productHeaderRowContainer' : 'ptl-productHeaderColumnContainer'}>

                    {renderImageSection()}
                    {renderProductData(product)}

                </section>
              </div>
              <PoppinsText weight="semiBold" size={'lg'} style={{ marginTop: 16 }}>
                {status} Carts Items for this product
              </PoppinsText>
              <div style={{ width: '100%', marginTop: 16 }}>
                {/* <PoppinsText weight="bold" className="items-title">{status} Carts Items for this product</PoppinsText> */}
                {items.length === 0 ? (
                  <PoppinsText>No items found.</PoppinsText>
                ) : isNarrow ? (
                  // Compact list div
                  renderTransactionCards(screenWidth)
                ) : (
                  renderTransactionTable()
                )}
              </div>
          </div>
        </div>
        )}
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}

export default ProductInvoiceItemsListScreen;