import { useState } from 'react';
import { resetPasswordApi } from '../../api/authApi';
import AuthLogo from '../../components/AuthLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import '../../styles/authStyles.css';

export default function NewPasswordScreen({ navigation }: { navigation: { navigate: (route: string) => void } }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // TODO: Get the token from the URL, props, or context based on your flow
  const token = "This is a token";

  const handleReset = async () => {
    setError('');
    if (!password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await resetPasswordApi(token, password);
      navigation.navigate('PasswordUpdated');
    } catch (err: unknown) {
      let errorMsg = 'Password reset failed';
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
    <ResponsiveContainer>
      <div className="container">
        <AuthLogo />
        <PoppinsText weight="bold" className="title">Set a New Password</PoppinsText>
        <PoppinsText className="subtitle">Enter your new password below.</PoppinsText>
        <input
          className="input"
          placeholder="New password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          type="password"
        />
        <input
          className="input"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          type="password"
        />
        {error ? <PoppinsText className="error">{error}</PoppinsText> : null}
        {loading ? (
          <div className="loader" />
        ) : (
          <button className="button" type="button" onClick={handleReset}>
            <PoppinsText weight="medium" className="buttonText">Reset password</PoppinsText>
          </button>
        )}
        <button className="linkButton" type="button" onClick={() => navigation.navigate('Login')}>
          <PoppinsText className="linkText">Back to login</PoppinsText>
        </button>
      </div>
    </ResponsiveContainer>
  );
}
