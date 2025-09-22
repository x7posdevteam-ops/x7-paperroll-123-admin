import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as React from 'react';
import { FontFamily } from '../constants/fonts';
import CartScreen from '../screens/merchant/CartScreen';
import OrdersScreen from '../screens/merchant/OrdersScreen';
import PaymentsScreen from '../screens/merchant/PaymentsScreen';
import ReportsScreen from '../screens/merchant/ReportsScreen';

const Tab = createBottomTabNavigator();

export default function MerchantStack({ user }: { user: any }) {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarLabelStyle: {
          fontFamily: FontFamily.medium,
          fontSize: 12,
        },
        headerTitleStyle: {
          fontFamily: FontFamily.bold,
        },
      }}
    >
      {user.role === 'merchant_admin' && (
        <Tab.Screen name="Reports" component={ReportsScreen} />
      )}
      {user.scope === 'merchant_web' && (
        <Tab.Screen name="Cart" component={CartScreen} />
      )}          
      {user.scope === 'merchant_web' && (
        <Tab.Screen name="Orders" component={OrdersScreen} />
      )}    
      {user.scope === 'merchant_web' && (
        <Tab.Screen name="Payments" component={PaymentsScreen} />
      )}    
    </Tab.Navigator>
  );
}