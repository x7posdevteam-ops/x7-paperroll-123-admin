import { addMerchantPortal} from '../../../api/merchantsApi';
import CustomModal from '../../../components/CustomModal';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { useCallback, useEffect, useRef, useState } from 'react';
import PoppinsText from '../../../components/PoppinsText';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productFormStyles.css';
import '../../../styles/companyStyles.css';
import { useParams, useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { renderPageHeader } from '../../../components/topPageInfo';
import { IoSave } from 'react-icons/io5';
import { showLoading } from '../../../components/showLoading';
import { MerchantStatus } from '../../../constants/merchantStatus.enum';
import { getCompanyByIdPortal } from '../../../api/companiesApi';
import type { Company } from '../../../types/company';

export default function MerchantAddScreen({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const merchantStatusValues = Object.values(MerchantStatus) as string[];
  const { companyId } = useParams<{ companyId: string }>();
  const numericCompanyId = companyId ? Number(companyId) : 0;
  const [company, setCompany] = useState<Company | null>(null);
  
  const [name, setName] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [county, setCounty] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState<boolean>(true);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const [merchantStatus, setMerchantStatus] = useState<string>(merchantStatusValues[0]);
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);
  
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalPrimaryText, setModalPrimaryText] = useState('Ok');
  const [modalSecondaryText] = useState('Cancel');
  const [onPrimary, setOnPrimary] = useState<() => void>(() => () => setShowModal(false));
  const [onSecondary, setOnSecondary] = useState<(() => void) | undefined>(undefined);
  // const fileInputRef = useRef<HTMLInputElement>(null);
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  const getDetailDirection = () => {
    if (screenWidth > 768) 
      return 'row'
    else 
      return 'column';
  };
  const detailDirection = getDetailDirection();


  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadingRef = useRef(false);
    
  const loadCompany = useCallback(async () => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);
      setError(undefined);
  
      try {
        const token = localStorage.getItem("access_token");
        if (!token) throw new Error('No authentication token found');
  
        const companyData = await getCompanyByIdPortal(Number(companyId), token);
        console.log('Fetched company data:', companyData);
        setCompany(companyData);
      } catch (err) {
        setShowGenericDialog(true);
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
        // loadingRef.current = false;
      }
    }, [companyId]);
  
  const handleSubmit = async () => {
    if (!name || !email) {
      setModalTitle('Validation Error');
      setModalMessage(`Name and email are required`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => setShowModal(false));
      setOnSecondary(undefined);
      setShowModal(true);
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('Not authenticated.');
      // 1. Create merchant without imageUrl
      console.log('Creating merchant with data:', { companyId, numericCompanyId, merchantId, name, email, address, city, county, state, country, phoneNumber, website, merchantStatus });
      const merchant = await addMerchantPortal({
        companyId: numericCompanyId ? numericCompanyId : 0,
        merchantId,
        name,
        email,
        address,
        city,
        county,
        state,
        country,
        phoneNumber: phoneNumber ? phoneNumber : undefined,
        website: website ? website : undefined,
        merchantStatus: merchantStatus ? merchantStatus : undefined,
      }, token);
      console.log('Created merchant:', merchant);

      setModalTitle('Successful operation');
      setModalMessage(`Merchant added successfully!`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => navigate(-1));
      setOnSecondary(undefined);
      setShowModal(true);
    } catch (err) {
      setModalTitle('Error');
      setModalMessage(`Error: ${(err as Error).message} : Failed to add merchant.`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => setShowModal(false));
      setOnSecondary(undefined);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  function renderFabSaveButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleSubmit}
          aria-label="Save product"
          title="Save product"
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

  const merchantStatusItems = Object.values(MerchantStatus).map((status) => ({
    label: status,
    value: status,
  }));

  function renderMerchantDataInput () {
    return (
      <div className={detailDirection === 'row' ? "cs-detailRowContainer" : "cs-detailColumnContainer"} style={{ maxHeight: 'calc(100vh - 240px)', overflowY: 'auto' }}>
        <input
          id='merchant-id'
          className="cs-input"
          placeholder="Merchant ID*"
          value={merchantId}
          onChange={e => setMerchantId(e.target.value)}
          required
          aria-label="Merchant ID"
        />
        <input
          id='merchant-name'
          className="cs-input"
          placeholder="Name*"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          aria-label="Merchant name"
        />
        <input
          id='merchant-email'
          className="cs-input"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          aria-label="Merchant email"
        />
        <input
          id='merchant-address'
          className="cs-input"
          placeholder="Address*"
          value={address}
          onChange={e => setAddress(e.target.value)}
          required
          aria-label="Merchant address"
        />
        <input
          id='merchant-city'
          className="cs-input"
          placeholder="City*"
          value={city}
          onChange={e => setCity(e.target.value)}
          required
          aria-label="Merchant city"
        />
        <input
          id='merchant-county'
          className="cs-input"
          placeholder="County*"
          value={county}
          onChange={e => setCounty(e.target.value)}
          required
          aria-label="Merchant County"
        />
        <input
          id='merchant-state'
          className="cs-input"
          placeholder="State*"
          value={state}
          onChange={e => setState(e.target.value)}
          required
          aria-label="Merchant state"
        />
        <input
          id='merchant-country'
          className="cs-input"
          placeholder="Country*"
          value={country}
          onChange={e => setCountry(e.target.value)}
          required
          aria-label="Merchant country"
        />
        <input
          id='merchant-phoneNumber'
          className="cs-input"
          placeholder="Phone Number*"
          value={phoneNumber}
          onChange={e => setPhoneNumber(e.target.value)}
          type="tel"
          required
          aria-label="Merchant phone number"
        />
        <input
          id='merchant-website'
          className="cs-input"
          placeholder="Website*"
          value={website}
          onChange={e => setWebsite(e.target.value)}
          type="url"
          required
          aria-label="Merchant website"
        />
        <div className="pf-pickerContainer">
          <select
            id='merchant-status'
            value={merchantStatus}
            className="pf-picker"
            onChange={e => setMerchantStatus(e.target.value)}
            aria-label="Select status"
          >
            {merchantStatusItems.map(status => (
              <option key={status.value} value={status.value}>{status.label}</option>
            ))}
          </select>
        </div>

      </div>
    )
  }

  function renderCompanyData (company: Company | null) {
    if (!company) return null;
    return (
      <div className={detailDirection === 'row' ? "cd-detailRowContainer" : "cd-detailColumnContainer"}>
      {/* <div className={"pd-detailDataContainer"} style={{ width: '100%'}}> */}
        <div className={"pd-detailFieldContainer"} style={{ flex: 1, marginRight: detailDirection === 'row' ? 20 : 0, marginBottom: detailDirection === 'column' ? 8 : 12 }}>
          <PoppinsText weight="bold" >Company Name: </PoppinsText>
          <PoppinsText weight="regular">{company.name}</PoppinsText>
        </div>
      </div>
    )
  }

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


  return (
    <div className="bodyContainer">
      <TopBar title="Add merchant" showBackArrow={true} backTarget={`/companyDetail/${companyId}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected company...")
        ) : error ? (
          renderGenericModal()
        ) : company ? (          
          <div className="pd-mainContainer">
            <div className="cs-container">
              {renderPageHeader(user?.name || null)}

              {renderCompanyData(companyId ? company : null)}
              
              {renderMerchantDataInput()}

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
        ) : null}
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>   
  );
}
