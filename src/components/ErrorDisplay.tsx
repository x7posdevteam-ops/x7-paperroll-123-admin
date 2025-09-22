import type { ApiError } from '../hooks/useApiError';
import PoppinsText from './PoppinsText';

interface ErrorDisplayProps {
  error: ApiError;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ErrorDisplay({ error, onRetry, onDismiss }: ErrorDisplayProps) {

  const getErrorIcon = () => {
    switch (error.type) {
      case 'session':
        return '👤';
      case 'network':
        return '📶';
      case 'server':
        return '🖥️';
      default:
        return '⚠️';
    }
  };

  const getErrorColor = () => {
    switch (error.type) {
      case 'session':
        return '#ff6b35'; // Orange for session issues
      case 'network':
        return '#3498db'; // Blue for network issues
      case 'server':
        return '#e74c3c'; // Red for server issues
      default:
        return '#f39c12'; // Yellow for unknown issues
    }
  };

  return (
    <div style={{
      backgroundColor: '#f1ece4',
      borderLeft: `4px solid ${getErrorColor()}`,
      height: 'fit-content',
      borderRadius: 8,
      padding: 16,
      margin: 16,
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    }}>
      <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 24, marginRight: 12 }}>{getErrorIcon()}</span>
        <PoppinsText weight="semiBold" style={{ color: getErrorColor(), fontSize: 16 }}>
          {error.type === 'session' ? 'Session Problem' :
           error.type === 'network' ? 'Connection Problem' :
           error.type === 'server' ? 'Server Error' :
           'Unexpected Error'}
        </PoppinsText>
      </div>
      <PoppinsText weight="regular" style={{ color: '#666', marginBottom: 16 }}>
        {error.message}
      </PoppinsText>
      <div style={{ display: 'flex', flexDirection: 'row', gap: 12 }}>
        {error.shouldRetry && onRetry && (
          <button
            style={{
              backgroundColor: getErrorColor(),
              padding: '8px 16px',
              margin: '8px 16px',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              border: 'none',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
            onClick={onRetry}
          >
            <span style={{ fontSize: 16 }}>🔄</span>
            <PoppinsText weight="medium" style={{ color: 'white' }}>
              Retry
            </PoppinsText>
          </button>
        )}
        {onDismiss && (
          <button
            style={{
              backgroundColor: '#f8f9fa',
              border: '2px solid #d51f2c',
              padding: '8px 16px',
              margin: '8px 16px',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: '#666',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
            onClick={onDismiss}
          >
            <span style={{ fontSize: 16 }}>✖️</span>
            <PoppinsText weight="medium" style={{ color: '#d51f2c' }}>
              Close
            </PoppinsText>
          </button>
        )}
      </div>
    </div>
  );
}
