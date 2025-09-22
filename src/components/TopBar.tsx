import HeaderMenu from './HeaderMenu';
import { useNavigate } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
import '../../src/styles/topBar.css';
import UserMenu from './UserMenu';

type TopBarProps = {
  title: string;
  showBackArrow?: boolean; // (boolean, default false): Shows the back arrow icon if true.
  backTarget?: string;  // (string, optional): The path to navigate to when the arrow is clicked. If not specified, performs a standard "go back" procedure.
};

export default function TopBar({ title, showBackArrow = false, backTarget }: TopBarProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTarget) {
      navigate(backTarget);
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="topBar">
      <div className="topBarLeft" style={{ display: 'flex', alignItems: 'center' }}>
        {showBackArrow && (
          <button
            className="backArrowButton"
            onClick={handleBack}
            // style={{ background: 'none', border: 'none', marginRight: 12, cursor: 'pointer', padding: 0 }}
            aria-label="Go back"
          >
            <MdArrowBack size={28} color="#f1ece4" />
          </button>
        )}
        <span className="screenTitle">{title}</span>
      </div>
      <div className="topBarRight">
        <UserMenu />
        <HeaderMenu />
      </div>
    </header>
  );
}