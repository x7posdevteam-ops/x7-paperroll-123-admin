import { NavigationContainer } from '@react-navigation/native';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ErrorBoundary } from '../components/ErrorBoundary';
import PoppinsText from '../components/PoppinsText';
import { useAuth } from '../hooks/useAuth';
import AuthStack from './AuthStack';
import MerchantStack from './MerchantStack';
import PortalStack from './PortalStack';

const linking = {
  prefixes: ['myapp://', 'https://myapp.com'],
  config: {
    screens: {
      Login: 'login',
      ForgotPassword: 'forgot-password',
      NewPassword: 'new-password',
    },
  },
};

export default function AppNavigator() {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f1ece4' }}>
        <ActivityIndicator size="large" color="#d51f2c" />
        <PoppinsText weight="medium" style={{ marginTop: 16, color: '#333' }}>
          Loading...
        </PoppinsText>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <NavigationContainer linking={linking}>
        {!isAuthenticated || !user ? (
          <AuthStack />
        ) : user.role === 'portal_admin' || user.role === 'portal_user' ? (
          <PortalStack user={user} />
        ) : user.role === 'merchant_admin' || user.role === 'merchant_user' ? (
          <MerchantStack user={user} />
        ) : (
          <AuthStack />
        )}
      </NavigationContainer>
    </ErrorBoundary>
  );
}