import '../styles/authStyles.css';

import logoImg from '../../src/assets/images/logo-x7-13.png';

export default function AuthLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
      <img src={logoImg} alt="Logo" className="authLogoImage" />
      <span className="authLogo">PaperRoll</span>
    </div>
  );
}