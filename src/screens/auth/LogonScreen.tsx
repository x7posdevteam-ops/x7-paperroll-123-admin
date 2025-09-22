import React, { useContext, useState } from 'react';
import AuthLogo from '../../components/AuthLogo';
import PoppinsText from '../../components/PoppinsText';
import ResponsiveContainer from '../../components/ResponsiveContainer';
import '../../styles/authStyles.css';
import '../../styles/authColors.css';

type FormContextType = {
  companyName: string;
  setCompanyName: React.Dispatch<React.SetStateAction<string>>;
  companyEmail: string;
  setCompanyEmail: React.Dispatch<React.SetStateAction<string>>;
  companyAddress: string;
  setCompanyAddress: React.Dispatch<React.SetStateAction<string>>;
  merchantId: string;
  setMerchantId: React.Dispatch<React.SetStateAction<string>>;
  merchantName: string;
  setMerchantName: React.Dispatch<React.SetStateAction<string>>;
  merchantEmail: string;
  setMerchantEmail: React.Dispatch<React.SetStateAction<string>>;
  merchantAddress: string;
  setMerchantAddress: React.Dispatch<React.SetStateAction<string>>;
  username: string;
  setUsername: React.Dispatch<React.SetStateAction<string>>;
  userPassword: string;
  setUserPassword: React.Dispatch<React.SetStateAction<string>>;
  userEmail: string;
  setUserEmail: React.Dispatch<React.SetStateAction<string>>;
  userRole: string;
  setUserRole: React.Dispatch<React.SetStateAction<string>>;
  userScope: string;
  setUserScope: React.Dispatch<React.SetStateAction<string>>;
  loading: boolean;
  error: string;
  success: string;
  handleRegister: () => void;
};

const FormContext = React.createContext<FormContextType | null>(null);

function CompanyStep({ goToNext }: { goToNext: () => void }) {
  const ctx = useContext(FormContext);
  if (!ctx) return null;
  return (
    <>
      <PoppinsText weight="medium" className="tabSubtitle">Company Information</PoppinsText>
      <form className="tabContent" onSubmit={e => { e.preventDefault(); goToNext(); }}>
        <input className="input" placeholder="Company name" value={ctx.companyName} onChange={e => ctx.setCompanyName(e.target.value)} />
        <input className="input" placeholder="Company email" value={ctx.companyEmail} onChange={e => ctx.setCompanyEmail(e.target.value)} type="email" />
        <input className="input" placeholder="Company address" value={ctx.companyAddress} onChange={e => ctx.setCompanyAddress(e.target.value)} />
        <div className="buttonRow">
          <button className="button" type="submit">
            <PoppinsText weight="medium" className="buttonText">Next</PoppinsText>
          </button>
        </div>
      </form>
    </>
  );
}

function MerchantStep({ goToPrev, goToNext }: { goToPrev: () => void; goToNext: () => void }) {
  const ctx = useContext(FormContext);
  if (!ctx) return null;
  return (
    <>
      <PoppinsText weight="medium" className="tabSubtitle">Merchant Information</PoppinsText>
      <form className="tabContent" onSubmit={e => { e.preventDefault(); goToNext(); }}>
        <input className="input" placeholder="Merchant ID" value={ctx.merchantId} onChange={e => ctx.setMerchantId(e.target.value)} />
        <input className="input" placeholder="Merchant name" value={ctx.merchantName} onChange={e => ctx.setMerchantName(e.target.value)} />
        <input className="input" placeholder="Merchant email" value={ctx.merchantEmail} onChange={e => ctx.setMerchantEmail(e.target.value)} type="email" />
        <input className="input" placeholder="Merchant address" value={ctx.merchantAddress} onChange={e => ctx.setMerchantAddress(e.target.value)} />
        <div className="buttonRow">
          <button className="button" type="button" onClick={goToPrev} style={{ marginRight: 8 }}>
            <PoppinsText weight="medium" className="buttonText">Prev</PoppinsText>
          </button>
          <button className="button" type="submit" style={{ marginLeft: 8 }}>
            <PoppinsText weight="medium" className="buttonText">Next</PoppinsText>
          </button>
        </div>
      </form>
    </>
  );
}

function UserStep({ goToPrev, onRegister }: { goToPrev: () => void; onRegister: () => void }) {
  const ctx = useContext(FormContext);
  if (!ctx) return null;
  return (
    <>
      <PoppinsText weight="medium" className="tabSubtitle">User Information</PoppinsText>
      <form className="tabContent" onSubmit={e => { e.preventDefault(); onRegister(); }}>
        <input className="input" placeholder="Username" value={ctx.username} onChange={e => ctx.setUsername(e.target.value)} />
        <input className="input" placeholder="Password" value={ctx.userPassword} onChange={e => ctx.setUserPassword(e.target.value)} type="password" />
        <input className="input" placeholder="User email" value={ctx.userEmail} onChange={e => ctx.setUserEmail(e.target.value)} type="email" />
        <input className="input" placeholder="Role" value={ctx.userRole} onChange={e => ctx.setUserRole(e.target.value)} />
        <input className="input" placeholder="Scope" value={ctx.userScope} onChange={e => ctx.setUserScope(e.target.value)} />
        <div className="buttonRow">
          <button className="button" type="button" onClick={goToPrev} style={{ marginRight: 8 }}>
            <PoppinsText weight="medium" className="buttonText">Prev</PoppinsText>
          </button>
          <button className="button" type="submit" style={{ marginLeft: 8 }}>
            <PoppinsText weight="medium" className="buttonText">Register</PoppinsText>
          </button>
        </div>
        {ctx.error ? <PoppinsText className="error">{ctx.error}</PoppinsText> : null}
        {ctx.success ? <PoppinsText className="success">{ctx.success}</PoppinsText> : null}
        {ctx.loading ? <div className="loader" /> : null}
      </form>
    </>
  );
}

export default function LogonScreen({ navigation }: { navigation: { navigate: (route: string) => void } }) {
  const [step, setStep] = useState<'company' | 'merchant' | 'user'>('company');
  // States for all fields
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [merchantEmail, setMerchantEmail] = useState('');
  const [merchantAddress, setMerchantAddress] = useState('');
  const [username, setUsername] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userScope, setUserScope] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async () => {
    setError('');
    setSuccess('');
    if (
      !companyName || !companyEmail || !companyAddress ||
      !merchantId || !merchantName || !merchantEmail || !merchantAddress ||
      !username || !userPassword || !userEmail || !userRole || !userScope
    ) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigation.navigate('Login'), 1500);
    }, 1500);
  };

  const formContextValue = {
    companyName, setCompanyName, companyEmail, setCompanyEmail, companyAddress, setCompanyAddress,
    merchantId, setMerchantId, merchantName, setMerchantName, merchantEmail, setMerchantEmail, merchantAddress, setMerchantAddress,
    username, setUsername, userPassword, setUserPassword, userEmail, setUserEmail, userRole, setUserRole, userScope, setUserScope,
    loading, error, success, handleRegister
  };

  return (
    <div className="authBg">
      <ResponsiveContainer>
        <AuthLogo />
        <PoppinsText weight="bold" className="title">Register</PoppinsText>
        <PoppinsText className="subtitle">Create your company, merchant, and user account.</PoppinsText>
        <FormContext.Provider value={formContextValue}>
          <div className="formSteps">
            {step === 'company' && <CompanyStep goToNext={() => setStep('merchant')} />}
            {step === 'merchant' && <MerchantStep goToPrev={() => setStep('company')} goToNext={() => setStep('user')} />}
            {step === 'user' && <UserStep goToPrev={() => setStep('merchant')} onRegister={handleRegister} />}
          </div>
        </FormContext.Provider>
        <button className="linkButton" type="button" onClick={() => navigation.navigate('Login')}>
          <PoppinsText className="linkText">Back to login</PoppinsText>
        </button>
      </ResponsiveContainer>
    </div>
  );
}
