import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppTheme } from '../../theme/useAppTheme';
import { useThemeMode } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { STORAGE_KEYS } from '../../../shared/constants/AppConstants';
import { diContainer } from '../../../di/container';
import { RootStackParamList } from '../../navigation/types';
import { useSnackbar } from '../../hooks/useSnackbar';
import Snackbar from '../../components/common/Snackbar';
import { LogoutUseCase } from '../../../core/usecases/auth/LogoutUseCase';

type SettingsNavigationProp = StackNavigationProp<RootStackParamList>;

const SettingsScreen: React.FC = () => {
  const theme = useAppTheme();
  const { mode, setMode, toggleMode } = useThemeMode();
  const navigation = useNavigation<SettingsNavigationProp>();
  const snackbar = useSnackbar();
  const [userData, setUserData] = useState<any>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState<{ title: string; content: string }>({ title: '', content: '' });

  const logoutUseCase = diContainer.get<LogoutUseCase>('LogoutUseCase');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (data) {
        setUserData(JSON.parse(data));
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logoutUseCase.execute();
      
      snackbar.showSuccess('Logged out successfully');
      
      // Tunggu sebentar untuk memastikan cleanup selesai
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Reset navigation ke Login
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      setIsLoggingOut(false);
      console.error('Logout error:', error);
      snackbar.showError('Failed to logout. Please try again.');
    }
  };

  const showPrivacyPolicy = () => {
    setModalContent({
      title: 'Privacy Policy',
      content: `Your privacy is important to us. This Privacy Policy explains how we collect, use, and protect your information when you use our application.

1. Information We Collect
- Personal information (name, email, etc.) provided during registration or use.
- Usage data (app activity, device information, log data).
- Location data (if you grant permission).

2. How We Use Your Information
- To provide and improve app features.
- To communicate important updates or information.
- For analytics and troubleshooting.

3. Data Sharing
- We do not sell or rent your personal data.
- Data may be shared with trusted third parties only for app functionality (e.g., analytics, authentication), and always with appropriate safeguards.

4. User Rights
- You may request access, correction, or deletion of your personal data by contacting us.

5. Data Security
- We implement security measures to protect your data from unauthorized access.

6. Changes to This Policy
- We may update this policy. Changes will be notified in-app or via email.

7. Contact Us
If you have questions about this Privacy Policy, contact us at: bryanmaximillian1@gmail.com`
    });
    setModalVisible(true);
  };

  const showTermsOfService = () => {
    setModalContent({
      title: 'Terms of Service',
      content: `Welcome to our application. By using this app, you agree to comply with and be bound by the following terms and conditions.

1. Acceptance of Terms
By accessing and using this application, you accept and agree to be bound by the terms and provision of this agreement.

2. Use License
Permission is granted to temporarily use this application for personal, non-commercial transitory viewing only.

3. User Responsibilities
- You are responsible for maintaining the confidentiality of your account credentials.
- You agree not to use the app for any unlawful purpose.
- You agree not to attempt to gain unauthorized access to any systems or data.

4. Prohibited Activities
You may not:
- Modify, copy, or distribute the app without authorization.
- Attempt to reverse engineer or decompile the application.
- Use the app in any way that could damage or impair the service.

5. Intellectual Property
All content, features, and functionality are owned by us and are protected by international copyright, trademark, and other intellectual property laws.

6. Limitation of Liability
We shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the application.

7. Service Modifications
We reserve the right to modify or discontinue the service at any time without notice.

8. Termination
We may terminate or suspend your account and access to the service immediately, without prior notice, for any breach of these Terms.

9. Governing Law
These terms shall be governed by and construed in accordance with applicable laws.

10. Contact Us
If you have questions about these Terms of Service, contact us at: bryanmaximillian1@gmail.com`
    });
    setModalVisible(true);
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement 
  }: { 
    icon: string; 
    title: string; 
    subtitle?: string; 
    onPress?: () => void; 
    rightElement?: React.ReactNode 
  }) => (
    <TouchableOpacity 
      style={styles(theme).settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles(theme).settingLeft}>
        <View style={styles(theme).iconContainer}>
          <Icon name={icon} size={24} color={theme.primaryBlue} />
        </View>
        <View style={styles(theme).settingContent}>
          <Text style={styles(theme).settingTitle}>{title}</Text>
          {subtitle && <Text style={styles(theme).settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || <Icon name="chevron-right" size={24} color={theme.textSecondary} />}
    </TouchableOpacity>
  );

  if (isLoggingOut) {
    return (
      <View style={styles(theme).loadingContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={styles(theme).loadingText}>Logging out...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles(theme).container}>
      {/* Profile Section */}
      <View style={styles(theme).profileSection}>
        <Icon name="account-circle" size={80} color={theme.primaryBlue} />
        <Text style={styles(theme).userName}>{userData?.name || 'User'}</Text>
        <Text style={styles(theme).userEmail}>{userData?.email || ''}</Text>
        <View style={styles(theme).roleBadge}>
          <Icon name="shield-account" size={16} color={theme.white} />
          <Text style={styles(theme).roleText}>{userData?.roleName || 'Lead'}</Text>
        </View>
      </View>

      {/* Account Settings */}
      <View style={styles(theme).section}>
        <Text style={styles(theme).sectionTitle}>Account</Text>
        <View style={styles(theme).settingGroup}>
          <SettingItem
            icon="account-edit"
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => console.log('Edit profile')}
          />
          <SettingItem
            icon="lock-reset"
            title="Change Password"
            subtitle="Update your security credentials"
            onPress={() => navigation.navigate('ChangePassword')}
          />
        </View>
      </View>

      {/* Preferences */}
      <View style={styles(theme).section}>
        <Text style={styles(theme).sectionTitle}>Preferences</Text>
        <View style={styles(theme).settingGroup}>
          <SettingItem
            icon="theme-light-dark"
            title="Dark Mode"
            subtitle="Toggle dark theme"
            rightElement={
              <Switch
                value={mode === 'dark'}
                onValueChange={toggleMode}
                trackColor={{ false: theme.border, true: theme.primaryBlue }}
                thumbColor={theme.white}
              />
            }
          />
        </View>
      </View>

      {/* About */}
      <View style={styles(theme).section}>
        <Text style={styles(theme).sectionTitle}>About</Text>
        <View style={styles(theme).settingGroup}>
          <SettingItem
            icon="help-circle"
            title="Help & Support"
            subtitle="Get help and support"
            onPress={() => console.log('Help')}
          />
          <SettingItem
            icon="information"
            title="About App"
            subtitle="Version 1.0.0"
            onPress={() => console.log('About')}
          />
          <SettingItem
            icon="file-document"
            title="Privacy Policy"
            onPress={showPrivacyPolicy}
          />
          <SettingItem
            icon="shield-check"
            title="Terms of Service"
            onPress={showTermsOfService}
          />
        </View>
      </View>

      {/* Logout */}
      <View style={styles(theme).section}>
        <TouchableOpacity 
          style={styles(theme).logoutButton}
          onPress={handleLogout}
        >
          <Icon name="logout" size={24} color={theme.error} />
          <Text style={styles(theme).logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Modal for Privacy Policy and Terms of Service */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles(theme).modalContainer}>
          <View style={styles(theme).modalContent}>
            <View style={styles(theme).modalHeader}>
              <Text style={styles(theme).modalTitle}>{modalContent.title}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color={theme.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles(theme).modalBody} showsVerticalScrollIndicator={true}>
              <Text style={styles(theme).modalText}>{modalContent.content}</Text>
            </ScrollView>
            <View style={styles(theme).modalFooter}>
              <TouchableOpacity 
                style={styles(theme).modalButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles(theme).modalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      <Snackbar {...snackbar} />
    </ScrollView>
  );
};

const styles = (theme: ColorScheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.md,
  },
  profileSection: {
    backgroundColor: theme.white,
    alignItems: 'center',
    padding: SPACING.xl,
    marginBottom: SPACING.md,
  },
  userName: {
    ...TYPOGRAPHY.h2,
    color: theme.text,
    fontWeight: '700',
    marginTop: SPACING.md,
  },
  userEmail: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    marginTop: SPACING.xs,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: theme.primaryBlue,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    marginTop: SPACING.md,
  },
  roleText: {
    ...TYPOGRAPHY.caption,
    color: theme.white,
    fontWeight: '600',
  },
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.body,
    color: theme.textSecondary,
    fontWeight: '600',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  settingGroup: {
    backgroundColor: theme.white,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.lightBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    ...TYPOGRAPHY.body,
    color: theme.text,
    fontWeight: '500',
  },
  settingSubtitle: {
    ...TYPOGRAPHY.caption,
    color: theme.textSecondary,
    marginTop: SPACING.xs,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.white,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  logoutText: {
    ...TYPOGRAPHY.body,
    color: theme.error,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: theme.white,
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  modalTitle: {
    ...TYPOGRAPHY.h3,
    color: theme.textPrimary,
    fontWeight: '600',
    flex: 1,
  },
  modalBody: {
    padding: SPACING.lg,
    flexGrow: 1,
  },
  modalText: {
    ...TYPOGRAPHY.body,
    color: theme.text,
    lineHeight: 24,
    paddingBottom: SPACING.xl,
  },
  modalFooter: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  modalButton: {
    backgroundColor: theme.primaryBlue,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    ...TYPOGRAPHY.body,
    color: theme.white,
    fontWeight: '600',
  },
});

export default SettingsScreen;

