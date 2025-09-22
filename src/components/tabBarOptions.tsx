import { MdAssessment, MdAttachMoney, MdBusiness, MdHome, MdSettings, MdStore } from "react-icons/md";
import { useNavigate } from "react-router-dom";

export function useTabOptions({role}: {role: string}) {
  const navigate = useNavigate();

  const iconSize = 24;
  const iconColor = "#fff";
  if (role === 'portal_admin') {
    return [
      { label: 'Dashboard', icon: <MdHome size={iconSize} color={iconColor} />, onClick: () => navigate('/home'), active: true },
      { label: 'Company/Merchants', icon: <MdBusiness size={iconSize} color={iconColor} />, onClick: () => navigate('/companies') },
      { label: 'Products', icon: <MdStore size={iconSize} color={iconColor} />, onClick: () => navigate('/productsTab') },
      { label: 'Transactions', icon: <MdAttachMoney size={iconSize} color={iconColor} />, onClick: () => navigate('/transactions') },
      { label: 'Reports', icon: <MdAssessment size={iconSize} color={iconColor} />, onClick: () => navigate('/reports') },
      { label: 'Settings', icon: <MdSettings size={iconSize} color={iconColor} />, onClick: () => navigate('/settings') },
    ];
  } else {
    return [
      { label: 'Dashboard', icon: <MdHome size={iconSize} color={iconColor} />, onClick: () => navigate('/home'), active: true },
      { label: 'Company/Merchants', icon: <MdBusiness size={iconSize} color={iconColor} />, onClick: () => navigate('/companies') },
      { label: 'Products', icon: <MdStore size={iconSize} color={iconColor} />, onClick: () => navigate('/productsList') },
      { label: 'Transactions', icon: <MdAttachMoney size={iconSize} color={iconColor} />, onClick: () => navigate('/transactions') },
      { label: 'Reports', icon: <MdAssessment size={iconSize} color={iconColor} />, onClick: () => navigate('/reports') },
    ];
  }
}