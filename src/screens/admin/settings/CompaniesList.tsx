import '../../../index.css';
import '../../../styles/transactionListStyles.css';
import { useCallback, useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getCompaniesPortal } from "../../../api/companiesApi";
import { renderPageHeader } from '../../../components/topPageInfo';
import ErrorDisplay from "../../../components/ErrorDisplay";
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { CompanyStatus } from '../../../constants/companyStatus.enum';
import { showLoading } from '../../../components/showLoading';
import type { ApiError } from "../../../hooks/useApiError";
import { useAriaHiddenFix } from '../../../hooks/useAriaHiddenFix';
import type { Company } from "../../../types/company";
import type { User } from '../../../context/UserContext.types';
import { getApiErrorMessage, shouldRetryError } from "../../../utils/errorUtils";
import { FaArrowUp, FaArrowDown, FaTimesCircle, FaPlusCircle } from 'react-icons/fa';
import TopBar from "../../../components/TopBar";
import TabBar from "../../../components/TabBar";
import { useTabOptions } from '../../../components/tabBarOptions';

function renderCompaniesHeader(totalCompanies: number) {
  return (
    <div className={"tl-totalsContainer"}>
      <PoppinsText weight="medium" size={'lg'}>
        Total companies:{" "}
      </PoppinsText>
      <PoppinsText weight="bold"  size={'lg'} style={{color: "#d51f2c"}}>{totalCompanies}</PoppinsText>
      <PoppinsText weight="medium" size={'lg'}>
        Total amount:{" "}
      </PoppinsText>
    </div>
  );
}
function renderCompaniesCards(Companies: Company[], screenWidth: number, navigate: (path: string) => void) {
  return (
    // Compact list div
    <div className={"tl-compactDataRows"} >
      {Companies.map((company: Company) => (
        <div
          key={company.id}
          tabIndex={0}
          role="button"
          aria-label={`div details for company ${company.id}`}
          onClick={() => navigate(`/companyDetail/${company.id}`)}
        >
          <div className={"tl-compactItem"}>
            {/* Data per row */}  
            <div className={"tl-compactRow"} style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
              {/* Company Id */}
              {/* <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>ID:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{company.id}</PoppinsText>
              </div> */}
              {/* Company Name */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Name:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{company.name ?? "-"}</PoppinsText>
              </div>
              {/* email */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Email:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{company.email ?? "-"}</PoppinsText>
              </div>
              {/* Address */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Address:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{company.address ?? "-"}</PoppinsText>
              </div>
              {/* Company Status */}
              <div className={"tl-compactField"}>
                <PoppinsText weight="medium" className={"tl-compactLabel"}>Status:</PoppinsText>
                <PoppinsText weight="regular" className={"tl-compactValue"}>{company.companyStatus}</PoppinsText>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
function renderCompaniesTable(Companies: Company[], navigate: (path: string) => void) {
  return (
    // table for large screens
    // Header row for table
    <div style={{ width: '100%' }}>
      {/* Horizontal Table div */}
      <div className={"tl-dataRows"}>
        {/* table for large screens */}
        {/* Header row for table */}
        <div className={"tl-headerRow"} style={{ justifyContent: 'space-between' }}>
          {/* <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min60"}>ID</PoppinsText> */}
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min120"}>Name</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min180"}>Email</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min180"}>Address</PoppinsText>
          <PoppinsText weight="bold" className={"tl-headerCell tl-dataCell-min120"}>Status</PoppinsText>
        </div>
        {/* details rows for table */}
        {Companies.length === 0 ? (
          <PoppinsText weight="regular" className={"tl-emptyText"}>No invoices found.</PoppinsText>
        ) : (
          <div className={"tl-dataRows"}>
            {Companies.map((item) => (
              <div
                key={item.id}
                tabIndex={0}
                role="button"
                aria-label={`div details for company ${item.id}`}
                onClick={() => navigate(`/companyDetail/${item.id}`)}
              >
                {/* Data cells for each row */}
                <div className={"tl-dataRow"} style={{ justifyContent: 'space-between' }}>
                  {/* Cart Id
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnId"} >{item.id}</PoppinsText> */}
                  {/* Merchant Id */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnMerchant"}>{item.name ?? "-"}</PoppinsText>
                  {/* User Email */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnUser"}>{item.email ?? "-"}</PoppinsText>
                  {/* User Address */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnUser"}>{item.address ?? "-"}</PoppinsText>
                  {/* Cart Status */}
                  <PoppinsText weight="regular" className={"tl-dataCell tl-columnStatus"}>{item.companyStatus}</PoppinsText>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}


export default function CompaniesList({ user }: { user: User | null }) {

  // Apply aria-hidden fix for web accessibility
  useAriaHiddenFix();

  const [token, setToken] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  // const userRole = user?.role || 'user';
  // const userScope = user?.scope || 'portal';

  const [sortBy, setSortBy] = useState<'id' | 'name' | 'address'>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    setToken(storedToken);
  }, []);

  const loadCompanies = useCallback(async () => {
    if (!token) return;
  
    setLoading(true);
    setError(null);
  
    try {
      const data = await getCompaniesPortal(token);
      setCompanies(data);
    } catch (err: unknown) {
      let errorObj: Partial<ApiError> = {};
      if (typeof err === "object" && err !== null) {
        errorObj = err as ApiError;
      }
  
      const friendlyMessage = getApiErrorMessage(errorObj);
      const canRetry = shouldRetryError(errorObj);
  
        setError({
            message: friendlyMessage,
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
  }, [token]);
  
  const navigate = useNavigate();
  const handleAddCompany = useCallback(() => {
    navigate('/companyAdd');
  }, [navigate]);

  useEffect(() => {
    if (!token) return;
    loadCompanies();
  }, [token, loadCompanies]);

  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const isNarrow = screenWidth < 700;

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Defines the tabs and their action
  const filteredCompanies = useMemo(() => {
    if (!selectedStatus) return companies;
    if (selectedStatus === '__NO_STATUS__') {
      return companies.filter(p => !p.companyStatus);
    }
    return companies.filter(p => p.companyStatus === selectedStatus);
  }, [companies, selectedStatus]);

  const totalCompanies = filteredCompanies.length;
  
  const sortedCompanies = useMemo(() => {
    const sorted = [...filteredCompanies];
    sorted.sort((a, b) => {
      let valA: string | number = a[sortBy];
      let valB: string | number = b[sortBy];
      if (sortBy === 'name') {
        valA = typeof valA === 'string' ? valA.toLowerCase() : '';
        valB = typeof valB === 'string' ? valB.toLowerCase() : '';
      } else if (sortBy === 'address') {
        valA = typeof valA === 'number' ? valA : parseFloat(String(valA));
        valB = typeof valB === 'number' ? valB : parseFloat(String(valB));
      } else {
        valA = Number(valA);
        valB = Number(valB);
      }
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredCompanies, sortBy, sortDirection]);

  const sourceOption = localStorage.getItem('source_option') || 'companies';

  if (sourceOption !== 'settings') {
    localStorage.removeItem('source_option');
    localStorage.setItem('source_option', 'companies');
  }

  function renderFilters () {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: 12, gap: 8, flexWrap: "wrap" }}>
        <PoppinsText size="md" weight="medium" style={{ marginRight: 8, fontWeight: '500' }}>Filter by status:</PoppinsText>
        <button className={`pl-viewModeButton${!selectedStatus ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSelectedStatus(null)}>
          <PoppinsText weight="regular" size="sm" style={{ color: !selectedStatus ? '#fff' : '#666' }}>All</PoppinsText>
        </button>
        {Object.values(CompanyStatus).map((cat) => (
          <button key={cat} className={`pl-viewModeButton${selectedStatus === cat ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSelectedStatus(cat)}>
            <PoppinsText weight="regular" size="sm" style={{ color: selectedStatus === cat ? '#fff' : '#666' }}>{cat}</PoppinsText>
          </button>
        ))}
        <button className={`pl-viewModeButton${selectedStatus === '__NO_CATEGORY__' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSelectedStatus('__NO_CATEGORY__')}>
          <PoppinsText weight="regular" size="sm" style={{ color: selectedStatus === '__NO_CATEGORY__' ? '#fff' : '#666' }}>No Status</PoppinsText>
        </button>
        {selectedStatus && (
          <button className={`pl-viewModeButton`} onClick={() => setSelectedStatus(null)}>
            <FaTimesCircle size={20} color="#d51f2c" style={{ alignSelf: 'center' }} />
            <PoppinsText weight="regular" style={{ marginLeft: 4 }}>Clear</PoppinsText>
          </button>
        )}
      </div>
    )
  }

  function renderSorts () {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 12, gap: 8, flexWrap: "wrap" }}>
        <PoppinsText size="md" weight="medium" style={{ marginRight: 8, fontWeight: '500' }}>Sort by:</PoppinsText>
        <button className={`pl-viewModeButton${sortBy === 'id' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortBy('id')}>
          <PoppinsText weight="regular" size="md" style={{ color: sortBy === 'id' ? '#fff' : '#666' }}>ID</PoppinsText>
        </button>
        <button className={`pl-viewModeButton${sortBy === 'name' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortBy('name')}>
          <PoppinsText weight="regular" size="md" style={{ color: sortBy === 'name' ? '#fff' : '#666' }}>Name</PoppinsText>
        </button>
        <button className={`pl-viewModeButton${sortBy === 'address' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortBy('address')}>
          <PoppinsText weight="regular" size="md" style={{ color: sortBy === 'address' ? '#fff' : '#666' }}>Address</PoppinsText>
        </button>
        <button className={`pl-viewModeButton${sortDirection === 'asc' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortDirection('asc')} title="Ascending">
          <FaArrowUp size={18} color={sortDirection === 'asc' ? '#fff' : '#666'} />
        </button>
        <button className={`pl-viewModeButton${sortDirection === 'desc' ? ' pl-viewModeButtonActive' : ''}`} onClick={() => setSortDirection('desc')} title="Descending">
          <FaArrowDown size={18} color={sortDirection === 'desc' ? '#fff' : '#666'} />
        </button>
      </div>
    )
  }

  function renderFabAddButton () {
    return (
      <div className="fabContainer" >
        <button
          className={screenWidth >= 1024 ? 'fabButton' : 'fabIconOnly'}
          onClick={handleAddCompany}
          aria-label="Add new company"
          title="Add company"
        >
          <FaPlusCircle size={28} color="#fff" />
          {screenWidth >= 1024 && (
            <PoppinsText weight="bold" className="fabText">
              Add company
            </PoppinsText>
          )}
        </button>
      </div>
    )
  }

  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  return (
    <div className="bodyContainer">
      <TopBar title="Companies" showBackArrow={true} backTarget={sourceOption === 'settings' ? `/settings` : `/companies`} />
      <ResponsiveContainer>
        {loading ? (
        showLoading("Loading companies...")
        ) : error ? (
          <ErrorDisplay 
            error={error}
            onRetry={error.shouldRetry ? loadCompanies : undefined}
            onDismiss={() => setError(null)}
          />
        ) : (
          <div className="tl-mainContainer">
            {renderPageHeader(user?.name || null)}
            <div className={"tl-container"}>
              {/* Totals */}
              {renderCompaniesHeader(totalCompanies)}
              <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                {renderFilters ()}
                {renderSorts ()}
              </div>
              {filteredCompanies.length === 0 ? (
                <PoppinsText weight="regular" className={"tl-emptyText"}>No companies found.</PoppinsText>
              ) : (
                isNarrow ? (
                  // Compact list div
                  renderCompaniesCards(sortedCompanies, screenWidth, navigate)
                ) : (
                  // Horizontal Table div
                  renderCompaniesTable(sortedCompanies, navigate)
                )
              )}
            </div>
            {sourceOption === 'settings' && renderFabAddButton()}
        </div>
        )
        }      
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}