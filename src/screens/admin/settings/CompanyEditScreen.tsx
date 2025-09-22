import { getCompanyByIdPortal, updateCompanyPortal } from '../../../api/companiesApi';
import type { Company } from '../../../types/company';
import CustomModal from '../../../components/CustomModal';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { IoAlertCircleOutline, IoSave } from 'react-icons/io5';
import { useEffect, useState } from 'react';
import PoppinsText from '../../../components/PoppinsText';
import { CompanyStatus } from '../../../constants/companyStatus.enum';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productFormStyles.css';
import '../../../styles/companyStyles.css';
import { useParams, useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TabBar from '../../../components/TabBar';
import TopBar from '../../../components/TopBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
import { renderPageHeader } from '../../../components/topPageInfo';

export default function CompanyEditScreen({ user }: { user: User | null }) {
  // const API_BASE_URL = 'http://localhost:3000';
  const navigate = useNavigate();
  const companyStatusValues = Object.values(CompanyStatus) as string[];
  const { companyId } = useParams<{ companyId: string }>();

  const [company, setCompany] = useState<Company | null>(null);
  const [name, setName] = useState('');

  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [county, setCounty] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [website, setWebsite] = useState('');
  const [companyStatus, setCompanyStatus] = useState<string>(companyStatusValues[0]);
  const [loading, setLoading] = useState(false);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);

  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalPrimaryText, setModalPrimaryText] = useState('Ok');
  const [modalSecondaryText] = useState('Cancel');
  const [onPrimary, setOnPrimary] = useState<() => void>(() => () => setShowModal(false));
  const [onSecondary, setOnSecondary] = useState<(() => void) | undefined>(undefined);
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  const getDetailDirection = () => {
    if (screenWidth > 768) 
      return 'row'
    else 
      return 'column';
  };
  const detailDirection = getDetailDirection();

  useEffect(() => {
    const fetchCompany = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('access_token') || '';
        const company = await getCompanyByIdPortal(Number(companyId), token);
        setName(company.name || '');
        setEmail(company.email || '');
        setAddress(company.address ? company.address : '');
        setCity(company.city ? company.city : '');
        setCounty(company.county ? company.county : '');
        setState(company.state ? company.state : '');
        setCountry(company.country ? company.country : '');
        setPhoneNumber(company.phoneNumber ? String(company.phoneNumber) : ''); 
        setWebsite(company.website ? company.website : '');
        setCompanyStatus(company.companyStatus);
        setCompany(company);
      } catch (err: unknown) {
        setModalTitle('Error');
        setModalMessage(err instanceof Error ? err.message : 'Could not load company data.');
        setModalPrimaryText('Ok');
        setOnPrimary(() => () => setShowModal(false));
        setOnSecondary(undefined);
        setShowModal(true);
        let errorObj: Partial<import("../../../hooks/useApiError").ApiError> = {};
        if (typeof err === "object" && err !== null) {
          errorObj = err as import("../../../hooks/useApiError").ApiError;
        }
        const friendlyMessage = (await import("../../../utils/errorUtils")).getApiErrorMessage(errorObj);
        const canRetry = (await import("../../../utils/errorUtils")).shouldRetryError(errorObj);

        setError({
        message: friendlyMessage || (err instanceof Error ? err.message : 'Unknown error'),
        type:
          ('isSessionExpired' in errorObj && errorObj.isSessionExpired) ? 'session' :
          ('isNetworkError' in errorObj && errorObj.isNetworkError) ? 'network' :
          ('isServerError' in errorObj && errorObj.isServerError) ? 'server' :
          'unknown',
        shouldRetry: canRetry
      });
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [companyId]);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSubmit = async () => {
    if (!name || !address) {
      setModalTitle('Validation Error');
      setModalMessage('Name and address are required');
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => setShowModal(false));
      setOnSecondary(undefined);
      setShowModal(true);
      return;
    }
    try {
      const token = localStorage.getItem('access_token') || '';
      // 1. Update company
      const updatedCompany = await updateCompanyPortal(Number(companyId), {
        name,
        email,
        address: address ? address : ' ',
        phoneNumber: phoneNumber ? phoneNumber : undefined,
        companyStatus: companyStatus || companyStatusValues[0],
      }, token);

      setModalTitle('Successful operation');
      setModalMessage(`Company ${updatedCompany.name} updated successfully!`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => navigate(-1));
      setOnSecondary(undefined);
      setShowModal(true);
    } catch (err: unknown) {
      setModalTitle('Error');
      setModalMessage(err instanceof Error ? err.message : 'Failed to update company.');
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => setShowModal(false));
      setOnSecondary(undefined);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };
  function renderGenericModal () {
    return (
      <CustomModal
        visible={showGenericDialog}
        title="Error"
        message={error?.message || "An unexpected error occurred."}
        primaryText="Ok"
        onPrimary={handleCloseGeneric}
      />
    );
  }
  const handleCloseGeneric = () => {
    console.log('handleCloseGeneric called:', { preventNavigation });

    setPreventNavigation(false);
    setShowGenericDialog(false);
    navigate(`/`);
  };
  const companyStatusItems = Object.values(CompanyStatus).map((status) => ({
    label: status,
    value: status,
  }));

  function renderFabSaveButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleSubmit}
          aria-label="Save company"
          title="Save company"
        >
          <IoSave size={28} color="#fff" />
          {screenWidth >= 1024 && (
            <PoppinsText weight="bold" className="fabText">
              Save
            </PoppinsText>
          )}
        </button>
      </div>
    )
  }

  function renderCompanyDataInput () {
    return (
      <div className={detailDirection === 'row' ? "cs-detailRowContainer" : "cs-detailColumnContainer"}>
        <input
          id='company-name'
          className="cs-input"
          style={{ marginTop: screenWidth >= 850 ? 0 : 12 }}
          placeholder="Name*"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          aria-label="Company name"
        />
        <input
          id='company-email'
          className="cs-input"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          aria-label="Company email"
        />
        <input
          id='company-address'
          className="cs-input"
          placeholder="Address*"
          value={address}
          onChange={e => setAddress(e.target.value)}
          required
          aria-label="Company address"
        />
        <input
          id='company-city'
          className="cs-input"
          placeholder="City*"
          value={city}
          onChange={e => setCity(e.target.value)}
          required
          aria-label="Company city"
        />
        <input
          id='company-county'
          className="cs-input"
          placeholder="County*"
          value={county}
          onChange={e => setCounty(e.target.value)}
          required
          aria-label="Company County"
        />
        <input
          id='company-state'
          className="cs-input"
          placeholder="State*"
          value={state}
          onChange={e => setState(e.target.value)}
          required
          aria-label="Company state"
        />
        <input
          id='company-country'
          className="cs-input"
          placeholder="Country*"
          value={country}
          onChange={e => setCountry(e.target.value)}
          required
          aria-label="Company country"
        />
        <input
          id='company-phoneNumber'
          className="cs-input"
          placeholder="Phone Number*"
          value={phoneNumber}
          onChange={e => setPhoneNumber(e.target.value)}
          type="tel"
          required
          aria-label="Company phone number"
        />
        <input
          id='company-website'
          className="cs-input"
          placeholder="Website*"
          value={website}
          onChange={e => setWebsite(e.target.value)}
          type="url"
          required
          aria-label="Company website"
        />
        <div className="pf-pickerContainer">
          <select
            id='company-status'
            value={companyStatus}
            className="pf-picker"
            onChange={e => setCompanyStatus(e.target.value)}
            aria-label="Select status"
          >
            {companyStatusItems.map(status => (
              <option key={status.value} value={status.value}>{status.label}</option>
            ))}
          </select>
        </div>
      </div>
    )
  }
  return (
    <div className="bodyContainer">
      <TopBar title="Edit company" showBackArrow={true} backTarget={`/companyDetail/${companyId}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected company...")
        ) : error ? (
          <>{renderGenericModal()}</>            
        ) : company ? (
          <div className="pd-mainContainer">
            <div className="cs-container">
              {renderPageHeader(user?.name || null)}

              {renderCompanyDataInput()}

              {/* Modal for errors or confirmations */}
              <CustomModal
                visible={showModal}
                title={modalTitle}
                message={modalMessage}
                primaryText={modalPrimaryText}
                secondaryText={onSecondary ? modalSecondaryText : undefined}
                onPrimary={onPrimary}
                onSecondary={onSecondary}
              />
              {renderFabSaveButton()}
            </div>
          </div>
        ) : (
          <div className="loader-container loaderContainer">
            <IoAlertCircleOutline size={48} color="#d51f2c" />
            <PoppinsText weight="medium" style={{ marginTop: 16, color: '#d51f2c' }}>
              Company not found.
            </PoppinsText>
          </div>        
        )}      
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>  
  );
}
