import '../../../index.css';
import '../../../styles/homeScreen.css';
import { useEffect, useState } from 'react';
import { getCartsPortal } from '../../../api/cartsApi';
import { getInvoicesPortal } from '../../../api/invoicesApi';
import { getOrdersPortal } from '../../../api/ordersApi';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import {useTabOptions} from '../../../components/tabBarOptions'
import AppLogo from '../../../components/AppLogo';
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { CartStatus } from '../../../constants/cartStatus.enum';
import { InvoiceStatus } from '../../../constants/invoiceStatus.enum';
import { OrderStatus } from '../../../constants/orderStatus.enum';
import type { User } from '../../../context/UserContext.types';
import type { Cart } from '../../../types/cart';
import type { Invoice } from '../../../types/invoice';
import type { Order } from '../../../types/order';
import { useNavigate } from 'react-router-dom';
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function calcInvAmountByStatus(invoices: Invoice[], status: string): number {
  return invoices.reduce(
    (acc, inv) =>
      inv.invoiceStatus === status
        ? acc + Number(inv.total || 0)
        : acc,
    0
  );
}

function calcOrdAmountByStatus(orders: Order[], status: string): number {
  return orders.reduce(
    (acc, ord) =>
      ord.orderStatus === status
        ? acc + Number(ord.total || 0)
        : acc,
    0
  );
}

function calcCartAmountByStatus(carts: Cart[], status: string): number {
  return carts.reduce(
    (acc, cart) =>
      cart.cartStatus === status
        ? acc + Number(cart.total || 0)
        : acc,
    0
  );
}

export default function HomeScreen({ user }: { user: User | null }) {
  const [token, setToken] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [carts, setCarts] = useState<Cart[]>([]);
  const navigate = useNavigate();
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  
  // Defines the tabs and their action

  const tabs = useTabOptions({ role: String(user?.role) || '' });

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setToken(token);
  }, []);

  useEffect(() => {
    if (token) {
      getInvoicesPortal(token).then(setInvoices).catch(() => setInvoices([]));
      getOrdersPortal(token).then(setOrders).catch(() => setOrders([]));
      getCartsPortal(token).then(setCarts).catch(() => setCarts([]));
    }
  }, [token]);

  // // Responsive styles
  const widthType = screenWidth > 768 ? 'big' : 'small';
  const labelClass = widthType === 'small' ? 'widgetLabel' : 'widgetBigLabel';
  const valueClass = widthType === 'small' ? 'widgetValue' : 'widgetBigValue';
  const barClass = widthType === 'small' ? 'bar' : 'bigBar';
  const graphLabelClass = widthType === 'small' ? 'graphLabel' : 'graphBigLabel';
  const graphLabelsClass = widthType === 'small' ? 'graphLabels' : 'graphBigLabels';
  const widgetBox = widthType === 'small' ? 'widgetBox' : 'widgetBigBox';

  // Build Invoices statistics  

  const InvoicesCount = invoices.length;
  const pendingInvCount = invoices.filter(inv => inv.invoiceStatus === InvoiceStatus.PENDING_REVIEW).length;
  const paidInvCount = invoices.filter(inv => inv.invoiceStatus === InvoiceStatus.PAID).length;
  const cancelledInvCount = invoices.filter(inv => inv.invoiceStatus === InvoiceStatus.CANCELLED).length;
  const overdueInvCount = invoices.filter(inv => inv.invoiceStatus === InvoiceStatus.OVERDUE).length;

  const pendingInvAverage = InvoicesCount > 0 ? (pendingInvCount / InvoicesCount) * 100 : 0;
  const paidInvAverage = InvoicesCount > 0 ? (paidInvCount / InvoicesCount) * 100 : 0;
  const cancelledInvAverage = InvoicesCount > 0 ? (cancelledInvCount / InvoicesCount) * 100 : 0;
  const overdueInvAverage = InvoicesCount > 0 ? (overdueInvCount / InvoicesCount) * 100 : 0;

  const InvAmount = invoices.reduce((acc, inv) => acc + Number(inv.total || 0), 0);
  const InvAmountFormatted = formatCurrency(InvAmount);

  const pendingInvAmount = calcInvAmountByStatus(invoices, InvoiceStatus.PENDING_REVIEW);
  const pendingInvAmountFormatted = formatCurrency(pendingInvAmount);

  const paidInvAmount = calcInvAmountByStatus(invoices, InvoiceStatus.PAID);
  const paidInvAmountFormatted = formatCurrency(paidInvAmount);
  
  const cancelledInvAmount = calcInvAmountByStatus(invoices, InvoiceStatus.CANCELLED);
  const cancelledInvAmountFormatted = formatCurrency(cancelledInvAmount);

  const overdueInvAmount = calcInvAmountByStatus(invoices, InvoiceStatus.OVERDUE);
  const overdueInvAmountFormatted = formatCurrency(overdueInvAmount);

  const pendingInvAmountAverage = InvAmount > 0 ? (pendingInvAmount / InvAmount) * 100 : 0;
  const paidInvAmountAverage = InvAmount > 0 ? (paidInvAmount / InvAmount) * 100 : 0;
  const cancelledInvAmountAverage = InvAmount > 0 ? (cancelledInvAmount / InvAmount) * 100 : 0;
  const overdueInvAmountAverage = InvAmount > 0 ? (overdueInvAmount / InvAmount) * 100 : 0;

  // Build Orders statistics  

  const OrdersCount = orders.length;
  const pendingOrdCount = orders.filter(ord => ord.orderStatus === OrderStatus.PENDING).length;
  const shippedOrdCount = orders.filter(ord => ord.orderStatus === OrderStatus.SHIPPED).length;
  const deliveredOrdCount = orders.filter(ord => ord.orderStatus === OrderStatus.DELIVERED).length;
  const cancelledOrdCount = orders.filter(ord => ord.orderStatus === OrderStatus.CANCELLED).length;

  const pendingOrdAverage = OrdersCount > 0 ? (pendingOrdCount / OrdersCount) * 100 : 0;
  const shippedOrdAverage = OrdersCount > 0 ? (shippedOrdCount / OrdersCount) * 100 : 0;
  const deliveredOrdAverage = OrdersCount > 0 ? (deliveredOrdCount / OrdersCount) * 100 : 0;
  const cancelledOrdAverage = OrdersCount > 0 ? (cancelledOrdCount / OrdersCount) * 100 : 0;

  const OrdAmount = orders.reduce((acc, ord) => acc + Number(ord.total || 0), 0);
  const OrdAmountFormatted = formatCurrency(OrdAmount);

  const pendingOrdAmount = calcOrdAmountByStatus(orders, OrderStatus.PENDING);
  const pendingOrdAmountFormatted = formatCurrency(pendingOrdAmount);

  const shippedOrdAmount = calcOrdAmountByStatus(orders, OrderStatus.SHIPPED);
  const shippedOrdAmountFormatted = formatCurrency(shippedOrdAmount);

  const deliveredOrdAmount = calcOrdAmountByStatus(orders, OrderStatus.DELIVERED);
  const deliveredOrdAmountFormatted = formatCurrency(deliveredOrdAmount);

  const cancelledOrdAmount = calcOrdAmountByStatus(orders, OrderStatus.CANCELLED);
  const cancelledOrdAmountFormatted = formatCurrency(cancelledOrdAmount);

  const pendingOrdAmountAverage = OrdAmount > 0 ? (pendingOrdAmount / OrdAmount) * 100 : 0;
  const shippedOrdAmountAverage = OrdAmount > 0 ? (shippedOrdAmount / OrdAmount) * 100 : 0;
  const deliveredOrdAmountAverage = OrdAmount > 0 ? (deliveredOrdAmount / OrdAmount) * 100 : 0;
  const cancelledOrdAmountAverage = OrdAmount > 0 ? (cancelledOrdAmount / OrdAmount) * 100 : 0;

  // Build Carts statistics

  const CartsCount = carts.length;
  const activeCartCount = carts.filter(cart => cart.cartStatus === CartStatus.ACTIVE).length;
  const abandonedCartCount = carts.filter(cart => cart.cartStatus === CartStatus.ABANDONED).length;
  const expiredCartCount = carts.filter(cart => cart.cartStatus === CartStatus.EXPIRED).length;
  const cancelledCartCount = carts.filter(cart => cart.cartStatus === CartStatus.CANCELLED).length;

  const activeCartAverage = CartsCount > 0 ? (activeCartCount / CartsCount) * 100 : 0;
  const abandonedCartAverage = CartsCount > 0 ? (abandonedCartCount / CartsCount) * 100 : 0;
  const expiredCartAverage = CartsCount > 0 ? (expiredCartCount / CartsCount) * 100 : 0;
  const cancelledCartAverage = CartsCount > 0 ? (cancelledCartCount / CartsCount) * 100 : 0;

  const CartAmount = carts.reduce((acc, cart) => acc + Number(cart.total || 0), 0);
  const CartAmountFormatted = formatCurrency(CartAmount);

  const activeCartAmount = calcCartAmountByStatus(carts, CartStatus.ACTIVE);
  const activeCartAmountFormatted = formatCurrency(activeCartAmount);

  const abandonedCartAmount = calcCartAmountByStatus(carts, CartStatus.ABANDONED);
  const abandonedCartAmountFormatted = formatCurrency(abandonedCartAmount);

  const expiredCartAmount = calcCartAmountByStatus(carts, CartStatus.EXPIRED);
  const expiredCartAmountFormatted = formatCurrency(expiredCartAmount);

  const cancelledCartAmount = calcCartAmountByStatus(carts, CartStatus.CANCELLED);
  const cancelledCartAmountFormatted = formatCurrency(cancelledCartAmount);

  const activeCartAmountAverage = CartAmount > 0 ? (activeCartAmount / CartAmount) * 100 : 0;
  const abandonedCartAmountAverage = CartAmount > 0 ? (abandonedCartAmount / CartAmount) * 100 : 0;
  const expiredCartAmountAverage = CartAmount > 0 ? (expiredCartAmount / CartAmount) * 100 : 0;
  const cancelledCartAmountAverage = CartAmount > 0 ? (cancelledCartAmount / CartAmount) * 100 : 0;

  localStorage.removeItem('source_option');
  localStorage.setItem('source_option', 'home');

  // Render the component

  return (
    <div className="bodyContainer">
      <TopBar title="Dashboard" showBackArrow={false} backTarget="/home" />
      <ResponsiveContainer>
        <div className="mainContainer">
          <div className="pageTopTitleContainer">
            <AppLogo />
            <PoppinsText weight="medium" className="welcome">
              Welcome, {user?.name}
            </PoppinsText>
          </div>
          <div className="homeContainer">
            {/* Render invoices statistics */}

            <PoppinsText weight="bold" size={'3xl'} className="sectionTitle">Invoices</PoppinsText>
            {/* Widgets */}
            <div className='transactionContainer'>

              <div className="widgetsContainer">
                <button
                  className={widgetBox}
                  onClick={() => navigate('/InvoicesList')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Qty</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{invoices.length}</PoppinsText>
                  <PoppinsText weight="medium" className={labelClass}>Amount</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{InvAmountFormatted}</PoppinsText>
                </button>

                <button
                  className={widgetBox}
                  onClick={() => navigate(`/InvoicesList?status=Pending Review`)}
                >
                  <PoppinsText weight="medium" className={labelClass}>Pending</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingInvCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingInvAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingInvAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingInvAmountAverage.toFixed(1)}%</PoppinsText>
                </button>

                <button
                  className={widgetBox}
                  onClick={() => navigate('/InvoicesList?status=Paid')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Paid</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{paidInvCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{paidInvAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{paidInvAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{paidInvAmountAverage.toFixed(1)}%</PoppinsText>
                </button>     

                <button
                  className={widgetBox}
                  onClick={() => navigate('/InvoicesList?status=Cancelled')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Cancel</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledInvCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledInvAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledInvAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledInvAmountAverage.toFixed(1)}%</PoppinsText>
                </button>

                <button
                  className={widgetBox}
                  onClick={() => navigate('/InvoicesList?status=Overdue')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Overdue</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{overdueInvCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{overdueInvAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{overdueInvAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{overdueInvAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
              </div>

              {/* Graph simulation */}

              <div className="graphContainer">
                <PoppinsText weight="bold" size={'xl'} className="graphTitle">Invoices Graph</PoppinsText>
                <div className="barGraph">
                  <div className={`${barClass} bar-pending`} style={{ height: `${pendingInvAverage}%` }} />
                  <div className={`${barClass} bar-paid`} style={{ height: `${paidInvAverage}%` }} />
                  <div className={`${barClass} bar-cancelled`} style={{ height: `${cancelledInvAverage}%` }} />
                  <div className={`${barClass} bar-overdue`} style={{ height: `${overdueInvAverage}%` }} />
                </div>
                <div className={graphLabelsClass}>
                  <PoppinsText weight="regular" className={graphLabelClass}>Pending</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Paid</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Cancel</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Overdue</PoppinsText>
                </div>
              </div>
            </div>

            {/* Render orders statistics */}

            <PoppinsText weight="bold" size={'3xl'} className="sectionTitle">Orders</PoppinsText>
            {/* Widgets */}
            <div className='transactionContainer'>

              <div className="widgetsContainer">
                <button
                  className={widgetBox}
                  onClick={() => navigate('/OrdersList')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Qty</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{orders.length}</PoppinsText>
                  <PoppinsText weight="medium" className={labelClass}>Amount</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{OrdAmountFormatted}</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/OrdersList?status=Pending')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Pending</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingOrdCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingOrdAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingOrdAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{pendingOrdAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/OrdersList?status=Shipped')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Shipped</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{shippedOrdCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{shippedOrdAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{shippedOrdAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{shippedOrdAmountAverage.toFixed(1)}%</PoppinsText>
                </button>        
                <button
                  className={widgetBox}
                  onClick={() => navigate('/OrdersList?status=Delivered')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Deliver</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{deliveredOrdCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{deliveredOrdAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{deliveredOrdAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{deliveredOrdAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/OrdersList?status=Cancelled')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Cancel</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledOrdCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledOrdAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledOrdAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledOrdAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
              </div>
                    {/* Graph simulation */}
              <div className="graphContainer">
                <PoppinsText weight="bold" size={'xl'} className="graphTitle">Orders Graph</PoppinsText>
                <div className="barGraph">
                  <div className={`${barClass} bar-pending`} style={{ height: `${pendingOrdAverage}%` }} />
                  <div className={`${barClass} bar-shipped`} style={{ height: `${shippedOrdAverage}%` }} />
                  <div className={`${barClass} bar-delivered`} style={{ height: `${deliveredOrdAverage}%` }} />
                  <div className={`${barClass} bar-cancelled`} style={{ height: `${cancelledOrdAverage}%` }} />
                </div>
                <div className={graphLabelsClass}>
                  <PoppinsText weight="regular" className={graphLabelClass}>Pending</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Shipped</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Deliver</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Cancel</PoppinsText>
                </div>
              </div>
            </div>  
            {/* Render carts statistics */}

            <PoppinsText weight="bold" size={'3xl'} className="sectionTitle">Carts</PoppinsText>
            {/* Widgets */}
            <div className='transactionContainer'>

              <div className="widgetsContainer">
                <button
                  className={widgetBox}
                  onClick={() => navigate('/CartsList')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Qty</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{carts.length}</PoppinsText>
                  <PoppinsText weight="medium" className={labelClass}>Amount</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{CartAmountFormatted}</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/CartsList?status=Active')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Active</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/CartsList?status=Abandoned')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Abandon</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/CartsList?status=Expired')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Expired</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/CartsList?status=Cancelled')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Cancel</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
              </div>
                    {/* Graph simulation */}
              <div className="graphContainer">
                <PoppinsText weight="bold" size={'xl'} className="graphTitle">Carts Graph</PoppinsText>
                <div className="barGraph">
                  <div className={`${barClass} bar-active`} style={{ height: `${activeCartAverage}%` }} />
                  <div className={`${barClass} bar-abandoned`} style={{ height: `${abandonedCartAverage}%` }} />
                  <div className={`${barClass} bar-expired`} style={{ height: `${expiredCartAverage}%` }} />
                  <div className={`${barClass} bar-cancelled`} style={{ height: `${cancelledCartAverage}%` }} />
                </div>
                <div className={graphLabelsClass}>
                  <PoppinsText weight="regular" className={graphLabelClass}>Active</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Abandon</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Expired</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Cancel</PoppinsText>
                </div>
              </div>
            </div>  
            {/* Render carts statistics */}

            <PoppinsText weight="bold" size={'3xl'} className="sectionTitle">Payments</PoppinsText>
            {/* Widgets */}
            <div className='transactionContainer'>

              <div className="widgetsContainer">
                <button
                  className={widgetBox}
                  onClick={() => navigate('/PaymentsList')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Qty</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{carts.length}</PoppinsText>
                  <PoppinsText weight="medium" className={labelClass}>Amount</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{CartAmountFormatted}</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/PaymentsList?status=pending')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Pending</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{activeCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/PaymentsList?status=review')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Review</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{abandonedCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/PaymentsList?status=checked')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Checked</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{expiredCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
                <button
                  className={widgetBox}
                  onClick={() => navigate('/PaymentsList?status=cancelled')}
                >
                  <PoppinsText weight="medium" className={labelClass}>Cancel</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartCount}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartAverage.toFixed(1)}%</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartAmountFormatted}</PoppinsText>
                  <PoppinsText weight="bold" className={valueClass}>{cancelledCartAmountAverage.toFixed(1)}%</PoppinsText>
                </button>
              </div>
                    {/* Graph simulation */}
              <div className="graphContainer">
                <PoppinsText weight="bold" size={'xl'} className="graphTitle">Payments Graph</PoppinsText>
                <div className="barGraph">
                  <div className={`${barClass} bar-active`} style={{ height: `${activeCartAverage}%` }} />
                  <div className={`${barClass} bar-abandoned`} style={{ height: `${abandonedCartAverage}%` }} />
                  <div className={`${barClass} bar-expired`} style={{ height: `${expiredCartAverage}%` }} />
                  <div className={`${barClass} bar-cancelled`} style={{ height: `${cancelledCartAverage}%` }} />
                </div>
                <div className={graphLabelsClass}>
                  <PoppinsText weight="regular" className={graphLabelClass}>Pending</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Review</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Checked</PoppinsText>
                  <PoppinsText weight="regular" className={graphLabelClass}>Cancel</PoppinsText>
                </div>
              </div>
            </div>  
          </div>
        </div>
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}


