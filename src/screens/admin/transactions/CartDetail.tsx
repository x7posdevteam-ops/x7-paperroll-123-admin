import '../../../index.css';
import "../../../styles/transactionDetailStyles.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { MdCreate, MdImage } from 'react-icons/md';
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { getCartByIdPortal } from "../../../api/cartsApi";
import { renderPageHeader } from '../../../components/topPageInfo';
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { showLoading } from '../../../components/showLoading';
import { useAriaHiddenFix } from '../../../hooks/useAriaHiddenFix';
import type { Cart } from "../../../types/cart";
import type { User } from '../../../context/UserContext.types';
import TopBar from "../../../components/TopBar";
import TabBar from "../../../components/TabBar";
import { useTabOptions } from '../../../components/tabBarOptions';
import ErrorDisplay from '../../../components/ErrorDisplay';

function renderEditButton (cart: Cart | null, screenWidth: number, navigate: (path: string) => void) {
  const isNarrow = screenWidth < 700;
  return (
    <div>
      {cart ? (
        isNarrow ? (
          <div className="td-editButtonContainer" style={{right: 0}}>
            <button
              className="td-editCompactButton"
              onClick={() => navigate(`/cartEdit/${cart.id}`)}
              aria-label="Edit cart"
            >
              <MdCreate size={20} color="white" />
            </button>
          </div>
        ) : (
          <div className="td-editButtonContainer">
            <button
              className="td-editButton"
              onClick={() => navigate(`/cartEdit/${cart.id}`)}
              aria-label="Edit cart"
            >
              <MdCreate size={20} color="white" />
              {!isNarrow && <PoppinsText weight="medium" className="td-editButtonText">Edit</PoppinsText>}
            </button>
          </div>
        )
      ) : null}
    </div>
  );
}
function renderTransactionHeader(cart: Cart | null, screenWidth: number) {
  return (
    <>
      {/* Edit Button */}
      {!cart ? (
        <PoppinsText className={"td-emptyText"}>Cart not found.</PoppinsText>
      ) : (
        <div style={{ display: "contents" }}>

          {/* Sub-title */}
          <PoppinsText weight="semiBold" size={'2xl'} className={`${"td-subtitle"} ${"td-subtitleCentered"}`}>
            Cart #{cart.id}
          </PoppinsText>          

          {/* Cart Information */}
          <div className={"td-totalsContainer"} style={{ flexDirection: screenWidth < 500 ? 'column' : 'row', gap: screenWidth < 500 ? 2 : 20 }}>
            <div className={"td-totalsContainerLeft"}>
              <div className={"td-totalsContainerCentered"}>
                <PoppinsText weight="medium" size={'lg'}>Merchant:{" "}</PoppinsText>
                <PoppinsText weight="semiBold" size={'lg'} style={{color: "#d51f2c"}}>{cart.merchant?.merchantId ?? "-"}</PoppinsText>
              </div>
              <div className={"td-totalsContainerCentered"}>
                <PoppinsText weight="medium" size={'lg'}>User:{" "}</PoppinsText>
                <PoppinsText weight="semiBold" size={'lg'} style={{color: "#d51f2c"}}>{cart.user?.email ?? "-"}</PoppinsText>
              </div>
            </div>
            <div className={"td-totalsContainerRight"} style={{ flexDirection: screenWidth > 500 ? 'column' : 'row' }}>
              <div className={"td-totalsContainerCentered"}>
                <PoppinsText weight="medium" size={'lg'}>Total:{" "}</PoppinsText>
                <PoppinsText weight="bold" size={'lg'} style={{color: "#d51f2c"}}>${cart.total}</PoppinsText>
              </div>
              <div className={"td-totalsContainerCentered"}>
                <PoppinsText weight="medium" size={'lg'}>Status:{" "}</PoppinsText>
                <PoppinsText weight="semiBold" size={'lg'} style={{color: "#d51f2c"}}>{cart.cartStatus}</PoppinsText>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function renderTransactionCards(cart: Cart, screenWidth: number) {
  return (
    <div className={"td-compactDataRows"}>
      <div className={"td-cardsContainer"}>
        {cart.items && cart.items.length > 0 ? (
          cart.items.map((item, index) => (
            <div key={item.id || index} className={"td-compactItem"}>
              <div className={"td-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
                <div className={"td-compactField"} >
                  <PoppinsText weight="medium" className={"td-compactLabel"}>Item No:</PoppinsText>
                  <PoppinsText weight="regular" className={"td-compactValue"}>{item.itemNo ?? "N/A"}</PoppinsText>
                </div>
                <div className={"td-compactField"}>
                  <PoppinsText weight="medium" className={"td-compactLabel"}>Product:</PoppinsText>
                  <PoppinsText weight="regular" className={"td-compactValue"}>{item.product.name ?? "N/A"}</PoppinsText>
                </div>
                <div className={"td-compactField"}>
                  <PoppinsText weight="medium" className={"td-compactLabel"}>Quantity:</PoppinsText>
                  <PoppinsText weight="regular" className={"td-compactValue"}>{item.quantity ?? 0}</PoppinsText>
                </div>
                <div className={"td-compactField"}>
                  <PoppinsText weight="medium" className={"td-compactLabel"}>Price:</PoppinsText>
                  <PoppinsText weight="regular" className={"td-compactValue"}>${item.price ?? 0}</PoppinsText>
                </div>
                <div className={"td-compactField"}>
                  <PoppinsText weight="medium" className={"td-compactLabel"}>Sub-total:</PoppinsText>
                  <PoppinsText weight="semiBold" className={"td-compactValue"}>
                    ${((Number(item.price) || 0) * (Number(item.quantity) || 0)).toFixed(2)}
                  </PoppinsText>
                </div>
                <div className={"td-compactFieldStatus"}>
                  <PoppinsText weight="medium" className={"td-compactLabel"}>Status:</PoppinsText>
                  <PoppinsText weight="semiBold" className={"td-compactValue"} style={{ color: 'red' }}>{item.cartItemStatus ?? "N/A"}</PoppinsText>
                </div>
              </div>
            </div>
          ))
        ) : (
          <PoppinsText className={"td-emptyText"}>No detail items found.</PoppinsText>
        )}
      </div>
    </div>
  )
}
function renderTransactionTable(cart: Cart) {
  return (
    // table for large screens
    // Header row for table
    <div>
      {/* Horizontal Table div */}
      <div className={"td-dataRows"}>
        {/* table for large screens */}
        <div>
          <div className={"td-headerRow"}>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min100"}>Image</PoppinsText>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min60"}>Item No</PoppinsText>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min120"}>Product</PoppinsText>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min60"}>Quantity</PoppinsText>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min80"}>Price</PoppinsText>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min80"}>Sub-total</PoppinsText>
            <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min100"}>Status</PoppinsText>
          </div>
          <div className={"td-table"}>
            {cart.items && cart.items.length > 0 ? (
              cart.items.map((item, index) => (
                <div key={item.id || index} className={"td-dataRow"} style={{ justifyContent: 'space-between' }}>
                  <div className={"td-detailSmallImageContainer td-dataCell-min100"}>
                    {item.product.imageUrl ? (
                      <img
                        src={getImageUrl(item.product.imageUrl)}
                        className={"td-image"}
                        alt={item.product.name}
                      />
                    ) : (
                      <div className={"td-imagePlaceholder"}>
                        <MdImage size={48} color="#999" />
                        <PoppinsText weight="regular" className={"td-imagePlaceholderText"}>
                          No Image
                        </PoppinsText>
                      </div>
                    )}                  
                  </div>
                  <PoppinsText className={"td-dataCell td-dataCell-min60"} style={{ textAlign: 'center' }}>{item.itemNo ?? "N/A"}</PoppinsText>
                  <PoppinsText className={"td-dataCell td-dataCell-min120"} style={{ flex: 1, textAlign: 'center' }}>{item.product?.name ?? "N/A"}</PoppinsText>
                  <PoppinsText className={"td-dataCell td-dataCell-min60"} style={{ flex: 1, textAlign: 'center' }}>{item.quantity ?? 0}</PoppinsText>
                  <PoppinsText weight="semiBold" className={"td-dataCell td-dataCell-min80"} style={{ flex: 1, textAlign: 'center' }}>${item.price ?? "0.00"}</PoppinsText>
                  <PoppinsText weight="bold" className={"td-dataCell td-dataCell-min80"} style={{ flex: 1, textAlign: 'center' }}>
                    ${((Number(item.price) || 0) * (Number(item.quantity) || 0)).toFixed(2)}
                  </PoppinsText>
                  <PoppinsText weight="semiBold" className={"td-dataCell td-dataCell-min100"} style={{ flex: 1, textAlign: 'center', color: "red" }}>{item.cartItemStatus ?? "N/A"}</PoppinsText>
                </div>
              ))
            ) : (
              <PoppinsText className={"td-emptyText"}>No detail items found.</PoppinsText>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
const getImageUrl = (imageUrl: string | undefined) => {
  if (!imageUrl) return undefined;
  return imageUrl.startsWith('http') ? imageUrl : `http://localhost:3000${imageUrl}`;
};

export default function CartDetail({ user }: { user: User | null }) {
  const { cartId, fromEdit } = useParams<{ cartId: string; fromEdit?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Apply aria-hidden fix for web accessibility
  useAriaHiddenFix();

  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const loadingRef = useRef(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const isNarrow = screenWidth < 700;

  // Defines the tabs and their action
  
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  // Listen for screen dimension changes
  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Function to load the cart
  const loadCart = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(undefined);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) throw new Error('No authentication token found');

      const cartData = await getCartByIdPortal(parseInt(cartId || '0'), token);
      if (cartData.items && Array.isArray(cartData.items)) {
        cartData.items.sort((a, b) => (a.itemNo ?? 0) - (b.itemNo ?? 0));
      }
      setCart(cartData);
    } catch (err: unknown) {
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
      loadingRef.current = false;
    }
  }, [cartId]);

  // Load cart when component mounts or gains focus
  
  useEffect(() => { loadCart(); }, [loadCart]);

  // Handle fromEdit param cleanup (prevent multiple loads)

  useEffect(() => {
    if (fromEdit) {
      console.log('Came from Edit screen - clearing fromEdit to prevent re-renders');
      // Redirects to the same route without the fromEdit parameter
      const params = new URLSearchParams(location.search);
      params.delete('fromEdit');
      navigate(`${location.pathname}?${params.toString()}`, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);


  return (
    <div className="bodyContainer">
      <TopBar title="Cart Details" showBackArrow={true} backTarget="/cartsList" />
      <ResponsiveContainer>
      {loading ? (
        showLoading("Loading selected cart...")
        ) : error ? (
          <ErrorDisplay 
            error={error}
            onRetry={error && typeof error.shouldRetry === 'boolean' && error.shouldRetry ? loadCart : undefined}
            onDismiss={() => setError(undefined)}
          />
        ) : (
          <div className="td-mainContainer">
            {renderPageHeader(user?.name || null)}
            <div className={"td-container"}>
              {/* Edit Button */}
              {renderTransactionHeader(cart, screenWidth)}
              {/* Items Section Title */}
              <PoppinsText weight="semiBold" size={'xl'} className={"td-subtitle td-subtitleCenteredWithTopMargin"}>
                Cart Items
              </PoppinsText>
              {!cart ? (
                <PoppinsText weight="regular" className={"td-emptyText"}>Cart not found.</PoppinsText>
              ) : isNarrow ? (
                // Compact list div
                renderTransactionCards(cart, screenWidth)
              ) : (
                // Table view for large screens - Use Map instead of FlatList inside ScrollView
                renderTransactionTable(cart)
              )}
            </div>
            {renderEditButton(cart, screenWidth, navigate)}
          </div>
        )
      }
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}
