import AccessibilityWrapper from "./AccessibilityWrapper";
import AppLogo from "./AppLogo";
import PoppinsText from "./PoppinsText";
import ResponsiveContainer from "./ResponsiveContainer";

export function showLoading(message: string) {
  return (
    <AccessibilityWrapper>
      <ResponsiveContainer>
        <div style={{
          flex: 1,
          padding: 16,
          backgroundColor: "#f1ece4",
          alignItems: "center",
          width: "100%",
          display: "flex",
          flexDirection: "column",
        }}>
          <AppLogo />
          <div style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div className="spinner" style={{
              width: 40,
              height: 40,
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #d51f2c',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto',
            }} />
            <PoppinsText weight="medium" style={{ marginTop: 16, color: '#666666' }}>
              {message}
            </PoppinsText>
          </div>
        </div>
      </ResponsiveContainer>
    </AccessibilityWrapper>
  );
}

// Add spinner animation to global CSS if not present:
// @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
