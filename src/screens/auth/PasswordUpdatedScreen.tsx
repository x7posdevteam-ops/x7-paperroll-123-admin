import AuthLogo from '../../components/AuthLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import '../../styles/authStyles.css';

export default function PasswordUpdatedScreen({ navigation }: { navigation: { navigate: (route: string) => void } }) {
  return (
    <ResponsiveContainer>
      <div className="container">
        <AuthLogo />
        <PoppinsText weight="bold" className="title">Password Updated!</PoppinsText>
        <PoppinsText className="subtitle">Your password has been successfully updated. You can now log in with your new password.</PoppinsText>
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
