import '../../../index.css';
import '../../../styles/transactionListStyles.css';
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { getCartsPortal } from "../../../api/cartsApi";
import { renderPageHeader } from '../../../components/topPageInfo';
import ErrorDisplay from "../../../components/ErrorDisplay";
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { showLoading } from '../../../components/showLoading';
import type { ApiError } from "../../../hooks/useApiError";
import { useAriaHiddenFix } from '../../../hooks/useAriaHiddenFix';
import type { Cart } from "../../../types/cart";
import type { User } from '../../../context/UserContext.types';
import { getApiErrorMessage, shouldRetryError } from "../../../utils/errorUtils";
import TopBar from "../../../components/TopBar";
import TabBar from "../../../components/TabBar";
import { useTabOptions } from '../../../components/tabBarOptions';

function renderTransactionHeader(totalCarts: number, totalAmount: number) {
  return (
    <div className={"tl-totalsContainer"}>
      <PoppinsText weight="medium" size={'lg'}>
        Total carts:{" "}
      </PoppinsText>
      <PoppinsText weight="bold"  size={'lg'} style={{color: "#d51f2c"}}>{totalCarts}</PoppinsText>
      <PoppinsText weight="medium" size={'lg'}>
        Total amount:{" "}
      </PoppinsText>
      <PoppinsText weight="bold"  size={'lg'} style={{color: "#d51f2c"}}>${totalAmount.toFixed(2)}</PoppinsText>
    </div>
  );
}
function renderTransactionCards(Carts: Cart[], screenWidth: number, navigate: (path: string) => void) {
  return (
    // Compact list div
    <div className={"tl-compactDataRows"} >
      {Carts.map((item: Cart) => (
        <div
          key={item.id}
          tabIndex={0}
          role="button"
          aria-label={`div details for cart ${item.id}`}
          onClick={() => navigate(`/cartDetail/${item.id}`)}
        >
          <div className={"tl-compactItem"} >
            {/* Data per row */}  
            <div className={"tl-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
              {/* Cart Id */}
              <div className={"tl-compactField"} >
                <PoppinsText weight="medium" className={"tl-compactLabel"}>ID:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{item.id}</PoppinsText>
              </div>
              {/* Merchant Id */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Merchant:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{item.merchant?.merchantId ?? "-"}</PoppinsText>
              </div>
              {/* email */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>User:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{item.user?.email ?? "-"}</PoppinsText>
              </div>
              {/* Total amount */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Total:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>${item.total}</PoppinsText>
              </div>
              {/* Invoice Status */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Status:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{item.cartStatus}</PoppinsText>
              </div>
              {/* Items Quantity  */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Items:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{item.items.length}</PoppinsText>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
function renderTransactionTable(Carts: Cart[], navigate: (path: string) => void) {
  return (
    // table for large screens
    // Header row for table
    <div>
      {/* Horizontal Table div */}
      <div className={"tl-dataRows"}>
        {/* table for large screens */}
        {/* Header row for table */}
        <div className={"tl-headerRow"}>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min60"}>ID</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min120"}>Merchant</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min180"}>User</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min100"}>Total</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min120"}>Status</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min80"}>Items</PoppinsText>
        </div>
        {/* details rows for table */}
        {Carts.length === 0 ? (
          <PoppinsText weight="regular" className={"tl-emptyText"}>No carts found.</PoppinsText>
        ) : (
          <div className={"tl-dataRows"}>
            {Carts.map((item) => (
              <div
                key={item.id}
                tabIndex={0}
                role="button"
                aria-label={`div details for cart ${item.id}`}
                onClick={() => navigate(`/cartDetail/${item.id}`)}
              >
                {/* Data cells for each row */}
                <div className={"tl-dataRow"}>
                  {/* Cart Id */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnId"} >{item.id}</PoppinsText>
                  {/* Merchant Id */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnMerchant"}>{item.merchant?.merchantId ?? "-"}</PoppinsText>
                  {/* User Email */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnUser"}>{item.user?.email ?? "-"}</PoppinsText>
                  {/* Total Amount */}
                  <PoppinsText weight="semiBold" className={"tl-dataCell tl-columnTotal"}>${item.total}</PoppinsText>
                  {/* Cart Status */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnStatus"}>{item.cartStatus}</PoppinsText>
                  {/* Items Quantity */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnItems"}>{item.items.length}</PoppinsText>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
export default function CartsList({ user }: { user: User | null }) {

  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') || 'All';

  // Apply aria-hidden fix for web accessibility
  useAriaHiddenFix();

  const [token, setToken] = useState<string | null>(null);
  const [carts, setCarts] = useState<Cart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  // const userRole = user?.role || 'user';
  // const userScope = user?.scope || 'portal';

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    setToken(storedToken);
  }, []);

  const loadCarts = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const data = await getCartsPortal(token); 
      setCarts(data);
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
    if (!token) return;
    loadCarts();
  }, [token, loadCarts]);

  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const isNarrow = screenWidth < 700;

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = useNavigate();

  const filteredCarts =
    status === "All"
      ? carts
      : carts.filter(
          (cart) => cart.cartStatus.toLowerCase() === status.toLowerCase()
        );

  const totalCarts = filteredCarts.length;
  const totalAmount = filteredCarts.reduce(
    (sum, cart) => sum + Number(cart.total),
    0
  );
  // Defines the tabs and their action
  
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  return (
    <div className="bodyContainer">
      <TopBar title="Carts" showBackArrow={true} backTarget="/home" />
      <ResponsiveContainer>
      {loading ? (
        showLoading("Loading carts...")
        ) : error ? (
          <ErrorDisplay 
            error={error}
            onRetry={error.shouldRetry ? loadCarts : undefined}
            onDismiss={() => setError(null)}
          />
          ) : (
          <div className="tl-mainContainer">
            {renderPageHeader(user?.name || null)}
            <div className={"tl-container"}>
              {/* Totals */}
              {renderTransactionHeader(totalCarts, totalAmount)}
              {filteredCarts.length === 0 ? (
                <PoppinsText weight="regular" className={"tl-emptyText"}>No carts found.</PoppinsText>
              ) : (
                isNarrow ? (
                  // Compact list div
                  renderTransactionCards(filteredCarts, screenWidth, navigate)
                ) : (
                  // Horizontal Table div
                  renderTransactionTable(filteredCarts, navigate)
                )
              )}
            </div>
            {/* </AccessibilityWrapper> */}
        </div>
        )
      }      
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}