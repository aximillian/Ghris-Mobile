import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {useThemeMode} from '../../theme/ThemeContext';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {STORAGE_KEYS} from '../../../shared/constants/AppConstants';
import {API_CONFIG} from '../../../shared/constants/ApiConstants';
import {diContainer} from '../../../di/container';
import {useSnackbar} from '../../hooks/useSnackbar';
import Snackbar from '../../components/common/Snackbar';
import {Logger} from '../../../infrastructure/logger/Logger';

const SettingsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const {mode, setMode, toggleMode} = useThemeMode();
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const [userData, setUserData] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logoutUseCase = useMemo(() => diContainer.get('LogoutUseCase'), []);
  const getMyProfileUseCase = useMemo(
    () => diContainer.get('GetMyProfileUseCase'),
    [],
  );

  useEffect(() => {
    loadUserData();
  }, []);

  // Reload data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
    }, []),
  );

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (data) {
        setUserData(JSON.parse(data));
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }

    try {
      const fresh = await getMyProfileUseCase.execute();
      setUserData(fresh);
    } catch (error) {
      Logger.error('❌ Failed to refresh profile from server:', error);
    }
  };

  const getImageUrl = path => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${API_CONFIG.baseUrl}${path}`;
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
        routes: [{name: 'Login'}],
      });
    } catch (error) {
      setIsLoggingOut(false);
      console.error('Logout error:', error);
      snackbar.showError('Failed to logout. Please try again.');
    }
  };

  const SettingItem = ({icon, title, subtitle, onPress, rightElement}) => (
    <TouchableOpacity
      style={s.settingItem}
      onPress={onPress}
      disabled={!onPress}>
      <View style={s.settingLeft}>
        <View style={s.iconContainer}>
          <Icon name={icon} size={24} color={theme.primaryBlue} />
        </View>
        <View style={s.settingContent}>
          <Text style={s.settingTitle}>{title}</Text>
          {subtitle && (
            <Text style={s.settingSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      {rightElement || (
        <Icon name="chevron-right" size={24} color={theme.textSecondary} />
      )}
    </TouchableOpacity>
  );

  if (isLoggingOut) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={s.loadingText}>Logging out...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={s.container}>
      {/* Profile Section */}
      <View style={s.profileSection}>
        {userData?.profilePhoto ? (
          <Image
            source={{uri: getImageUrl(userData.profilePhoto)}}
            style={s.avatarImage}
          />
        ) : (
          <Icon name="account-circle" size={80} color={theme.primaryBlue} />
        )}
        <Text style={s.userName}>{userData?.name || 'User'}</Text>
        <Text style={s.userEmail}>{userData?.email || ''}</Text>
        <View style={s.roleBadge}>
          <Icon name="shield-account" size={16} color={theme.iconOnPrimary} />
          <Text style={s.roleText}>
            {userData?.roleName || 'Lead'}
          </Text>
        </View>
        {userData?.jobTitle && (
          <Text style={s.userMeta}>{userData.jobTitle}</Text>
        )}
        {userData?.client?.name && (
          <Text style={s.userMeta}>{userData.client.name}</Text>
        )}
      </View>

      {/* Account Settings */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Account</Text>
        <View style={s.settingGroup}>
          {userData?.roleName === 'Tenaga Kerja' && (
            <SettingItem
              icon="file-document-outline"
              title="My Documents"
              subtitle="View your active documents"
              onPress={() => navigation.navigate('MyDocuments')}
            />
          )}

          <SettingItem
            icon="account-edit"
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => navigation.navigate('EditProfile')}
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
      {/* <View style={s.section}>
         <Text style={s.sectionTitle}>Preferences</Text>
         <View style={s.settingGroup}>
           <SettingItem
             icon="theme-light-dark"
             title="Dark Mode"
             subtitle="Toggle dark theme"
             rightElement={
               <Switch
                 value={mode === 'dark'}
                 onValueChange={toggleMode}
                 trackColor={{false: theme.border, true: theme.primaryBlue}}
                 thumbColor={theme.iconOnPrimary}
               />
             }
           />
         </View>
        </View> */}

      {/* About */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>About</Text>
        <View style={s.settingGroup}>
          <SettingItem
            icon="information"
            title="About App"
            subtitle="Version 1.0.0"
            onPress={() => console.log('About')}
          />
        </View>
      </View>

      {/* Logout */}
      <View style={s.section}>
        <TouchableOpacity
          style={s.logoutButton}
          onPress={handleLogout}>
          <Icon name="logout" size={24} color={theme.error} />
          <Text style={s.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Snackbar {...snackbar} />
    </ScrollView>
  );
};

const styles = theme =>
  StyleSheet.create({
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
    userMeta: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    avatarImage: {
      width: 80,
      height: 80,
      borderRadius: 40,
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
  });

export default SettingsScreen;
