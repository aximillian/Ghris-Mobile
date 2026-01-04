import React, { useEffect, useState, useCallback } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from './types';
import { Logger } from '../../infrastructure/logger/Logger';
import { STORAGE_KEYS } from '../../shared/constants/AppConstants';

// Screens
import SplashScreen from '../screens/onboarding/SplashScreen';
import Onboarding from '../screens/onboarding/Onboarding';
import Onboarding2 from '../screens/onboarding/Onboarding2';
import Onboarding3 from '../screens/onboarding/Onboarding3';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import BottomTabNavigator from './BottomTabNavigator';
import LeadBottomTabNavigator from './LeadBottomTabNavigator';
import AttendanceListScreen from '../screens/attendance/AttendanceListScreen';
import NewAttendanceScreen from '../screens/attendance/NewAttendanceScreen';
import LeaveScreen from '../screens/leave/LeaveScreen';
import NewLeaveRequestScreen from '../screens/leave/NewLeaveRequestScreen';
import ReimbursementScreen from '../screens/reimbursement/ReimbursementScreen';
import NewReimbursementScreen from '../screens/reimbursement/NewReimbursementScreen';
import ReimbursementDetailScreen from '../screens/reimbursement/ReimbursementDetailScreen';
import ChangePasswordScreen from '../screens/settings/ChangePasswordScreen';

const Stack = createStackNavigator<RootStackParamList>();

interface RootNavigatorProps {
  isOnboarded: boolean;
}

// Wrapper component to handle role-based navigation
const MainNavigator = () => {
  const [userRole, setUserRole] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadUserRole();
    }, [])
  );

  const loadUserRole = async () => {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userData) {
        const user = JSON.parse(userData);
        setUserRole(user.roleName);
        Logger.info('👤 User role loaded:', user.roleName);
      }
    } catch (error) {
      Logger.error('Failed to load user role:', error);
    }
  };

  // Show Lead navigator for Lead role, otherwise show employee navigator
  if (userRole === 'Lead') {
    return <LeadBottomTabNavigator />;
  }
  
  return <BottomTabNavigator />;
};

const RootNavigator: React.FC<RootNavigatorProps> = ({ isOnboarded }) => {
  const initialRouteName = isOnboarded ? 'Login' : 'Splash';

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: ({ current: { progress } }) => ({
          cardStyle: {
            opacity: progress,
          },
        }),
      }}
    >
      {/* Onboarding Flow */}
      {!isOnboarded && (
        <>
          <Stack.Screen 
            name="Splash" 
            component={SplashScreen}
            options={{ animationEnabled: false }}
          />
          <Stack.Screen name="Onboarding" component={Onboarding} />
          <Stack.Screen name="Onboarding2" component={Onboarding2} />
          <Stack.Screen name="Onboarding3" component={Onboarding3} />
        </>
      )}

      {/* Auth Flow */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} />

      {/* Main App - Role-based Bottom Tab Navigator */}
      <Stack.Screen name="Home" component={MainNavigator} />
      
      {/* Attendance Screens */}
      <Stack.Screen name="Attendance" component={AttendanceListScreen} />
      <Stack.Screen name="NewAttendance" component={NewAttendanceScreen} />
      
      {/* Settings Screens */}
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      
      {/* Leave Screens */}
      <Stack.Screen name="Leave" component={LeaveScreen} />
      <Stack.Screen name="NewLeaveRequest" component={NewLeaveRequestScreen} />
      
      {/* Reimbursement Screens */}
      <Stack.Screen name="Reimbursement" component={ReimbursementScreen} />
      <Stack.Screen name="NewReimbursement" component={NewReimbursementScreen} />
      <Stack.Screen name="ReimbursementDetail" component={ReimbursementDetailScreen} />
    </Stack.Navigator>
  );
};

export default RootNavigator;