import { getMerchantByIdPortal, updateMerchantPortal } from '../../../api/merchantsApi';
import type { Merchant } from '../../../types/merchant';
import CustomModal from '../../../components/CustomModal';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { IoAlertCircleOutline, IoSave } from 'react-icons/io5';
import { useEffect, useState } from 'react';
import PoppinsText from '../../../components/PoppinsText';
import { MerchantStatus } from '../../../constants/merchantStatus.enum';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productFormStyles.css';
// import '../../../styles/merchantStyles.css';
import { useParams, useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TabBar from '../../../components/TabBar';
import TopBar from '../../../components/TopBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
import { renderPageHeader } from '../../../components/topPageInfo';

export default function MerchantEditScreen({ user }: { user: User | null }) {
  // const API_BASE_URL = 'http://localhost:3000';
  const navigate = useNavigate();
  const merchantStatusValues = Object.values(MerchantStatus) as string[];
  const { id } = useParams<{ id: string }>();

  const [merchant, setMerchant] = useState<Merchant | null>(null);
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
  const [merchantStatus, setMerchantStatus] = useState<string>(merchantStatusValues[0]);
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
    const fetchMerchant = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('access_token') || '';
        const merchant = await getMerchantByIdPortal(Number(id), token);
        setName(merchant.name || '');
        setMerchantId(merchant.merchantId || '');
        setEmail(merchant.email || '');
        setAddress(merchant.address ? merchant.address : '');
        setCity(merchant.city ? merchant.city : '');
        setCounty(merchant.county ? merchant.county : '');
        setState(merchant.state ? merchant.state : '');
        setCountry(merchant.country ? merchant.country : '');
        setPhoneNumber(merchant.phoneNumber ? String(merchant.phoneNumber) : ''); 
        setWebsite(merchant.website ? merchant.website : '');
        setMerchantStatus(merchant.merchantStatus);
        setMerchant(merchant);
      } catch (err: unknown) {
        setModalTitle('Error');
        setModalMessage(err instanceof Error ? err.message : 'Could not load merchant data.');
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
    fetchMerchant();
  }, [id]);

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
      // 1. Update merchant
      const updatingMerchant = {
        merchantId,
        name,
        email,
        address,
        city,
        county,
        state,
        country,
        phoneNumber: phoneNumber ? phoneNumber : undefined,
        website,
        merchantStatus
      };
      const updatedMerchant = await updateMerchantPortal(Number(id), updatingMerchant, token);

      setModalTitle('Successful operation');
      setModalMessage(`Merchant ${updatedMerchant.name} updated successfully!`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => navigate(-1));
      setOnSecondary(undefined);
      setShowModal(true);
    } catch (err: unknown) {
      setModalTitle('Error');
      setModalMessage(err instanceof Error ? err.message : 'Failed to update merchant.');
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
  const merchantStatusItems = Object.values(MerchantStatus).map((status) => ({
    label: status,
    value: status,
  }));

  function renderFabSaveButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleSubmit}
          aria-label="Save merchant"
          title="Save merchant"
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

  function renderMerchantDataInput () {
    return (
      <div className={detailDirection === 'row' ? "cs-detailRowContainer" : "cs-detailColumnContainer"} style={{ gap: detailDirection === 'row' ? 8 : 4 }}>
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
          style={{ marginTop: screenWidth >= 850 ? 0 : 12 }}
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
  return (
    <div className="bodyContainer">
      <TopBar title="Edit merchant" showBackArrow={true} backTarget={`/merchantDetail/${Number(id)}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected merchant...")
        ) : error ? (
          <>{renderGenericModal()}</>            
        ) : merchant ? (
          <div className="pd-mainContainer">
            <div className="cs-container">
              {renderPageHeader(user?.name || null)}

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
        ) : (
          <div className="loader-container loaderContainer">
            <IoAlertCircleOutline size={48} color="#d51f2c" />
            <PoppinsText weight="medium" style={{ marginTop: 16, color: '#d51f2c' }}>
              Merchant not found.
            </PoppinsText>
          </div>        
        )}      
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>  
  );
}
