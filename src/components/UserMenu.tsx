import { useCallback, useState } from 'react';
import { useUser } from '../context/useUser';
import type { UserContextType } from '../context/UserContext';
import PoppinsText from './PoppinsText';
import { useNavigate } from 'react-router-dom';
import '../styles/portalStyles.css';
import { MdPerson } from 'react-icons/md';

export default function HeaderMenu() {
  const [menuVisible, setMenuVisible] = useState(false);
  const userContext = useUser() as UserContextType;
  const { logout } = userContext;
  const navigate = useNavigate();
  const isMobile = window.innerWidth < 768;

  const handleCreateUser = useCallback(() => {
    setMenuVisible(false);
    navigate('/users/create');
  }, [navigate]);

  const handleLogOut = useCallback(() => {
    setMenuVisible(false);
    logout();
    navigate('/');
  }, [navigate, logout]);

  return (
    <div className="menuContainer">
      <button className="menuButton" onClick={() => setMenuVisible(true)}>
        {isMobile ? (
          <MdPerson size={32} color="#fff" />
        ) : (
          <PoppinsText weight="bold" className="menuText">User</PoppinsText>
        )}
      </button>

      {menuVisible && (
        <div className="topMenuOverlay" onClick={() => setMenuVisible(false)}>
          <div className={`topMenuModal ${isMobile ? 'topMenuMobile' : 'topMenuWeb'}`} onClick={e => e.stopPropagation()}>
            <PoppinsText weight="bold" className="topMenuTitle">Users</PoppinsText>
            <button className="topMenuItem" onClick={handleCreateUser}>
              <PoppinsText size="md" weight="medium">Create user</PoppinsText>
            </button>
            <button className="topMenuItem">
              <PoppinsText size="md" weight="medium">Profile</PoppinsText>
            </button>
            <button className="topMenuItem" onClick={handleLogOut}>
              <PoppinsText size="md" weight="medium" style={{ color: 'red' }}>Logout</PoppinsText>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
