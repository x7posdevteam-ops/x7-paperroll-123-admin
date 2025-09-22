import { renderPageHeader } from '../../../components/topPageInfo';import PoppinsText from '../../../components/PoppinsText';
import { useEffect, useState } from "react";
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { MdBusiness, MdStorefront, MdPerson } from 'react-icons/md';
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

  localStorage.removeItem('source_option');
  localStorage.setItem('source_option', 'settings');


  return (
    <div className="bodyContainer">
      <TopBar title="Settings" showBackArrow={true} backTarget="/home" />
      <ResponsiveContainer>
        <div className="optionMenuContainer">
          {renderPageHeader(user?.name || null)}

          <div className="menuButtonContainer">
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/companiesList')}
            >
              <MdBusiness size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuOptionButtonText">Companies</PoppinsText>
            </button>
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/merchantsList')}
            >
              <MdBusiness size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuOptionButtonText">Merchants</PoppinsText>
            </button>
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/users')}
            >
              <MdPerson size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuOptionButtonText">Users</PoppinsText>
            </button>            
            <button
              className={`menuOptionButton ${buttonSizeClass}`}
              onClick={() => navigate('/productsList')}
            >
              <MdStorefront size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
              <PoppinsText weight="bold" className="menuOptionButtonText">Products</PoppinsText>
            </button>

          </div>
        </div>
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
};


export default TransactionsMenuScreen;