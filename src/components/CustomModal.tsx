import React from 'react';
import PoppinsText from './PoppinsText';
import '../styles/customModal.css'

interface CustomModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  primaryText?: string;
  secondaryText?: string;
  onPrimary: () => void;
  onSecondary?: () => void;
  onRequestClose?: () => void;
}

export const CustomModal: React.FC<CustomModalProps> = ({
  visible,
  title = 'Error',
  message = '',
  primaryText = 'Ok',
  secondaryText = 'Cancel',
  onPrimary,
  onSecondary,
  onRequestClose,
}) => {
  if (!visible) return null;
  return (
    <div 
      className="modalOverlay" 
      onClick={onRequestClose || onPrimary}>
        <div className="modalContent" onClick={e => e.stopPropagation()} role="alert">
          <PoppinsText weight="bold" style={{ fontSize: 18, fontWeight: 500, marginBottom: 10, textAlign: 'center' }}>{title}</PoppinsText>
          <PoppinsText weight="regular" style={{ fontSize: 16, marginBottom: 20, textAlign: 'center', color: '#666' }}>{message}</PoppinsText>
          <div className="modalButtonContainer">
          {onSecondary && (
            <button
              className="modalSecondaryButton"
              onClick={onSecondary}
            >
              <PoppinsText weight="medium" className="modalSecondaryButtonText">{secondaryText} </PoppinsText>
            </button>
          )}
          <button
              className="modalPrimaryButton" style={{ alignSelf: !onSecondary ? 'center' : undefined }}
            onClick={onPrimary}
          >
            <PoppinsText weight="medium" className="modalPrimaryButtonText">{primaryText}</PoppinsText>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomModal;