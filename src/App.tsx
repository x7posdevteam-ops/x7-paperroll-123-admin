import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import LoginScreen from './screens/auth/LoginScreen';
import HomeScreen from './screens/admin/home/HomeScreen'; // example, create this file if it doesn't exist
import ProductsTab from './screens/tabsScreens/productsTab'; // example, create this file if it doesn't exist
import ProductsList from './screens/admin/products/ProductsListScreen'; // example, create this file if it doesn't exist
import ProductsAdd from './screens/admin/products/ProductAddScreen'; // example, create this file if it doesn't exist
import ProductsDetail from './screens/admin/products/ProductDetailScreen'; // example, create this file if it doesn't exist
import ProductsEdit from './screens/admin/products/ProductEditScreen'; // example, create this file if it doesn't exist
import ProductCartsStats from './screens/admin/transactions/ProductCartsStatsScreen'; // example, create this file if it doesn't exist
import ProductCartItemsList from './screens/admin/transactions/ProductCartItemsListScreen'; // example, create this file if it doesn't exist
import ProductOrdersStats from './screens/admin/transactions/ProductOrdersStatsScreen'; // example, create this file if it doesn't exist
import ProductOrderItemsList from './screens/admin/transactions/ProductOrderItemsListScreen'; // example, create this file if it doesn't exist
import ProductInvoicesStats from './screens/admin/transactions/ProductInvoicesStatsScreen'; // example, create this file if it doesn't exist
import ProductInvoiceItemsList from './screens/admin/transactions/ProductInvoiceItemsListScreen'; // example, create this file if it doesn't exist
import CompaniesList from './screens/admin/settings/CompaniesList'; // example, create this file if it doesn't exist
import CompanyAdd from './screens/admin/settings/CompanyAddScreen'; // example, create this file if it doesn't exist
import CompanyDetail from './screens/admin/settings/CompanyDetailScreen'; // example, create this file if it doesn't exist
import CompanyEdit from './screens/admin/settings/CompanyEditScreen'; // example, create this file if it doesn't exist
import MerchantsList from './screens/admin/settings/MerchantsList'; // example, create this file if it doesn't exist
import MerchantAdd from './screens/admin/settings/MerchantAddScreen'; // example, create this file if it doesn't exist
import MerchantDetail from './screens/admin/settings/MerchantDetailScreen'; // example, create this file if it doesn't exist
import MerchantEdit from './screens/admin/settings/MerchantEditScreen'; // example, create this file if it doesn't exist
import CartsList from './screens/admin/transactions/CartsList'; // example, create this file if it doesn't exist
import CartDetail from './screens/admin/transactions/CartDetail'; // example, create this file if it doesn't exist
import CartEdit from './screens/admin/transactions/CartEdit'; // example, create this file if it doesn't exist
import OrdersList from './screens/admin/transactions/OrdersList'; // example, create this file if it doesn't exist
import OrderDetail from './screens/admin/transactions/OrderDetail'; // example, create this file if it doesn't exist
import OrderEdit from './screens/admin/transactions/OrderEdit'; // example, create this file if it doesn't exist
import InvoicesList from './screens/admin/transactions/InvoicesList'; // example, create this file if it doesn't exist
import InvoiceDetail from './screens/admin/transactions/InvoiceDetail'; // example, create this file if it doesn't exist
import InvoiceEdit from './screens/admin/transactions/InvoiceEdit'; // example, create this file if it doesn't exist
import TransactionsMenuScreen from './screens/admin/transactions/TransactionsMenuScreen'; // example, create this file if it doesn't exist
import CompaniesMenuScreen from './screens/admin/companies/CompaniesMenuScreen'; // example, create this file if it doesn't exist
import ReportsMenuScreen from './screens/admin/reports/ReportsMenuScreen'; // example, create this file if it doesn't exist
import SettingsMenuScreen from './screens/admin/settings/SettingsMenuScreen'; // example, create this file if it doesn't exist
// import PaymentsList from './screens/admin/transactions/PaymentsList'; // example, create this file if it doesn't exist
import { UserContext } from './context/UserContext';
import type { UserContextType } from './context/UserContext';

function App() {
  const userContext = useContext(UserContext) as UserContextType;
  const { user } = userContext;
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginScreenWrapper />} />
        <Route path="/login" element={<LoginScreenWrapper />} />
        <Route path="/home" element={<HomeScreen user={user} />} />
        <Route path="/productsTab" element={<ProductsTab />} />
        <Route path="/productsList" element={<ProductsList user={user} />} />
        <Route path="/productAdd" element={<ProductsAdd user={user} />} />
        <Route path="/product/:productId" element={<ProductsDetail user={user} />} />
        <Route path="/productEdit/:productId" element={<ProductsEdit user={user} />} />
        <Route path="/productCartStats/:productId" element={<ProductCartsStats user={user} />} />
        <Route path="/productCartItemsList/:productId" element={<ProductCartItemsList user={user} />} />
        <Route path="/productOrderStats/:productId" element={<ProductOrdersStats user={user} />} />
        <Route path="/productOrderItemsList/:productId" element={<ProductOrderItemsList user={user} />} />
        <Route path="/productInvoiceStats/:productId" element={<ProductInvoicesStats user={user} />} />
        <Route path="/productInvoiceItemsList/:productId" element={<ProductInvoiceItemsList user={user} />} />
        <Route path="/companiesList" element={<CompaniesList user={user} />} />
        <Route path="/companyAdd" element={<CompanyAdd user={user} />} />
        <Route path="/companyDetail/:companyId" element={<CompanyDetail user={user} />} />
        <Route path="/companyEdit/:companyId" element={<CompanyEdit user={user} />} />
        <Route path="/merchantsList" element={<MerchantsList user={user} />} />
        <Route path="/merchantAdd/:companyId" element={<MerchantAdd user={user} />} />
        <Route path="/merchantDetail/:id" element={<MerchantDetail user={user} />} />
        <Route path="/merchantEdit/:id" element={<MerchantEdit user={user} />} /> 
        <Route path="/cartsList" element={<CartsList user={user} />} />
        <Route path="/cartDetail/:cartId" element={<CartDetail user={user} />} />
        <Route path="/cartEdit/:cartId" element={<CartEdit user={user} />} />
        <Route path="/ordersList" element={<OrdersList user={user} />} />
        <Route path="/orderDetail/:orderId" element={<OrderDetail user={user} />} />
        <Route path="/orderEdit/:orderId" element={<OrderEdit user={user} />} />
        <Route path="/invoicesList" element={<InvoicesList user={user} />} />
        <Route path="/invoiceDetail/:invoiceId" element={<InvoiceDetail user={user} />} />
        <Route path="/invoiceEdit/:invoiceId" element={<InvoiceEdit user={user} />} />
        <Route path="/transactions" element={<TransactionsMenuScreen user={user} />} />
        <Route path="/companies" element={<CompaniesMenuScreen user={user} />} />
        <Route path="/reports" element={<ReportsMenuScreen user={user} />} />
        <Route path="/settings" element={<SettingsMenuScreen user={user} />} />
        {/* <Route path="/paymentsList" element={<PaymentsList user={user} />} /> */}
        {/* Add more routes here */}
      </Routes>
    </BrowserRouter>
  );
}

// Wrapper to pass navigation to LoginScreen
function LoginScreenWrapper() {
  const navigate = useNavigate();
  const navigation = { navigate: (route: string) => navigate(route) };
  return <LoginScreen navigation={navigation} />;
}

export default App;
