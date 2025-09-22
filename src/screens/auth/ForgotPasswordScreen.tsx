import { useState } from 'react';
import { forgotPassword } from '../../api/authApi';
import AuthLogo from '../../components/AuthLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import '../../styles/authStyles.css';

export default function ForgotPasswordScreen({ navigation }: { navigation: { navigate: (route: string) => void } }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSend = async () => {
    setError('');
    setSuccess('');
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email);
      setSuccess('Recovery email sent. Please check your inbox.');
      setTimeout(() => navigation.navigate('newPassword'), 1000);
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
    <ResponsiveContainer>
      <div className="container">
        <AuthLogo />
        <PoppinsText weight="bold" className="title">Forgot your password?</PoppinsText>
        <PoppinsText className="subtitle">Enter your email to receive password reset instructions.</PoppinsText>
        <input
          className="input"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          autoCapitalize="none"
        />
        {error ? <PoppinsText className="error">{error}</PoppinsText> : null}
        {success ? <PoppinsText className="success">{success}</PoppinsText> : null}
        {loading ? (
          <div className="loader" />
        ) : (
          <button className="button" type="button" onClick={handleSend}>
            <PoppinsText weight="medium" className="buttonText">Send recovery email</PoppinsText>
          </button>
        )}
        <button className="linkButton" type="button" onClick={() => navigation.navigate('Login')}>
          <PoppinsText className="linkText">Back to login</PoppinsText>
        </button>
      </div>
    </ResponsiveContainer>
  );
}
