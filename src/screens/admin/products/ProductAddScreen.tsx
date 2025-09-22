import { addProductPortal, uploadImage } from '../../../api/productsApi';
// import AccessibilityWrapper from '../../../components/AccessibilityWrapper';
// import AppLogo from '../../../components/AppLogo';
import CustomModal from '../../../components/CustomModal';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
// import { FaPlusCircle } from 'react-icons/fa';
import React, { useEffect, useRef, useState } from 'react';
import PoppinsText from '../../../components/PoppinsText';
import { ProductCategory } from '../../../constants/productCategory.enum';
import { ProductStatus } from '../../../constants/productStatus.enum';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productFormStyles.css';
import { validateImageFile } from '../../../utils/imageValidation';
import { useNavigate } from 'react-router-dom';
// import PageTitle from '../../../components/PageTitle';
import type { User } from '../../../context/UserContext.types';
import TopBar from '../../../components/TopBar';
import TabBar from '../../../components/TabBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { renderPageHeader } from '../../../components/topPageInfo';
import { IoImageOutline, IoSave } from 'react-icons/io5';
import { showLoading } from '../../../components/showLoading';

export default function ProductAddScreen({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const categoryValues = Object.values(ProductCategory) as string[];
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [isActive, setIsActive] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [category, setCategory] = useState<string>(categoryValues[0]);
  const [webFile, setWebFile] = useState<File | null>(null);
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);
  
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalPrimaryText, setModalPrimaryText] = useState('Ok');
  const [modalSecondaryText] = useState('Cancel');
  const [onPrimary, setOnPrimary] = useState<() => void>(() => () => setShowModal(false));
  const [onSecondary, setOnSecondary] = useState<(() => void) | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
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
  const handleWebFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const error = validateImageFile(file);
      if (error) {
        setModalTitle('Error');
        setModalMessage(`Invalid image: ${error}`);
        setModalPrimaryText('Ok');
        setOnPrimary(() => () => setShowModal(false));
        setOnSecondary(undefined);
        setShowModal(true);
        return;
      }
      setWebFile(file);
      setImage(URL.createObjectURL(file)); // To preview
    }
  };

  const handleSubmit = async () => {
    if (!name || !price) {
      setModalTitle('Validation Error');
      setModalMessage(`Name and price are required`);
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
      // 1. Create product without imageUrl
      const product = await addProductPortal({
        name,
        description,
        price: price ? parseFloat(price) : 0,
        stock: stock ? Number(stock) : undefined,
        productStatus: isActive ? ProductStatus.ACTIVE : ProductStatus.INACTIVE,
        productCategory: category || undefined,
      }, token);
      // 2. Upload image if it exists
      if (webFile && product.id) {
        const uploadResponse = await uploadImage(product.id, webFile, token);
        if (!uploadResponse.imagePath) {
          throw new Error('Image upload failed');
        }
        product.imageUrl = uploadResponse.imagePath;
      }
      setModalTitle('Successful operation');
      setModalMessage(`Product and image added successfully!`);
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => navigate(-1));
      setOnSecondary(undefined);
      setShowModal(true);
    } catch (err) {
      setModalTitle('Error');
      setModalMessage(`Error: ${(err as Error).message} : Failed to add product.`);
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
  function renderProductImageInput () {
    return (
      <div style={{ display: 'flex', alignItems: 'center', marginRight: screenWidth >= 850 ? 24 : 0, marginBottom: screenWidth >= 850 ? 0 : 16 }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleWebFileChange}
          style={{ display: 'none' }}
          title="Select product image"
        />
        <div
          onClick={() => fileInputRef.current?.click()}
          className="pf-imagePickerButton"
          style={{
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 200,
            minHeight: 200,
            backgroundColor: '#fff',
            border: '2px solid #d51f2c',
            borderRadius: 8,
            marginBottom: 16,
          }}
          role="button"
          aria-label="Select image"
          tabIndex={0}
        >
          {image ? (
            <img src={image} alt="preview" style={{ width: 190, height: 190, borderRadius: 8, marginBottom: 8 }} />
          ) : (
            <IoImageOutline size={48} color="#999" />
          )}
          <PoppinsText>Select image</PoppinsText>
        </div>
      </div>
    )
  }

  function renderProductDataInput () {
    return (
      <div style={{ display: 'flex', flexDirection: 'column'}}>
        <input
          className={"pf-input"}
          placeholder="Name*"
          value={name}
          onChange={e => setName(e.target.value)}
          type="text"
          required
          title="Product name"
          aria-label="Product name"
        />
        <textarea
          className={"pf-input"}
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={3}
          title="Product description"
          aria-label="Product description"
        />
        <input
          className={"pf-input"}
          placeholder="Price*"
          value={price}
          onChange={e => setPrice(e.target.value)}
          type="number"
          min="0"
          step="0.01"
          required
          title="Product price"
          aria-label="Product price"
        />
        <input
          className={"pf-input"}
          placeholder="Stock"
          value={stock}
          onChange={e => setStock(e.target.value)}
          type="number"
          min="0"
          title="Product stock"
          aria-label="Product stock"
        />
        <div className={"pf-pickerContainer"}>
          <select
            className={"pf-picker"}
            value={category}
            onChange={e => setCategory(e.target.value)}
            title="Product category"
            aria-label="Product category"
          >
            {categoryValues.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className={"pf-switchRow"}>
          <PoppinsText weight="medium" style={{ fontSize: 16 }}>Active</PoppinsText>
          <input
            type="checkbox"
            checked={isActive === ProductStatus.ACTIVE ? true : false}
            onChange={e => setIsActive(e.target.checked ? ProductStatus.ACTIVE : ProductStatus.INACTIVE)}
            className={"checkbox"}
            title="Product active"
            aria-label="Product active"
            style={{ marginLeft: 8, width: 24, height: 24, accentColor: '#d51f2c' }}
          />
        </div>
      </div>
    )
  }
  return (
    <div className="bodyContainer">
      <TopBar title="Add product" showBackArrow={true} backTarget={`/productsList`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected product...")
        ) : ( 
          <div className="pd-mainContainer">
            <div className="pd-container">
              {renderPageHeader(user?.name || null)}
                <div className={detailDirection === 'row' ? "pd-detailRowContainer" : "pd-detailColumnContainer"}>

                  <div style={screenWidth >= 850 ? { display: 'flex', flexDirection: 'row', justifySelf: 'center' } : { width: '100%' }}>
              
                  {/* <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}> */}
                    {/* Column 1: Image */}
                    {renderProductImageInput()}

                    {/* Column 2: Form */}
                    {renderProductDataInput()}

                  {/* </div> */}
                </div>
              </div>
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
