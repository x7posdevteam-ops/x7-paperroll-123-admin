import { addCompanyPortal} from '../../../api/companiesApi';
import CustomModal from '../../../components/CustomModal';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { useEffect, useState } from 'react';
import PoppinsText from '../../../components/PoppinsText';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productFormStyles.css';
import '../../../styles/companyStyles.css';
import { useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { renderPageHeader } from '../../../components/topPageInfo';
import { IoSave } from 'react-icons/io5';
import { showLoading } from '../../../components/showLoading';
import { CompanyStatus } from '../../../constants/companyStatus.enum';

export default function CompanyAddScreen({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const companyStatusValues = Object.values(CompanyStatus) as string[];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [county, setCounty] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [companyStatus, setCompanyStatus] = useState<string>(companyStatusValues[0]);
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
  
  // For web: input file handler
  // const handleWebFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (file) {
  //     const error = validateImageFile(file);
  //     if (error) {
  //       setModalTitle('Error');
  //       setModalMessage(`Invalid image: ${error}`);
  //       setModalPrimaryText('Ok');
  //       setOnPrimary(() => () => setShowModal(false));
  //       setOnSecondary(undefined);
  //       setShowModal(true);
  //       return;
  //     }
  //     setWebFile(file);
  //     setImage(URL.createObjectURL(file)); // To preview
  //   }
  // };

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
      // 1. Create company without imageUrl
      const company = await addCompanyPortal({
        name,
        email,
        address,
        phoneNumber: phoneNumber ? phoneNumber : undefined,
        website: website ? website : undefined,
        companyStatus: companyStatus ? companyStatus : undefined,
      }, token);
      console.log('Created company:', company);

      setModalTitle('Successful operation');
      setModalMessage(`Company added successfully!`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => navigate(-1));
      setOnSecondary(undefined);
      setShowModal(true);
    } catch (err) {
      setModalTitle('Error');
      setModalMessage(`Error: ${(err as Error).message} : Failed to add company.`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => setShowModal(false));
      setOnSecondary(undefined);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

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
  // function renderProductImageInput () {
  //   return (
  //     <div style={{ display: 'flex', alignItems: 'center', marginRight: screenWidth >= 850 ? 24 : 0, marginBottom: screenWidth >= 850 ? 0 : 16 }}>
  //       <input
  //         ref={fileInputRef}
  //         type="file"
  //         accept="image/*"
  //         onChange={handleWebFileChange}
  //         style={{ display: 'none' }}
  //         title="Select product image"
  //       />
  //       <div
  //         onClick={() => fileInputRef.current?.click()}
  //         className="pf-imagePickerButton"
  //         style={{
  //           cursor: 'pointer',
  //           display: 'flex',
  //           flexDirection: 'column',
  //           alignItems: 'center',
  //           justifyContent: 'center',
  //           minWidth: 200,
  //           minHeight: 200,
  //           backgroundColor: '#fff',
  //           border: '2px solid #d51f2c',
  //           borderRadius: 8,
  //           marginBottom: 16,
  //         }}
  //         role="button"
  //         aria-label="Select image"
  //         tabIndex={0}
  //       >
  //         {image ? (
  //           <img src={image} alt="preview" style={{ width: 190, height: 190, borderRadius: 8, marginBottom: 8 }} />
  //         ) : (
  //           <IoImageOutline size={48} color="#999" />
  //         )}
  //         <PoppinsText>Select image</PoppinsText>
  //       </div>
  //     </div>
  //   )
  // }
  const companyStatusItems = Object.values(CompanyStatus).map((status) => ({
    label: status,
    value: status,
  }));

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
      <TopBar title="Add company" showBackArrow={true} backTarget={`/companiesList`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected company...")
        ) : ( 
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
        )}
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>   
  );
}
