import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { IoAlertCircleOutline, IoCartOutline, IoBagOutline, IoReceiptOutline, IoCreateOutline } from 'react-icons/io5';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getMerchantByIdPortal } from '../../../api/merchantsApi';
import type { Merchant } from '../../../types/merchant';
import PoppinsText from '../../../components/PoppinsText';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productsStyles.css';
import '../../../styles/screenMenuStyles.css';
import { useParams, useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TabBar from '../../../components/TabBar';
import TopBar from '../../../components/TopBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
import { renderPageHeader } from '../../../components/topPageInfo';
import CustomModal from '../../../components/CustomModal';
import { FaPlusCircle } from 'react-icons/fa';

export default function ProductDetailScreen({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);
  const tabs = useTabOptions({ role: user?.role ? user.role : '' });
  
  let buttonSizeClass = 'sizeLarge';
  if (screenWidth < 524) {
    buttonSizeClass = 'sizeSmall';
  } else if (screenWidth < 1200) {
    buttonSizeClass = 'sizeMedium';
  }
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

  const loadMerchant = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(undefined);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) throw new Error('No authentication token found');

      const merchantData = await getMerchantByIdPortal(Number(id), token);

      setMerchant(merchantData);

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
  }, [id]);

  useEffect(() => {
    loadMerchant();
  }, [loadMerchant]);

  const handleEditMerchant = () => {
    if (merchant) {
      navigate(`/merchantEdit/${merchant.id}`);
    }
  };

  const handleAddMerchant = () => {
    if (merchant) {
      navigate(`/MerchantAdd/${merchant.id}`);
    }
  };

  function renderFabEditButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleEditMerchant}
          aria-label="Edit merchant"
          title="Edit merchant"
        >
          <IoCreateOutline size={28} color="#fff" />
          {screenWidth >= 1024 && (
            <PoppinsText weight="bold" className="fabText">
              Edit
            </PoppinsText>
          )}
        </button>
      </div>
    )
  }
  function renderFabAddMerchantButton () {
    return (
      <div className="fabContainer"  style={{   right: 'calc(10% + 78px)' }} >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleAddMerchant}
          aria-label="Add new merchant"
          title="Add merchant"
        >
          <FaPlusCircle size={28} color="#fff" />
          {screenWidth >= 1024 && (
            <PoppinsText weight="bold" className="fabText">
              Add Merchant
            </PoppinsText>
          )}
        </button>
      </div>
    )
  }

  function renderStatisticsSection() {
    return (
      <div className={"productStatisticsContainer"}>
        <div className={"pd-header"}>
          <PoppinsText weight="bold" size={'2xl'}>
            Merchant statistics
          </PoppinsText>
        </div>
        <div className={"menuButtonContainer"}>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/merchantCartStats/${merchant?.id}`)} aria-label="Carts Stats">
            <IoCartOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Carts Stats</PoppinsText>
          </button>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/merchantOrderStats/${merchant?.id}`)} aria-label="Orders Stats">
            <IoBagOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Orders Stats</PoppinsText>
          </button>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/merchantInvoiceStats/${merchant?.id}`)} aria-label="Invoices Stats">
            <IoReceiptOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Invoices Stats</PoppinsText>
          </button>
        </div>
      </div>
    )
  }

  function renderMerchantData (merchant: Merchant | null) {
    if (!merchant) return null;
    return (
      <div className={detailDirection === 'row' ? "cd-detailRowContainer" : "cd-detailColumnContainer"}>
      {/* <div className={"pd-detailDataContainer"} style={{ width: '100%'}}> */}
        {merchant.company && (        
          <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold" >Company: </PoppinsText>
          <PoppinsText weight="regular">{merchant.company.name}</PoppinsText>
        </div>
        )}
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold" >Name: </PoppinsText>
          <PoppinsText weight="regular">{merchant.name}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Description:</PoppinsText>
          <PoppinsText weight="regular">{merchant.email}</PoppinsText>
        </div>
        {merchant.address && (
          <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
            <PoppinsText weight="bold">Address: </PoppinsText>
            <PoppinsText weight="regular">{merchant.address}</PoppinsText>
          </div>
        )}
        {merchant.city && (
          <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
            <PoppinsText weight="bold">City: </PoppinsText>
            <PoppinsText weight="regular">{merchant.city}</PoppinsText>
          </div>
        )}
        {merchant.county && (
          <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
            <PoppinsText weight="bold">County: </PoppinsText>
            <PoppinsText weight="regular">{merchant.county}</PoppinsText>
          </div>
        )}
        {merchant.state && (
          <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
            <PoppinsText weight="bold">State: </PoppinsText>
            <PoppinsText weight="regular">{merchant.state}</PoppinsText>
          </div>
        )}
        {merchant.country && (
          <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
            <PoppinsText weight="bold">Country: </PoppinsText>
            <PoppinsText weight="regular">{merchant.country}</PoppinsText>
          </div>
        )}
        {merchant.merchantStatus && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Category:</PoppinsText>
            <PoppinsText weight="regular">{merchant.merchantStatus}</PoppinsText>
          </div>
        )}
        {typeof merchant.phoneNumber === 'number' && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Phone Number: </PoppinsText>
            <PoppinsText weight="regular">{merchant.phoneNumber}</PoppinsText>
          </div>
        )}
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Web Site: </PoppinsText>
          <PoppinsText weight="regular">{merchant.website}</PoppinsText>
        </div>
      </div>
    )
  }

  function renderUsersCards(merchant: Merchant | null, screenWidth: number) {
    return (
      <div className={"td-compactDataRows"}>
        <div className={"td-cardsContainer"}>
          {merchant && merchant.users && merchant.users.length > 0 ? (
            merchant.users.map((user, index) => (
              <div 
                key={user.id || index} 
                tabIndex={0}
                role="button"
                aria-label={`div details for user ${user.id}`}
                onClick={() => navigate(`/userDetail/${user.id}`)}
                className={"td-compactItem"}
              >
                <div className={"td-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Username:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{user.username ?? "N/A"}</PoppinsText>
                  </div>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Name:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{user.name ?? "N/A"}</PoppinsText>
                  </div>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Email:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{user.email ?? "N/A"}</PoppinsText>
                  </div>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Phone:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{user.phoneNumber ?? "N/A"}</PoppinsText>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <PoppinsText className={"td-emptyText"}>No merchants found.</PoppinsText>
          )}
        </div>
      </div>
    )
  }
  function renderUsersTable(merchant: Merchant) {
    return (
      // table for large screens
      // Header row for table
      <div>
        {/* Horizontal Table div */}
        <div className={"td-dataRows"} style={{ width: '90%', justifySelf: 'center' }}>
          {/* table for large screens */}
          <div>
            <div className={"td-headerRow"} style={{ width: '100%', padding: '4px' }}>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-10"}>Username</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-20"}>Name</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-15"}>Email</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-10"}>Phone</PoppinsText>
            </div>
            <div className={"td-table"} style={{ width: '100%', justifySelf: 'center', justifyContent: 'center' }}>
              {merchant.users && merchant.users.length > 0 ? (
                merchant.users.map((user, index) => (
                  <div
                    key={user.id || index}
                    tabIndex={0}
                    role="button"
                    aria-label={`div details for user ${user.id}`}
                    onClick={() => navigate(`/userDetail/${user.id}`)}
                    className={"td-dataRow"}
                    style={{ justifyContent: 'space-between' }}
                  >
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{user.username ?? "N/A"}</PoppinsText>
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{user.name ?? "N/A"}</PoppinsText>
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{user.email ?? "N/A"}</PoppinsText>
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{user.phoneNumber ?? "N/A"}</PoppinsText>
                  </div>
                ))
              ) : (
                <PoppinsText className={"td-emptyText"}>No users found.</PoppinsText>
              )}
            </div>
          </div>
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

  const isNarrow = screenWidth < 920;

  const sourceOption = localStorage.getItem('source_option') || 'home';
  if (sourceOption !== 'settings') {
    localStorage.removeItem('source_option');
    localStorage.setItem('source_option', 'companies');
  }

  return (
    <div className="bodyContainer">
      <TopBar title="Merchant detail" showBackArrow={true} backTarget={`/companyDetail/${merchant?.companyId}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected merchant...")
        ) : error ? (
          renderGenericModal()
        ) : merchant ? (
          <div className="pd-mainContainer" style={{ height: 'calc(100vh - 150px)', paddingBottom: 10 }}>

            <div className="pd-container">
              {renderPageHeader(user?.name || null)}
              {/* <div className={detailDirection === 'row' ? "cs-detailRowContainer" : "cs-detailColumnContainer"}> */}

                {renderMerchantData(merchant)}

              {/* </div> */}
            </div>

            {sourceOption === 'settings' ? (

              <PoppinsText weight="semiBold" size={'lg'} className={"td-subtitleCenteredWithTopMargin"} style={{ margin: 12 }}>
                Merchant Users
              </PoppinsText>
            ) : null}

            {sourceOption === 'settings' ? (
              isNarrow ? (
                renderUsersCards(merchant, screenWidth)
              ) : (
                renderUsersTable(merchant)
              )
            ) : null}
            {sourceOption !== 'settings' && renderStatisticsSection()}

            {sourceOption === 'settings' && renderFabEditButton()}

            {sourceOption === 'settings' && renderFabAddMerchantButton()}

          </div>
        ) : (
          <div className="loader-container loaderContainer">
            <IoAlertCircleOutline size={48} color="#d51f2c" />
            <PoppinsText weight="medium" style={{ marginTop: 16, color: '#d51f2c' }}>
              Product not found.
            </PoppinsText>
          </div>
        )}      
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}
