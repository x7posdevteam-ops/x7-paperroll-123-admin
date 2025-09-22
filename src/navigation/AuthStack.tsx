import { createStackNavigator } from '@react-navigation/stack';
import * as React from 'react';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import LogonScreen from '../screens/auth/LogonScreen';
import NewPasswordScreen from '../screens/auth/NewPasswordScreen';
import NewUserCreatedScreen from '../screens/auth/NewUserCreatedScreen';
import PasswordUpdatedScreen from '../screens/auth/PasswordUpdatedScreen';

const Stack = createStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
      <Stack.Screen name="PasswordUpdated" component={PasswordUpdatedScreen} />
      <Stack.Screen name="NewUserCreated" component={NewUserCreatedScreen} />
      <Stack.Screen name="Logon" component={LogonScreen} />
    </Stack.Navigator>
  );
}