import '../../../index.css';
import '../../../styles/transactionListStyles.css';
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { getOrdersPortal } from "../../../api/ordersApi";
import { renderPageHeader } from '../../../components/topPageInfo';
import ErrorDisplay from "../../../components/ErrorDisplay";
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { showLoading } from '../../../components/showLoading';
import type { ApiError } from "../../../hooks/useApiError";
import { useAriaHiddenFix } from '../../../hooks/useAriaHiddenFix';
import type { Order } from "../../../types/order";
import type { User } from '../../../context/UserContext.types';
import { getApiErrorMessage, shouldRetryError } from "../../../utils/errorUtils";
import TopBar from "../../../components/TopBar";
import TabBar from "../../../components/TabBar";
import { useTabOptions } from '../../../components/tabBarOptions';

function renderTransactionHeader(totalOrders: number, totalAmount: number) {
  return (
    <div className={"tl-totalsContainer"}>
      <PoppinsText weight="medium" size={'lg'}>
        Total orders:{" "}
      </PoppinsText>
        <PoppinsText weight="bold"  size={'lg'} style={{color: "#d51f2c"}}>{totalOrders}</PoppinsText>
      <PoppinsText weight="medium" size={'lg'}>
        Total amount:{" "}
      </PoppinsText>
        <PoppinsText weight="bold"  size={'lg'} style={{color: "#d51f2c"}}>${totalAmount.toFixed(2)}</PoppinsText>
    </div>
  );
}
function renderTransactionCards(Orders: Order[], screenWidth: number, navigate: (path: string) => void) {
  return (
    // Compact list div
    <div className={"tl-compactDataRows"} >
      {Orders.map((item: Order) => (
        <div
          key={item.id}
          tabIndex={0}
          role="button"
          aria-label={`div details for order ${item.id}`}
          onClick={() => navigate(`/orderDetail/${item.id}`)}
        >
          <div className={"tl-compactItem"}>
            {/* Data per row */}  
            <div className={"tl-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
              {/* Order Id */}
              <div className={"tl-compactField"}>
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
              {/* Order Status */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Status:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{item.orderStatus}</PoppinsText>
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
function renderTransactionTable(Orders: Order[], navigate: (path: string) => void) {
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
        {Orders.length === 0 ? (
          <PoppinsText weight="regular" className={"tl-emptyText"}>No orders found.</PoppinsText>
        ) : (
          <div className={"tl-dataRows"}>
            {Orders.map((item) => (
              <div
                key={item.id}
                tabIndex={0}
                role="button"
                aria-label={`div details for order ${item.id}`}
                onClick={() => navigate(`/orderDetail/${item.id}`)}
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
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnStatus"}>{item.orderStatus}</PoppinsText>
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

export default function OrdersList({ user }: { user: User | null }) {

  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') || 'All';

  // Apply aria-hidden fix for web accessibility
  useAriaHiddenFix();

  const [token, setToken] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  
  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    setToken(storedToken);
  }, []);

  const loadOrders = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const data = await getOrdersPortal(token);
      setOrders(data);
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
    loadOrders();
  }, [token, loadOrders]);

  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const isNarrow = screenWidth < 700;

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = useNavigate();

  const filteredOrders =
    status === "All"
      ? orders
      : orders.filter(
          (ord) => ord.orderStatus.toLowerCase() === status.toLowerCase()
        );

  const totalOrders = filteredOrders.length;
  const totalAmount = filteredOrders.reduce(
    (sum, ord) => sum + Number(ord.total),
    0
  );
  // Defines the tabs and their action
  
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  return (
    <div className="bodyContainer">
      <TopBar title="Orders" showBackArrow={true} backTarget="/home" />
      <ResponsiveContainer>
      {loading ? (
        showLoading("Loading orders...")
        ) : error ? (
          <ErrorDisplay 
            error={error}
            onRetry={error.shouldRetry ? loadOrders : undefined}
            onDismiss={() => setError(null)}
          />
          ) : (
          <div className="mainContainer">
            {renderPageHeader(user?.name || null)}
            <div className={"tl-container"}>
              {/* Totals */}
              {renderTransactionHeader(totalOrders, totalAmount)}
              {filteredOrders.length === 0 ? (
                <PoppinsText weight="regular" className={"tl-emptyText"}>No orders found.</PoppinsText>
              ) : (
                isNarrow ? (
                  // Compact list div
                  renderTransactionCards(filteredOrders, screenWidth, navigate)
                ) : (
                  // Horizontal Table div
                  renderTransactionTable(filteredOrders, navigate)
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
