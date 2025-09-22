import { getProductByIdPortal, updateProductPortal, uploadImage } from '../../../api/productsApi';
import CustomModal from '../../../components/CustomModal';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { validateImageFile } from '../../../utils/imageValidation';
import { IoAlertCircleOutline, IoImageOutline, IoSave } from 'react-icons/io5';
import React, { useEffect, useRef, useState } from 'react';
import PoppinsText from '../../../components/PoppinsText';
import { ProductCategory } from '../../../constants/productCategory.enum';
import { ProductStatus } from '../../../constants/productStatus.enum';
import '../../../styles/productDetailStyles.css';
import '../../../styles/productFormStyles.css';
import { useParams, useNavigate } from 'react-router-dom';
import type { User } from '../../../context/UserContext.types';
import TabBar from '../../../components/TabBar';
import TopBar from '../../../components/TopBar';
import { useTabOptions } from '../../../components/tabBarOptions';
import { showLoading } from '../../../components/showLoading';
import { renderPageHeader } from '../../../components/topPageInfo';

import type { Product } from '../../../types/product';

export default function ProductEditScreen({ user }: { user: User | null }) {
  const API_BASE_URL = 'http://localhost:3000';
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [isActive, setIsActive] = useState('');
  const [loading, setLoading] = useState(false);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);

  // Image state
  const [image, setImage] = useState<string>('');
  const [category, setCategory] = useState<string>(Object.values(ProductCategory)[0]);
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);
  const [webFile, setWebFile] = useState<File | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalPrimaryText, setModalPrimaryText] = useState('Ok');
//  const [modalSecondaryText, setModalSecondaryText] = useState('Cancel');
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

  // const productStyles = productFormStyles;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const getImageUrl = React.useCallback(
    (imageUrl: string | undefined) => {
      if (!imageUrl) return '';
      return imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
    },
    [API_BASE_URL]
  );
  // Load product data
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('access_token') || '';
        const prod = await getProductByIdPortal(Number(productId), token);
        setName(prod.name || '');
        setDescription(prod.description || '');
        setPrice(prod.price ? String(prod.price) : '');
        setStock(prod.stock ? String(prod.stock) : ''); 
        setIsActive(prod.productStatus);
        setCategory(prod.productCategory || Object.values(ProductCategory)[0]);
        setImage(getImageUrl(prod.imageUrl) || '');
        setProduct(prod);
      } catch (err: unknown) {
        setModalTitle('Error');
        setModalMessage(err instanceof Error ? err.message : 'Could not load product data.');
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
    fetchProduct();
  }, [productId, getImageUrl]);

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

  // For mobile: ImagePicker
  // Removed mobile image picker logic

  const handleSubmit = async () => {
    if (!name || !price) {
      setModalTitle('Validation Error');
      setModalMessage('Name and price are required');
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => setShowModal(false));
      setOnSecondary(undefined);
      setShowModal(true);
      return;
    }
    try {
      const token = localStorage.getItem('access_token') || '';
      // 1. Update product
      const updatedProduct = await updateProductPortal(Number(productId), {
        name,
        description,
        price: price ? parseFloat(price) : 0,
        stock: stock ? Number(stock) : undefined,
        productStatus: isActive,
        productCategory: category || undefined,
      }, token);
      // 2. Upload image if changed
      if (webFile && updatedProduct.id) {
        const uploadResponse = await uploadImage(updatedProduct.id, webFile, token);
        updatedProduct.imageUrl = uploadResponse.imagePath;
      }
      setModalTitle('Successful operation');
      setModalMessage('Product and image updated successfully!');
      setModalPrimaryText('Ok');
      setOnPrimary(() => () => navigate(-1));
      setOnSecondary(undefined);
      setShowModal(true);
    } catch (err: unknown) {
      setModalTitle('Error');
      setModalMessage(err instanceof Error ? err.message : 'Failed to update product.');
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
  const categoryItems = Object.values(ProductCategory).map((cat) => ({
    label: cat,
    value: cat,
  }));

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
          className="pf-input"
          style={{ marginTop: screenWidth >= 850 ? 0 : 24 }}
          placeholder="Name*"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          aria-label="Product name"
        />
        <textarea
          className="pf-input"
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          aria-label="Product description"
        />
        <input
          className="pf-input"
          placeholder="Price*"
          value={price}
          onChange={e => setPrice(e.target.value)}
          type="number"
          step="0.01"
          required
          aria-label="Product price"
        />
        <input
          className="pf-input"
          placeholder="Stock"
          value={stock}
          onChange={e => setStock(e.target.value)}
          type="number"
          aria-label="Product stock"
        />
        <div className="pf-pickerContainer">
          <select
            value={category}
            className="pf-picker"
            onChange={e => setCategory(e.target.value)}
            aria-label="Select category"
          >
            {categoryItems.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>
        <div className="pf-switchRow">
          <PoppinsText weight="medium" style={{ fontSize: 16 }}>Active</PoppinsText>
          <input
            type="checkbox"
            checked={isActive === ProductStatus.ACTIVE ? true : false}
            onChange={e => setIsActive(e.target.checked ? ProductStatus.ACTIVE : ProductStatus.INACTIVE)}
            aria-label="Active"
            style={{ marginLeft: 8, width: 24, height: 24, accentColor: '#d51f2c' }}
          />
        </div>

      </div>
    )
  }

  return (
    <div className="bodyContainer">
      <TopBar title="Edit product" showBackArrow={true} backTarget={`/product/${productId}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected product...")
        ) : error ? (
          <>{renderGenericModal()}</>            
        ) : product ? (
          <div className="pd-mainContainer">
            <div className="pd-container">
              {renderPageHeader(user?.name || null)}
              <div className={detailDirection === 'row' ? "pd-detailRowContainer" : "pd-detailColumnContainer"}>

                <div style={screenWidth >= 850 ? { display: 'flex', flexDirection: 'row', justifySelf: 'center' } : { width: '100%' }}>
                  {/* Column 1: Image */}
                  {renderProductImageInput()}
                  {/* Column 2: Form */}
                  {renderProductDataInput()}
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
