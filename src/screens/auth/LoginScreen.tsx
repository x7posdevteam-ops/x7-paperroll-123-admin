import '../../index.css';
import '../../styles/authStyles.css';
import { useState } from 'react';
import { loginApi } from '../../api/authApi';
import AuthLogo from '../../components/AuthLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import { useUser } from '../../context/useUser';
// import { FontFamily } from '../../constants/fonts';
import type { UserContextType } from '../../context/UserContext';
// import CustomModal from '../../components/CustomModal';

type LoginScreenProps = {
  navigation: {
    navigate: (route: string) => void;
  };
};

export default function LoginScreen({ navigation }: LoginScreenProps) {

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const userContext = useUser() as UserContextType;
  const { setUser, setTokens } = userContext;

  const handleLogin = async () => {
    setError('');
    if (!username || !password) {
      setError('Please enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      type LoginResponse = {
        access_token: string;
        refreshToken: string;
        user: {
          id: number;
          email: string;
          username: string;
          role: string;
          scope: string;
        };
      };
      const data = await loginApi(username, password) as LoginResponse;
      
      // Store tokens using the context method
      await setTokens(data.access_token, data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      // Navigate to HomeScreen if the user has the correct role
      if (['portal_admin', 'portal_user'].includes(data.user.role)) {
        navigation.navigate('home');
      } else {
        setError('You do not have permission to access this application.');
      }
    } catch (err: unknown) {
      let errorMsg = 'Login failed';
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const e = err as { response?: { data?: { message?: string } }, message?: string };
        errorMsg = e.response?.data?.message || e.message || errorMsg;
      } else if (err instanceof Error) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authContainer">
      <ResponsiveContainer>
        <div className={"authContainer"}>
          <AuthLogo />
          <PoppinsText weight="bold" className={"authTitle"}>Login</PoppinsText>
          <PoppinsText weight="regular" className={"authSubtitle"}>Enter your email and password to log in.</PoppinsText>
          <input
            className={"authInput"}
            type="text"
            placeholder="username or email"
            value={username}
            onChange={e => setUsername(e.target.value)}
            autoCapitalize="none"
          />
          <input
            className={"authInput"}
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {error ? <PoppinsText weight="regular" className={"authError"}>{error}</PoppinsText> : null}
          {loading ? (
            <div className="authLoader" />
          ) : (
            <button className={"authButton"} onClick={handleLogin} type="button">
              <PoppinsText weight="medium" className={"authButtonText"}>Login</PoppinsText>
            </button>
          )}
          <button className={"authLink"} type="button" onClick={() => navigation.navigate('ForgotPassword')}>
            <PoppinsText weight="regular" className={"authLinkText"}>Forgot your username or password?</PoppinsText>
          </button>
          <button className={"authLink"} type="button" onClick={() => navigation.navigate('NewPassword')}>
            <PoppinsText weight="regular" className={"authLinkText"}>New password?</PoppinsText>
          </button>
          <button className={"authLink"} type="button" onClick={() => navigation.navigate('Logon')}>
            <PoppinsText weight="regular" className={"authLinkText"}>New user?</PoppinsText>
          </button>
        </div>
        {/* <CustomModal
          visible={showModal}
          title={modalTitle}
          message={modalMessage}
          primaryText={modalPrimaryText}
          secondaryText={onSecondary ? modalSecondaryText : undefined}
          onPrimary={onPrimary}
          onSecondary={onSecondary}
        /> */}
      </ResponsiveContainer>
    </div>
  );
}
