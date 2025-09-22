import AppLogo from '../../components/AppLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import { MdBusiness, MdStorefront, MdPerson } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import '../../styles/screenMenuStyles.css';

export const SettingsMenuScreen = () => {
  const navigate = useNavigate();

  // Responsive button size (simple example)
  const screenWidth = window.innerWidth;
  let buttonSizeClass = 'sizeLarge';
  if (screenWidth < 400) {
    buttonSizeClass = 'sizeSmall';
  } else if (screenWidth < 1200) {
    buttonSizeClass = 'sizeMedium';
  }

  return (
    <ResponsiveContainer>
      <div className="menuContainer">
        <AppLogo />
        <PoppinsText weight="bold" size={'3xl'} className="menuTitle">
          Settings
        </PoppinsText>
        <div className="menuButtonContainer">
          <button
            className={`menuButton ${buttonSizeClass}`}
            onClick={() => navigate('/admin/merchants')}
          >
            <MdBusiness size={'5xl'} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className="menuText">Merchants</PoppinsText>
          </button>
          <button
            className={`menuButton ${buttonSizeClass}`}
            onClick={() => navigate('/admin/products')}
          >
            <MdStorefront size={'5xl'} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className="menuText">Products</PoppinsText>
          </button>
          <button
            className={`menuButton ${buttonSizeClass}`}
            onClick={() => navigate('/portal/users')}
          >
            <MdPerson size={'5xl'} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className="menuText">Users</PoppinsText>
          </button>
        </div>
      </div>
    </ResponsiveContainer>
  );
};

export default SettingsMenuScreen;