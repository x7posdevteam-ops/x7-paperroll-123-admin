import AuthLogo from '../../components/AuthLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import '../../styles/authStyles.css';

export default function NewUserCreatedScreen({ navigation }: { navigation: { navigate: (route: string) => void } }) {
  return (
    <ResponsiveContainer>
      <div className="container">
        <AuthLogo />
        <PoppinsText weight="bold" className="title">Account Created!</PoppinsText>
        <PoppinsText className="subtitle">Your account has been successfully created. You can now log in.</PoppinsText>
        <button
          className="button"
          type="button"
          onClick={() => navigation.navigate('Login')}
        >
          <PoppinsText weight="medium" className="buttonText">Go to Login</PoppinsText>
        </button>
      </div>
    </ResponsiveContainer>
  );
}
