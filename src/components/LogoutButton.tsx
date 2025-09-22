import { useUser } from '../context/useUser';
import type { UserContextType } from '../context/UserContext';
import PoppinsText from './PoppinsText';
import '../styles/portalStyles.css';

export default function LogoutButton() {
  const userContext = useUser() as UserContextType;
  const { logout } = userContext;

  return (
    <button className="logoutButton" onClick={logout} aria-label="Logout">
      <PoppinsText weight="medium" className="buttonText">Logout</PoppinsText>
    </button>
  );
}