import React, {useState, useCallback, useEffect} from "react";
import {createStackNavigator} from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useFocusEffect} from "@react-navigation/native";
import {Logger} from "../../infrastructure/logger/Logger";
import {STORAGE_KEYS} from "../../shared/constants/AppConstants";
import {flushPendingNotification} from "../../services/fcm";

// Screens
import SplashScreen from "../../features/onboarding/SplashScreen";
import OnboardingScreen from "../../features/onboarding/OnboardingScreen";
import LoginScreen from "../../features/auth/LoginScreen";
import RegisterScreen from "../../features/auth/RegisterScreen";
import SignupCodeScreen from "../../features/auth/SignupCodeScreen";
import ForgotPasswordScreen from "../../features/auth/ForgotPasswordScreen";
import BottomTabNavigator from "./BottomTabNavigator";
import LeadBottomTabNavigator from "./LeadBottomTabNavigator";
import AttendanceListScreen from "../../features/attendance/AttendanceListScreen";
import AttendanceFormScreen from "../../features/attendance/AttendanceFormScreen";
import AttendanceDetailScreen from "../../features/attendance/AttendanceDetailScreen";
import LeaveListScreen from "../../features/leave/LeaveListScreen";
import LeaveFormScreen from "../../features/leave/LeaveFormScreen";
import LeaveDetailScreen from "../../features/leave/LeaveDetailScreen";
import ReimbursementListScreen from "../../features/reimbursement/ReimbursementListScreen";
import ReimbursementFormScreen from "../../features/reimbursement/ReimbursementFormScreen";
import ReimbursementDetailScreen from "../../features/reimbursement/ReimbursementDetailScreen";
import ChangePasswordScreen from "../../features/settings/ChangePasswordScreen";
import EditProfileScreen from "../../features/settings/EditProfileScreen";
import MyDocumentsScreen from "../../features/settings/MyDocumentsScreen";
import SignatureSetupScreen from "../../features/settings/SignatureSetupScreen";
import ApprovalScreen from "../../features/approval/ApprovalScreen";
import MyAssessmentsScreen from "../../features/feedback/MyAssessmentsScreen";
import AssessmentFormScreen from "../../features/feedback/AssessmentFormScreen";
import NotificationsScreen from "../../features/notifications/NotificationsScreen";

const Stack = createStackNavigator();

// Wrapper component to handle role-based navigation
const MainNavigator = () => {
  const [userRole, setUserRole] = useState(null);
  // Akun tanpa tanda tangan → "Complete your profile" sebelum Home (RANCANGAN §3.2, POC-22).
  // Dibaca dari cache user. Later hanya berlaku sampai app ditutup, jadi layar muncul lagi saat app dibuka.
  const [needsSignature, setNeedsSignature] = useState(false);
  const [profileSkipped, setProfileSkipped] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadUserRole();
    }, []),
  );

  // Notifikasi yang diketuk sebelum login atau sebelum app siap dibuka setelah layar utama tampil.
  useEffect(() => {
    flushPendingNotification();
  }, []);

  const loadUserRole = async () => {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userData) {
        const user = JSON.parse(userData);
        setUserRole(user.roleName);
        setNeedsSignature(!!user.needsSignature);
        Logger.info("👤 User role loaded:", user.roleName);
      }
    } catch (error) {
      Logger.error("Failed to load user role:", error);
    }
  };

  if (needsSignature && !profileSkipped) {
    return (
      <SignatureSetupScreen
        reminder
        onCompleted={() => setNeedsSignature(false)}
        onLater={() => setProfileSkipped(true)}
      />
    );
  }

  // Show Lead navigator for Lead role, otherwise show employee navigator
  if (userRole === "Lead") {
    return <LeadBottomTabNavigator />;
  }

  return <BottomTabNavigator />;
};

// Murni daftar layar, tanpa efek samping global — dipakai RootNavigator dan
// tiap frame DevMultiPreview. Efek global (FCM, dsb.) tempatnya di RootNavigator.
const RootStack = ({isOnboarded, initialAuthRoute = "Login"}) => {
  const initialRouteName = isOnboarded ? initialAuthRoute : "Splash";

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

          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </>
      )}

      {/* Auth Flow */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="SignupCode" component={SignupCodeScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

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
      <Stack.Screen name="Signature" component={SignatureSetupScreen} />

      {/* Feedback Lead: form penilaian dan riwayat penilaian yang pernah dikirim */}
      <Stack.Screen name="AssessmentForm" component={AssessmentFormScreen} />
      <Stack.Screen name="MyAssessments" component={MyAssessmentsScreen} />

      {/* Kotak notifikasi, dibuka dari lonceng di Home */}
      <Stack.Screen name="Notifications" component={NotificationsScreen} />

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

export default RootStack;
