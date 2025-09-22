# Sistema de Refresh Token

## Description
The implemented refresh token system provides automatic authentication and secure access token handling in the React Native application..

## Main Components

### 1. API de Authentication (`src/api/authApi.ts`)
- `loginApi()`: Log in and get tokens
- `refreshTokenApi()`: Renew the access token using the refresh token

### 2. Configuration de Axios (`src/api/axiosConfig.ts`)
- **Request Interceptor**: Automatically adds the access token to all requests
- **Response Interceptor**: Handles 401 responses and renews tokens automatically
- **Queue System**: Avoid multiple simultaneous refresh requests

### 3. Authentication Hook (`src/hooks/useAuth.ts`)
- Manages authentication status
- Verify tokens when starting the app
- Provides functions for logout and refresh

### 4. Authentication Service (`src/services/authService.ts`)
- Singleton for centralized token management
- Methods for obtaining, saving, and validating tokens

### 5. User Context (`src/context/UserContext.tsx`)
- Manages the global state of the user
- `setTokens()` function to securely store tokens

## Flow of Operation

### 1. Login
1. User enters credentials
2. API returns `access_token` and `refresh_token`
3. Tokens are stored in AsyncStorage
4. User is redirected according to his role

### 2. Requests API
1. Interceptor adds `Authorization: Bearer {access_token}` to each request
2. If the response is successful, continue normally.
3. If the response is 401 (token expired), activate the refresh process

### 3. Automatic Refresh
1. Interceptor detects 401 error
2. Check if there is a valid refresh token
3. Makes request to `/auth/refresh-token`
4. Save the new tokens
5. Retry the original request with the new access token
6. If the refresh fails, it logs out automatically.

### 4. Logout
1. Delete all tokens from storage
2. Clears user state
3. Redirects to the login screen

## Safety Features

### 1. Queue System
- Avoid multiple simultaneous refresh requests
- Queue requests while the token is being renewed

### 2. Error Handling
- If the refresh token is expired, it logs out automatically.
- Wipe all sensitive data from storage

### 3. Persistence
- Tokens are stored securely in AsyncStorage
- Authentication state persists between sessions

## Use in Components

```tsx
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  
  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return <LoginPrompt />;
  
  return <AuthenticatedContent user={user} onLogout={logout} />;
}
```

## Backend Configuration

The backend must implement:

### 1. Login Endpoint
```
POST /auth/login
Body: { email, password }
Response: { access_token, refresh_token, user }
```

### 2. Refresh Endpoint
```
POST /auth/refresh-token
Body: { refreshToken }
Response: { accessToken, refreshToken? }
```

### 3. Token Validation
- Access tokens with short lifetimes (15-30 minutes)
- Refresh tokens with long lifespan (7-30 days)
- JWT validation on all protected routes

## Advantages of the System

1. **Security**: Short-lived tokens reduce risk of compromise
2. **UX**: Automatic renewal without interrupting the user
3. **Efficiency**: Queue system avoids duplicate requests
4. **Maintenance**: Centralized and reusable code
5. **Scalability**: Easy to extend for new features

## Considerations

1. **Connectivity**: Handle cases without internet appropriately
2. **Performance**: Interceptors add minimal overhead
3. **Storage**: AsyncStorage is token safe in React Native
4. **Debugging**: Logs appropriate for troubleshooting
