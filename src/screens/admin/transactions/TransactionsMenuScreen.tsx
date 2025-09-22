// import '../../../index.css';
import AppLogo from '../../../components/AppLogo';
import PoppinsText from '../../../components/PoppinsText';
import { useEffect, useState } from "react";
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { MdShoppingCart , MdShoppingBag, MdReceipt } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import '../../../styles/screenMenuStyles.css';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import { useTabOptions } from '../../../components/tabBarOptions';

export const TransactionsMenuScreen = ({ user }: { user: User | null }) => {
  const navigate = useNavigate();

  // Responsive button size (simple example)
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  let buttonSizeClass = 'sizeLarge';
  if (screenWidth < 400) {
    buttonSizeClass = 'sizeSmall';
  } else if (screenWidth < 1200) {
    buttonSizeClass = 'sizeMedium';
  }

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Defines the tabs and their action
  
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  return (
    <div className="bodyContainer">
      <TopBar title="Transactions" showBackArrow={true} backTarget="/home" />
      <ResponsiveContainer>
        <div className="optionMenuContainer">
          <AppLogo />
          <PoppinsText weight="bold" size={'3xl'} className="menuTitle">
            Transactions
          </PoppinsText>
          <PoppinsText weight="bold" className={"sub-title"}>
            {user?.email}
          </PoppinsText>
          <div className="menuButtonContainer">
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/cartsList')}
            >
              <MdShoppingCart size={'48'} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuButtonText">Carts</PoppinsText>
            </button>
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/ordersList')}
            >
              <MdShoppingBag size={'48'} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuButtonText">Orders</PoppinsText>
            </button>
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/invoicesList')}
            >
              <MdReceipt size={'48'} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuButtonText">Invoices</PoppinsText>
            </button>
          </div>
        </div>
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
};


export default TransactionsMenuScreen;