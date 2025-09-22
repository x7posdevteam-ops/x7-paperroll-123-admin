import PoppinsText from './PoppinsText';
import logoImg from '../assets/images/logo-x7-13.png';

export default function AppLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', padding: 4, justifyContent: 'left' }}>
      <img src={logoImg} alt="Logo" style={{ width: 50, height: 40, marginRight: 8 }} />
      <PoppinsText weight="bold" size={'2xl'} style={{ color: '#d51f2c' }}>
        PaperRoll
      </PoppinsText>
    </div>
  );
}