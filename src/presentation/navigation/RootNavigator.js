import React, {useState, useCallback} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import {Logger} from '../../infrastructure/logger/Logger';
import {STORAGE_KEYS} from '../../shared/constants/AppConstants';

// Screens
import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingWelcomeScreen from '../screens/onboarding/OnboardingWelcomeScreen';
import OnboardingAttendanceScreen from '../screens/onboarding/OnboardingAttendanceScreen';
import OnboardingReportsScreen from '../screens/onboarding/OnboardingReportsScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import BottomTabNavigator from './BottomTabNavigator';
import LeadBottomTabNavigator from './LeadBottomTabNavigator';
import AttendanceListScreen from '../screens/attendance/AttendanceListScreen';
import AttendanceFormScreen from '../screens/attendance/AttendanceFormScreen';
import AttendanceDetailScreen from '../screens/attendance/AttendanceDetailScreen';
import LeaveListScreen from '../screens/leave/LeaveListScreen';
import LeaveFormScreen from '../screens/leave/LeaveFormScreen';
import LeaveDetailScreen from '../screens/leave/LeaveDetailScreen';
import ReimbursementListScreen from '../screens/reimbursement/ReimbursementListScreen';
import ReimbursementFormScreen from '../screens/reimbursement/ReimbursementFormScreen';
import ReimbursementDetailScreen from '../screens/reimbursement/ReimbursementDetailScreen';
import ChangePasswordScreen from '../screens/settings/ChangePasswordScreen';
import EditProfileScreen from '../screens/settings/EditProfileScreen';
import MyDocumentsScreen from '../screens/settings/MyDocumentsScreen';
import ApprovalScreen from '../screens/approval/ApprovalScreen';

const Stack = createStackNavigator();

// Wrapper component to handle role-based navigation
const MainNavigator = () => {
  const [userRole, setUserRole] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadUserRole();
    }, []),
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

const RootNavigator = ({isOnboarded}) => {
  const initialRouteName = isOnboarded ? 'Login' : 'Splash';

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: ({current: {progress}}) => ({
          cardStyle: {
            opacity: progress,
          },
        }),
      }}>
      {/* Onboarding Flow */}
      {!isOnboarded && (
        <>
          <Stack.Screen
            name="Splash"
            component={SplashScreen}
            options={{animationEnabled: false}}
          />

          <Stack.Screen name="Onboarding" component={OnboardingWelcomeScreen} />
          <Stack.Screen name="Onboarding2" component={OnboardingAttendanceScreen} />
          <Stack.Screen name="Onboarding3" component={OnboardingReportsScreen} />
        </>
      )}

      {/* Auth Flow */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} />

      {/* Main App - Role-based Bottom Tab Navigator */}
      <Stack.Screen name="Home" component={MainNavigator} />

      {/* Approval Screen (Lead) — juga dipakai sebagai deep-link target dari
          push notification "ada pengajuan baru menunggu approval Anda" */}
      <Stack.Screen name="Approval" component={ApprovalScreen} />

      {/* Attendance Screens */}
      <Stack.Screen name="Attendance" component={AttendanceListScreen} />
      <Stack.Screen name="NewAttendance" component={AttendanceFormScreen} />
      <Stack.Screen
        name="AttendanceDetail"
        component={AttendanceDetailScreen}
      />

      {/* Settings Screens */}
      <Stack.Screen name="MyDocuments" component={MyDocumentsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />

      {/* Leave Screens */}
      <Stack.Screen name="Leave" component={LeaveListScreen} />
      <Stack.Screen name="NewLeaveRequest" component={LeaveFormScreen} />
      <Stack.Screen name="LeaveDetail" component={LeaveDetailScreen} />

      {/* Reimbursement Screens */}
      <Stack.Screen name="Reimbursement" component={ReimbursementListScreen} />
      <Stack.Screen
        name="NewReimbursement"
        component={ReimbursementFormScreen}
      />

      <Stack.Screen
        name="ReimbursementDetail"
        component={ReimbursementDetailScreen}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
