import AppLogo from '../../components/AppLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import { MdBusiness, MdStorefront, MdPerson, MdShoppingCart , MdShoppingBag, MdReceipt } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import '../../styles/screenMenuStyles.css';


export const ReportsMenuScreen = () => {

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
        <PoppinsText weight="bold" size={'5xl'} className="menuTitle">
          Configurations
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
          <button
            className={`menuButton ${buttonSizeClass}`}
            onClick={() => navigate('/admin/cartList')}
          >
            <MdShoppingCart size={'5xl'} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className="menuText">Carts</PoppinsText>
          </button>
          <button
            className={`menuButton ${buttonSizeClass}`}
            onClick={() => navigate('/admin/orderList')}
          >
            <MdShoppingBag size={'5xl'} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className="menuText">Orders</PoppinsText>
          </button>
          <button
            className={`menuButton ${buttonSizeClass}`}
            onClick={() => navigate('/portal/invoicesList')}
          >
            <MdReceipt size={'5xl'} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className="menuText">Invoices</PoppinsText>
          </button>
        </div>
      </div>
    </ResponsiveContainer>
  );
};

export default ReportsMenuScreen;