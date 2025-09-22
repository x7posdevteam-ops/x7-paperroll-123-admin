import { useCallback, useState } from 'react';
import { useUser } from '../context/useUser';
import type { UserContextType } from '../context/UserContext';
import PoppinsText from './PoppinsText';
import { MdMenu } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import '../styles/portalStyles.css';
import '../styles/topMenu.css';

export default function HeaderMenu() {
  const [menuVisible, setMenuVisible] = useState(false);
  const userContext = useUser() as UserContextType;
  const { logout } = userContext;
  const navigate = useNavigate();
  const isMobile = window.innerWidth < 768;

  const handleProductsList = useCallback(() => {
    setMenuVisible(false);
    navigate('/productsList');
  }, [navigate]);

  const handleAddProduct = useCallback(() => {
    setMenuVisible(false);
    navigate('/product/add');
  }, [navigate]);

  const handleLogOut = useCallback(() => {
    setMenuVisible(false);
    logout();
    navigate('/');
  }, [navigate, logout]);


  return (
    <div className="topMenuContainer">
      <button className="topMenuButton" onClick={() => setMenuVisible(true)}>
        {isMobile ? (
          <MdMenu size={32} color="#fff" />
        ) : (
          <PoppinsText weight="bold" className="topMenuText">Menu</PoppinsText>
        )}
      </button>

      {menuVisible && (
        <div className="topMenuOverlay" onClick={() => setMenuVisible(false)}>
          <div className={`topMenuModal ${isMobile ? 'topMenuMobile' : 'topMenuWeb'}`} onClick={e => e.stopPropagation()}>
            <PoppinsText weight="bold" className="topMenuTitle">Products</PoppinsText>
            <button className="topMenuItem" onClick={handleProductsList}>
              <PoppinsText size="md" weight="medium">Product list</PoppinsText>
            </button>
            <button className="topMenuItem" onClick={handleAddProduct}>
              <PoppinsText size="md" weight="medium">Create product</PoppinsText>
            </button>
            <PoppinsText weight="bold" className="topMenuTitle">Merchants</PoppinsText>
            <button className="topMenuItem">
              <PoppinsText size="md" weight="medium">Merchant list</PoppinsText>
            </button>
            <button className="topMenuItem">
              <PoppinsText size="md" weight="medium">Create merchant</PoppinsText>
            </button>
            <PoppinsText weight="bold" className="topMenuTitle">Reports</PoppinsText>
            <button className="topMenuItem">
              <PoppinsText size="md" weight="medium">Products</PoppinsText>
            </button>
            <button className="topMenuItem">
              <PoppinsText size="md" weight="medium">Merchants</PoppinsText>
            </button>
            <PoppinsText weight="bold" className="topMenuTitle">Session</PoppinsText>
            <button className="topMenuItem" onClick={handleLogOut}>
              <PoppinsText size="md" weight="medium" style={{ color: 'red' }}>Logout</PoppinsText>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
