import '../../../index.css';
import "../../../styles/transactionDetailStyles.css";
import '../../../styles/transactionEditStyles.css';
import '../../../styles/customModal.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { getInvoiceByIdPortal, updateInvoiceHeaderPortal, updateInvoiceItemPortal } from '../../../api/invoicesApi';
import { renderPageHeader } from '../../../components/topPageInfo';
import PoppinsText from '../../../components/PoppinsText';
import ResponsiveContainer from '../../../components/ResponsiveContainer';
import { showLoading } from '../../../components/showLoading';
import type { InvoiceItemStatusType } from '../../../constants/invoiceItemStatus.enum';
import { InvoiceItemStatus } from '../../../constants/invoiceItemStatus.enum';
import type { InvoiceStatusType } from '../../../constants/invoiceStatus.enum';
import { InvoiceStatus } from '../../../constants/invoiceStatus.enum';
import { useAriaHiddenFix } from '../../../hooks/useAriaHiddenFix';
import type { InvoiceItem } from '../../../types/invoice';
import type { Invoice } from '../../../types/invoice';
import type { User } from '../../../context/UserContext.types';
import TopBar from '../../../components/TopBar';
import TabBar from "../../../components/TabBar";
import CustomModal from "../../../components/CustomModal";
import { useTabOptions } from '../../../components/tabBarOptions';
import ErrorDisplay from '../../../components/ErrorDisplay';
import { MdCheck, MdClose, MdImage } from 'react-icons/md';

const getImageUrl = (imageUrl: string | undefined) => {
  if (!imageUrl) return undefined;
  const fullUrl = imageUrl.startsWith('http') ? imageUrl : `http://localhost:3000${imageUrl}`;
  return fullUrl;
};

export default function InvoiceEdit({ user }: { user: User | null }) {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const [editableInvoice, setEditableInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<import("../../../hooks/useApiError").ApiError | undefined>(undefined);
  const [hasChanges, setHasChanges] = useState(false);
  const [headerChanges, setHeaderChanges] = useState<Partial<Invoice>>({});
  const [itemChanges, setItemChanges] = useState<Map<number, Partial<InvoiceItem>>>(new Map());
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [showSavingSuccessDialog, setShowSavingSuccessDialog] = useState(false);
  const [showUnauthorizedDialog, setShowUnauthorizedDialog] = useState(false);
  const [showGenericDialog, setShowGenericDialog] = useState(false);
  const [messageError, setMessageError] = useState<string | undefined>(undefined);
  const [preventNavigation, setPreventNavigation] = useState(false);
  const isDiscardingRef = useRef(false);
  const loadingRef = useRef(false);
  const navigate = useNavigate();

  useAriaHiddenFix();
  
  // Responsive layout variable
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const isNarrow = screenWidth < 700;

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadInvoice = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(undefined);
    try {
      const token = localStorage.getItem("access_token");
      if (!token) throw new Error('No authentication token found');
      const invoiceData = await getInvoiceByIdPortal(parseInt(invoiceId || '0'), token);
      if (invoiceData.items && Array.isArray(invoiceData.items)) {
        invoiceData.items.sort((a: InvoiceItem, b: InvoiceItem) => {
          const aItemNo = typeof a.itemNo === 'string' ? parseInt(a.itemNo) : a.itemNo || 0;
          const bItemNo = typeof b.itemNo === 'string' ? parseInt(b.itemNo) : b.itemNo || 0;
          return aItemNo - bItemNo;
        });
      }
      setEditableInvoice(JSON.parse(JSON.stringify(invoiceData)));
      // setError(null);    } 
    } catch (err: unknown) {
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
  }, [invoiceId]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  const handleSave = useCallback(async () => {
    if (!hasChanges) {
      window.alert('No changes to save');
      return;
    }
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      if (!token) {
        setShowUnauthorizedDialog(true);
        // window.alert('Authentication token not found. Please log in again.');
        return;
      }
      const hasHeaderChanges = Object.keys(headerChanges).length > 0;
      const hasItemChanges = itemChanges.size > 0;
      if (hasHeaderChanges) {
        await updateInvoiceHeaderPortal(parseInt(invoiceId || '0'), headerChanges, token);
      }
      if (hasItemChanges) {
        for (const [itemId, changes] of itemChanges.entries()) {
          await updateInvoiceItemPortal(parseInt(invoiceId || '0'), itemId, changes, token);
        }
      }
      isDiscardingRef.current = true;
      setPreventNavigation(false);
      setHasChanges(false);
      setHeaderChanges({});
      setItemChanges(new Map());
      setShowSavingSuccessDialog(true);

    } catch (err) {
      setShowGenericDialog(true);
      console.log('Failed to save changes:', err);
      setMessageError(`Failed to save changes: ${err instanceof Error ? err.message : String(err)}`);
      // window.alert(`Failed to save changes: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }, [hasChanges, headerChanges, itemChanges, invoiceId]);

  const handleCancel = () => {
    console.log('handleCancel called:', { hasChanges, preventNavigation });
    if (hasChanges) {
      setShowDiscardDialog(true);
    } else {
      setPreventNavigation(false);
      window.history.back();
    }
  };

  const handleCloseSuccess = () => {
    console.log('handleCloseSuccess called:', { hasChanges, preventNavigation });
    if (hasChanges) {
      setShowDiscardDialog(true);
    } else {
      setPreventNavigation(false);
      window.history.back();
    }
  };
  
  const handleCloseUnauthorized = () => {

    setPreventNavigation(false);
    navigate(`/`);
  };

  const handleCloseGeneric = () => {

    setPreventNavigation(false);
    navigate(`/`);
  };

  const handleDiscardChanges = () => {

    console.log('handleDiscardChanges called - setting isDiscardingRef to true');
    // Mark that we are discarding changes to allow navigation
    isDiscardingRef.current = true;

    // Reset the changes state and disable navigation prevention
    setPreventNavigation(false);
    setHasChanges(false);
    setHeaderChanges({});
    setItemChanges(new Map());
    setShowDiscardDialog(false);
    setShowSavingSuccessDialog(true);

    // Use setTimeout to ensure state updates are processed before navigation
    setTimeout(() => {
      console.log('Navigating back after discard');
      window.history.back();
      // Reset the ref after navigation
      setTimeout(() => {
        isDiscardingRef.current = false;
        console.log('Reset isDiscardingRef after discard navigation');
      }, 100);
    }, 50);
  };

  const handleStay = () => {
    setShowDiscardDialog(false);
  };

  const updateItemQuantity = (itemId: number, newQuantity: string) => {
    const quantity = Number(newQuantity) || 0;
    setEditableInvoice((prev: Invoice | null) => {
      if (!prev) return prev;
      const updatedItems = prev.items?.map((item: InvoiceItem) =>
        item.id === itemId ? { ...item, quantity } : item
      );
      return { ...prev, items: updatedItems };
    });
    setItemChanges(prev => {
      const newChanges = new Map(prev);
      const currentChanges = newChanges.get(itemId) || {};
      newChanges.set(itemId, { ...currentChanges, quantity });
      return newChanges;
    });
    setHasChanges(true);
  };

  const updateItemStatus = (itemId: number, newStatus: string) => {
    setEditableInvoice((prev: Invoice | null) => {
      if (!prev) return prev;
      const updatedItems = prev.items?.map((item: InvoiceItem) =>
        item.id === itemId ? { ...item, invoiceItemStatus: newStatus as InvoiceItemStatusType } : item
      );
      return { ...prev, items: updatedItems };
    });
    setItemChanges(prev => {
      const newChanges = new Map(prev);
      const currentChanges = newChanges.get(itemId) || {};
      newChanges.set(itemId, { ...currentChanges, invoiceItemStatus: newStatus });
      return newChanges;
    });
    setHasChanges(true);
  };

  const updateInvoiceStatus = (newStatus: string) => {
    setEditableInvoice((prev: Invoice | null) => prev ? { ...prev, invoiceStatus: newStatus as InvoiceStatusType } : prev);
    setHasChanges(true);
    setHeaderChanges((prev: Partial<Invoice>) => ({ ...prev, invoiceStatus: newStatus }));
  };

  function renderActionButtons() {
    return (
      <div className="actionButtonsContainer" style={{right: !isNarrow ? '100px' : '10px'}}>
        <button 
          className={isNarrow ? "compactCancelButton" : "cancelButton"}
          onClick={handleCancel}
          aria-label="Cancel changes and go back"
        >
          {/* MdClose icon for cancel */}
          <MdClose size={22} color="red" style={{ verticalAlign: 'middle' }} />
          {!isNarrow && <PoppinsText weight="bold" className="cancelButtonText">Cancel</PoppinsText>}
        </button>
        <button 
          className={`${isNarrow ? "compactSaveButton" : "saveButton"}${!hasChanges ? " saveButtonDisabled" : ""}`}
          onClick={handleSave}
          disabled={!hasChanges}
          aria-label={hasChanges ? "Save changes" : "No changes to save"}
        >
          {/* MdCheck icon for save */}
          <MdCheck size={22} color="white" style={{ verticalAlign: 'middle' }} />
          {!isNarrow && <PoppinsText weight="bold" className="saveButtonText">Save</PoppinsText>}
        </button>
      </div>
    );
  }

  function renderTransactionHeader () {
    return (
      <>
        {(editableInvoice ? (
          <PoppinsText weight="semiBold" size={'xl'} className="td-subtitle">
            Invoice #{editableInvoice.id} - {editableInvoice.merchant?.merchantId || 'N/A'}
          </PoppinsText>
        ) : null)}

        {(editableInvoice ? (
          <div className="statusContainer">
            <PoppinsText weight="medium" className="statusLabel">
              Invoice Status:
            </PoppinsText>
            <select
              value={editableInvoice.invoiceStatus}
              className="picker"
              onChange={e => updateInvoiceStatus(e.target.value)}
              aria-label="Select invoice status"
            >
              {Object.values(InvoiceStatus).map(status => (
                <option key={String(status)} value={String(status)}>{String(status)}</option>
              ))}
            </select>
          </div>
        ) : null)}
    </>
  )}

  function renderTransactionTotals () {

    return (
      <>
      {(editableInvoice ? (
        <div className="totalContainer">
          <PoppinsText weight="medium" className="totalText">
            Total: <PoppinsText weight="bold" className="totalAmount">
              ${editableInvoice.items?.reduce((sum: number, item: InvoiceItem) => sum + (Number(item.price) * Number(item.quantity)), 0).toFixed(2) || '0.00'}
            </PoppinsText>
          </PoppinsText>
        </div>
      ) : null)}

      </>
    );
  }

  function renderTransactionCardItems(editableInvoice: Invoice | null, screenWidth: number) {
    return (
      <div>  
        {(editableInvoice ? (
          <div className={"te-compactDataRows"}>
            <div className={"td-cardsContainer"}>
                {(editableInvoice.items || []).length > 0 ? (
                  (editableInvoice.items || []).map((item: InvoiceItem) => (
                    <div key={item.id} className="td-compactItem">
                      <div className="td-compactRow" style={{ justifyContent: screenWidth < 500 ? 'center' : 'space-between'}}>
                        <div className="td-compactField">
                          <PoppinsText weight="medium" className="td-compactLabel">Item No:</PoppinsText>
                          <PoppinsText className="td-compactValue">{item.itemNo}</PoppinsText>
                        </div>
                        <div className="td-compactField">
                          <PoppinsText weight="medium" className="td-compactLabel">Product:</PoppinsText>
                          <PoppinsText className="td-compactValue">{item.product?.name || 'N/A'}</PoppinsText>
                        </div>
                        <div className="td-compactField">
                          <PoppinsText weight="medium" className="td-compactLabel">Quantity:</PoppinsText>
                          <input
                            className="compactQuantityInputInline"
                            value={item.quantity.toString()}
                            onChange={e => updateItemQuantity(item.id, e.target.value)}
                            type="number"
                            placeholder="Quantity"
                            title="Edit quantity"
                            aria-label="Edit quantity"
                          />
                        </div>
                        <div className="td-compactField">
                          <PoppinsText weight="medium" className="td-compactLabel">Price:</PoppinsText>
                          <PoppinsText className="td-compactValue">${item.price}</PoppinsText>
                        </div>
                        <div className="td-compactField">
                          <PoppinsText weight="medium" className="td-compactLabel">Sub-total:</PoppinsText>
                          <PoppinsText className="td-compactValue">
                            ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                          </PoppinsText>
                        </div>
                        <div className="td-compactField">
                          <PoppinsText weight="medium" className="td-compactLabel">Status:</PoppinsText>
                          <select
                            value={item.invoiceItemStatus}
                            onChange={(e) => updateItemStatus(item.id, e.target.value as keyof typeof InvoiceItemStatus)}
                            className="compactPickerContainer"
                            aria-label="Select item status"
                          >
                            {Object.values(InvoiceItemStatus).map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <PoppinsText weight="regular" className="emptyText">No items found.</PoppinsText>
                )}
            </div>
          </div>
        ) : null)}
      </div>
    )
  }

  function renderTransactionTable(editableInvoice: Invoice | null) {
    return (
      // table for large screens
      // Header row for table
      <div style={{ width: 'fit-content', alignSelf: 'anchor-center' }}>
        {(editableInvoice ? (
      
        <div>
          {/* Horizontal Table div */}
          <div className={"te-dataRows"}>
            {/* table for large screens */}
            <div>
              <div className="td-headerRow">
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min100"}>Image</PoppinsText>
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min60"}>Item No</PoppinsText>
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min120"}>Product</PoppinsText>
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min60"}>Quantity</PoppinsText>
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min80"}>Price</PoppinsText>
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min80"}>Sub-total</PoppinsText>
                <PoppinsText weight="bold" className={"td-headerCell td-headerCellCentered td-dataCell-min100"}>Status</PoppinsText>
              </div>
              <div className={"te-table"}>
                {(editableInvoice.items || []).length > 0 ? (
                  (editableInvoice.items || []).map((item: InvoiceItem) => (
                    <div key={item.id} className={"td-dataRow"} style={{ justifyContent: 'space-between' }}>
                      <div className="td-detailSmallImageContainer td-dataCell-min100">
                        {item.product.imageUrl ? (
                          <img src={getImageUrl(item.product.imageUrl)} className="te-image" alt="Product" />
                        ) : (
                          <div className="td-imagePlaceholder">
                            <MdImage size={48} color="#999" />
                            <PoppinsText weight="regular" className={"td-imagePlaceholderText"}>
                              No Image
                            </PoppinsText>
                          </div>
                        )}                  
                      </div>  
                      <PoppinsText className={"td-dataCell td-dataCell-min60"} style={{ textAlign: 'center' }}>{item.itemNo ?? "N/A"}</PoppinsText>
                      <PoppinsText className={"td-dataCell td-dataCell-min120"} style={{ flex: 1, textAlign: 'center' }}>{item.product?.name ?? "N/A"}</PoppinsText>
                      
                      {/* Editable Quantity*/}
                      <div className="td-dataCell tableCellCenter" style={{ flex: 0.8 }}>
                        <input
                          className="tableQuantityInput"
                          value={item.quantity.toString()}
                          onChange={e => updateItemQuantity(item.id, e.target.value)}
                          type="number"
                          placeholder="Quantity"
                          title="Edit quantity"
                          aria-label="Edit quantity"
                        />
                      </div>
                      
                      <PoppinsText weight="semiBold" className={"td-dataCell td-dataCell-min80"} style={{ flex: 1, textAlign: 'center' }}>${item.price ?? "0.00"}</PoppinsText>
                      <PoppinsText weight="bold" className={"td-dataCell td-dataCell-min80"} style={{ flex: 1, textAlign: 'center' }}>
                        ${((Number(item.price) || 0) * (Number(item.quantity) || 0)).toFixed(2)}
                      </PoppinsText>
                      
                      {/* Status editable */}
                      <div className="td-dataCell tableCellCenterStatus">
                        <select
                          value={item.invoiceItemStatus}
                          onChange={(e) => updateItemStatus(item.id, e.target.value as keyof typeof InvoiceItemStatus)}
                          className="tablePickerContainer"
                          aria-label="Select item status"
                        >
                          {Object.values(InvoiceItemStatus).map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                ) : (
                  <PoppinsText weight="regular" className="emptyText">No items found.</PoppinsText>
                )}
                </div>
              </div>
          </div>
        </div>
        ) : null)}
      </div>
    )
  }

  // modals section
  function renderDiscardModal () {
    return (
      <CustomModal
        visible={showDiscardDialog}
        title="Discard Changes"
        message="You have unsaved changes. Are you sure you want to go back?"
        primaryText="Discard"
        onPrimary={handleDiscardChanges}
        secondaryText="Stay"
        onSecondary={handleStay}
        onRequestClose={handleStay}
      />
    );
  }

  function renderSavingSuccessModal () {
    return (
      <CustomModal
        visible={showSavingSuccessDialog}
        title="Changes Saved"
        message="Your changes have been saved successfully."
        primaryText="Ok"
        onPrimary={handleCloseSuccess}
      />
    );
  }

  function renderUnauthorizedModal () {
    return (
      <CustomModal
        visible={showUnauthorizedDialog}
        title="Unauthorized"
        message="You do not have permission to perform this action."
        primaryText="Ok"
        onPrimary={handleCloseUnauthorized}
      />
    );
  }
  
  function renderGenericModal (message?: string) {
    return (
      <CustomModal
        visible={showGenericDialog}
        title="Error"
        message={message || "An unexpected error occurred."}
        primaryText="Ok"
        onPrimary={handleCloseGeneric}
      />
    );
  }

  const tabs = useTabOptions({ role: user?.role ? user.role : '' });

  return (
    <div className="bodyContainer">
      <TopBar title="Invoice Edit" showBackArrow={true} backTarget={`/invoiceDetail/${invoiceId}`} />
      <ResponsiveContainer>
        {loading ? (
          showLoading("Loading selected invoice...")
        ) : error ? (
          <ErrorDisplay 
            error={error}
            onRetry={error && typeof error.shouldRetry === 'boolean' && error.shouldRetry ? loadInvoice : undefined}
            onDismiss={() => setError(undefined)}
          />
        ) : (
          <div className="td-mainContainer">
            {renderPageHeader(user?.name || null)}
            {renderTransactionHeader()}

            <PoppinsText weight="semiBold" size={'xl'} className="td-subtitle">Invoice items</PoppinsText>

            {isNarrow ? (
              // Compact list div
              renderTransactionCardItems(editableInvoice, screenWidth)

            ) : (
              // Table view for large screens - Use Map instead of FlatList inside ScrollView
              renderTransactionTable(editableInvoice)
            )}

            {/* calculated Total  */}
            {renderTransactionTotals()}
            {renderActionButtons()}

            {/* Custom confirmation modal */}

            {renderDiscardModal ()}

            {/* Custom Saving success modal */}

            {renderSavingSuccessModal ()}

            {/* Custom Unauthorized modal */}

            {renderUnauthorizedModal ()}

            {/* Custom Generic modal */}

            {renderGenericModal (messageError)}

          </div>
        )}
      </ResponsiveContainer>
      <TabBar tabs={tabs} />
    </div>
  );
}
