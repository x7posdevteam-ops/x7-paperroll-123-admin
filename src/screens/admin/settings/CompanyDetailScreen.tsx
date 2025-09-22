import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { IoAlertCircleOutline, IoCartOutline, IoBagOutline, IoReceiptOutline, IoCreateOutline } from 'react-icons/io5';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getCompanyByIdPortal } from '../../../api/companiesApi';
import type { Company } from '../../../types/company';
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
  const { companyId } = useParams<{ companyId: string }>();

  const [company, setCompany] = useState<Company | null>(null);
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

  const loadCompany = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(undefined);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) throw new Error('No authentication token found');

      const companyData = await getCompanyByIdPortal(Number(companyId), token);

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

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  const handleEditCompany = () => {
    if (company) {
      navigate(`/companyEdit/${company.id}`);
    }
  };

  const handleAddMerchant = () => {
    if (company) {
      navigate(`/MerchantAdd/${company.id}`);
    }
  };

  function renderFabEditButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleEditCompany}
          aria-label="Edit company"
          title="Edit company"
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
            Company statistics
          </PoppinsText>
        </div>
        <div className={"menuButtonContainer"}>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/companyCartStats/${companyId}`)} aria-label="Carts Stats">
            <IoCartOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Carts Stats</PoppinsText>
          </button>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/companyOrderStats/${companyId}`)} aria-label="Orders Stats">
            <IoBagOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Orders Stats</PoppinsText>
          </button>
          <button className={`menuOptionButton ${buttonSizeClass}`} onClick={() => navigate(`/companyInvoiceStats/${companyId}`)} aria-label="Invoices Stats">
            <IoReceiptOutline size={48} color="#d51f2c" style={{ marginBottom: 8 }} />
            <PoppinsText weight="bold" className={"menuButtonText"}>Invoices Stats</PoppinsText>
          </button>
        </div>
      </div>
    )
  }

  function renderCompanyData (company: Company | null) {
    if (!company) return null;
    return (
      <div className={detailDirection === 'row' ? "cd-detailRowContainer" : "cd-detailColumnContainer"}>
      {/* <div className={"pd-detailDataContainer"} style={{ width: '100%'}}> */}
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold" >Name: </PoppinsText>
          <PoppinsText weight="regular">{company.name}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Description:</PoppinsText>
          <PoppinsText weight="regular">{company.email}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">Address: </PoppinsText>
          <PoppinsText weight="regular">{company.address}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">City: </PoppinsText>
          <PoppinsText weight="regular">{company.city}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">County: </PoppinsText>
          <PoppinsText weight="regular">{company.county}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">State: </PoppinsText>
          <PoppinsText weight="regular">{company.state}</PoppinsText>
        </div>
        <div className={"pd-detailFieldContainer"} style={{marginTop: 8}}>
          <PoppinsText weight="bold">Country: </PoppinsText>
          <PoppinsText weight="regular">{company.country}</PoppinsText>
        </div>
        {company.companyStatus && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Category:</PoppinsText>
            <PoppinsText weight="regular">{company.companyStatus}</PoppinsText>
          </div>
        )}
        {typeof company.phoneNumber === 'number' && (
          <div className={"pd-detailFieldContainer"}>
            <PoppinsText weight="bold">Phone Number: </PoppinsText>
            <PoppinsText weight="regular">{company.phoneNumber}</PoppinsText>
          </div>
        )}
        <div className={"pd-detailFieldContainer"}>
          <PoppinsText weight="bold">Web Site: </PoppinsText>
          <PoppinsText weight="regular">{company.website}</PoppinsText>
        </div>
      </div>
    )
  }

  function renderMerchantsCards(company: Company | null, screenWidth: number) {
    return (
      <div className={"td-compactDataRows"}>
        <div className={"td-cardsContainer"}>
          {company && company.merchants && company.merchants.length > 0 ? (
            company.merchants.map((merchant, index) => (
              <div 
                key={merchant.id || index} 
                tabIndex={0}
                role="button"
                aria-label={`div details for merchant ${merchant.id}`}
                onClick={() => navigate(`/merchantDetail/${merchant.id}`)}
                className={"td-compactItem"}
              >
                <div className={"td-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
                  {/* <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Id:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{merchant.id ?? "N/A"}</PoppinsText>
                  </div> */}
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>MerchantId:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{merchant.merchantId ?? "N/A"}</PoppinsText>
                  </div>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Name:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{merchant.name ?? "N/A"}</PoppinsText>
                  </div>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Email:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{merchant.email ?? "N/A"}</PoppinsText>
                  </div>
                  <div className={"td-compactField"}>
                    <PoppinsText weight="medium" className={"td-compactLabel"}>Phone:</PoppinsText>
                    <PoppinsText weight="regular" className={"td-compactValue"}>{merchant.phoneNumber ?? "N/A"}</PoppinsText>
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
  function renderMerchantsTable(company: Company) {
    return (
      // table for large screens
      // Header row for table
      <div>
        {/* Horizontal Table div */}
        <div className={"td-dataRows"} style={{ width: '90%', justifySelf: 'center' }}>
          {/* table for large screens */}
          <div>
            <div className={"td-headerRow"} style={{ width: '100%', padding: '4px' }}>
              {/* <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered "}>Id</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered "}>MerchantId</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered "}>Name</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered "}>Email</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered "}>Phone</PoppinsText> */}
              {/* <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-5"}>Id</PoppinsText> */}
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-10"}>MerchantId</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-20"}>Name</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-15"}>Email</PoppinsText>
              <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered cs-dataCell-10"}>Phone</PoppinsText>
            </div>
            <div className={"td-table"} style={{ width: '100%', justifySelf: 'center', justifyContent: 'center' }}>
              {company.merchants && company.merchants.length > 0 ? (
                company.merchants.map((merchant, index) => (
                  <div 
                    key={merchant.id || index} 
                    tabIndex={0}
                    role="button"
                    aria-label={`div details for merchant ${merchant.id}`}
                    onClick={() => navigate(`/merchantDetail/${merchant.id}`)}
                    className={"td-dataRow"} 
                    style={{ justifyContent: 'space-between' }}
                  >
                    {/* <PoppinsText className={"td-dataCell td-dataCell-min60"} style={{ textAlign: 'center' }}>{merchant.id ?? "N/A"}</PoppinsText> */}
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{merchant.merchantId ?? "N/A"}</PoppinsText>
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{merchant.name ?? "N/A"}</PoppinsText>
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{merchant.email ?? "N/A"}</PoppinsText>
                    <PoppinsText className={"td-dataCell td-dataCell-min180"} style={{ flex: 1, textAlign: 'center' }}>{merchant.phoneNumber ?? "N/A"}</PoppinsText>
                  </div>
                ))
              ) : (
                <PoppinsText className={"td-emptyText"}>No merchants found.</PoppinsText>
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
      <TopBar title="Company detail" showBackArrow={true} backTarget={`/companiesList`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected company...")
        ) : error ? (
          renderGenericModal()
        ) : company ? (
          <div className="pd-mainContainer" style={{ height: 'calc(100vh - 150px)', paddingBottom: 10 }}>

            <div className="pd-container">
              {renderPageHeader(user?.name || null)}
              {/* <div className={detailDirection === 'row' ? "cs-detailRowContainer" : "cs-detailColumnContainer"}> */}

                {renderCompanyData(company)}

              {/* </div> */}
            </div>

            {sourceOption === 'settings' ? (

              <PoppinsText weight="semiBold" size={'lg'} className={"td-subtitleCenteredWithTopMargin"} style={{ margin: 12 }}>
                Company Merchants
              </PoppinsText>
            ) : null}

            {sourceOption === 'settings' ? (
              isNarrow ? (
                renderMerchantsCards(company, screenWidth)
              ) : (
                renderMerchantsTable(company)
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
