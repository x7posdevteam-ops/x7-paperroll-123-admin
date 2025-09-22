import { NavLink, Routes, Route, Navigate } from 'react-router-dom';
import { MdHome, MdBusiness, MdStorefront, MdSwapHoriz, MdBarChart, MdSettings } from 'react-icons/md';
import HeaderMenu from '../components/HeaderMenu';
import MerchantListScreen from '../screens/admin/transactions/MerchantListScreen';
import ConfigMenuScreen from '../screens/oldAdminVersions/ConfigMenuScreen 1';
import HomeScreen from '../screens/admin/home/HomeScreen';
import ProductsList from '../screens/admin/products/ProductsListScreen';
import ReportsMenuScreen from '../screens/oldAdminVersions/ReportsMenuScreen 1';
import TransactionsMenuScreen from '../screens/admin/transactions/TransactionsMenuScreen';
import type { User } from '../context/UserContext.types';
import '../../styles/topBar.css';
import '../../styles/tabBar.css';

export default function AdminStack({ user }: { user: User }) {
  return (
    <>
      {/* Top navigation bar */}
      <header className="topBar">
        <div className="topBarLeft">
          <span className="screenTitle">Dashboard</span>
        </div>
        <div className="topBarRight">
          <HeaderMenu />
        </div>
      </header>
      {/* Bottom navigation bar with icons */}
      <nav className="tabBar">
        <NavLink to="/portal" end>
          <MdHome size={24} />
          Home
        </NavLink>
        <NavLink to="/admin/merchants">
          <MdBusiness size={24} />
          Merchants
        </NavLink>
        <NavLink to="/admin/products">
          <MdStorefront size={24} />
          Products
        </NavLink>
        <NavLink to="/admin/transactions">
          <MdSwapHoriz size={24} />
          Transactions
        </NavLink>
        <NavLink to="/admin/reports">
          <MdBarChart size={24} />
          Reports
        </NavLink>
        <NavLink to="/admin/settings">
          <MdSettings size={24} />
          Settings
        </NavLink>
      </nav>
      {/* Internal routes */}
      <Routes>
        <Route path="/admin" element={<HomeScreen user={user} />} />
        <Route path="/admin/merchants" element={<MerchantListScreen />} />
        <Route path="/admin/products" element={<ProductsList user={user} />} />
        <Route path="/admin/transactions" element={<TransactionsMenuScreen user={user}/>} />
        <Route path="/admin/reports" element={<ReportsMenuScreen />} />
        <Route path="/admin/settings" element={<ConfigMenuScreen />} />
        <Route path="*" element={<Navigate to="/portal" />} />
      </Routes>
    </>
  );
}
