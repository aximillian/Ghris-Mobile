import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  useColorScheme,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import { diContainer } from '../../../di/container';
import { ChangePasswordUseCase } from '../../../core/usecases/auth/ChangePasswordUseCase';
import Input from '../../components/common/Input';
import Snackbar from '../../components/common/Snackbar';
import { useSnackbar } from '../../hooks/useSnackbar';

type ChangePasswordNavigationProp = StackNavigationProp<RootStackParamList>;

const ChangePasswordScreen: React.FC = () => {
  const theme = useAppTheme();
  const colorScheme = useColorScheme();
  const navigation = useNavigation<ChangePasswordNavigationProp>();
  const snackbar = useSnackbar();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const changePasswordUseCase = diContainer.get<ChangePasswordUseCase>('ChangePasswordUseCase');

  const validateInputs = (): boolean => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      snackbar.showError('Please fill in all fields');
      return false;
    }

    if (newPassword.length < 6) {
      snackbar.showError('New password must be at least 6 characters');
      return false;
    }

    if (newPassword !== confirmPassword) {
      snackbar.showError('New password and confirm password do not match');
      return false;
    }

    if (oldPassword === newPassword) {
      snackbar.showError('New password must be different from old password');
      return false;
    }

    return true;
  };

  const handleChangePassword = async () => {
    if (!validateInputs()) {
      return;
    }

    try {
      setIsLoading(true);
      await changePasswordUseCase.execute(oldPassword, newPassword);
      
      snackbar.showSuccess('Password changed successfully');
      
      // Clear fields
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error: any) {
      snackbar.showError(error.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar 
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={theme.background} 
      />

      {/* Header */}
      <View style={styles(theme).header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles(theme).backButton}
        >
          <Icon name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles(theme).headerTitle}>Change Password</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles(theme).content}>
        <View style={styles(theme).infoCard}>
          <Icon name="shield-lock" size={48} color={theme.primaryBlue} />
          <Text style={styles(theme).infoTitle}>Update Your Password</Text>
          <Text style={styles(theme).infoText}>
            Choose a strong password to keep your account secure
          </Text>
        </View>

        <View style={styles(theme).form}>
          {/* Old Password */}
          <View style={styles(theme).inputContainer}>
            <Text style={styles(theme).label}>
              Old Password <Text style={styles(theme).required}>*</Text>
            </Text>
            <Input
              value={oldPassword}
              onChangeText={setOldPassword}
              placeholder="Enter your current password"
              secureTextEntry={!showOldPassword}
              rightIcon={showOldPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowOldPassword(!showOldPassword)}
            />
          </View>

          {/* New Password */}
          <View style={styles(theme).inputContainer}>
            <Text style={styles(theme).label}>
              New Password <Text style={styles(theme).required}>*</Text>
            </Text>
            <Input
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Enter your new password"
              secureTextEntry={!showNewPassword}
              rightIcon={showNewPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowNewPassword(!showNewPassword)}
            />
            <Text style={styles(theme).helperText}>Minimum 6 characters</Text>
          </View>

          {/* Confirm Password */}
          <View style={styles(theme).inputContainer}>
            <Text style={styles(theme).label}>
              Confirm New Password <Text style={styles(theme).required}>*</Text>
            </Text>
            <Input
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your new password"
              secureTextEntry={!showConfirmPassword}
              rightIcon={showConfirmPassword ? 'eye-off' : 'eye'}
              onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[
              styles(theme).submitButton,
              isLoading && styles(theme).submitButtonDisabled
            ]}
            onPress={handleChangePassword}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.white} />
            ) : (
              <>
                <Icon name="check-circle" size={20} color={theme.white} />
                <Text style={styles(theme).submitButtonText}>Change Password</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Security Tips */}
        <View style={styles(theme).tipsCard}>
          <View style={styles(theme).tipsHeader}>
            <Icon name="lightbulb-on" size={16} color={theme.warning} />
            <Text style={styles(theme).tipsTitle}>Security Tips</Text>
          </View>
          <View style={styles(theme).tipItem}>
            <Icon name="check" size={16} color={theme.success} />
            <Text style={styles(theme).tipText}>Use at least 6 characters</Text>
          </View>
          <View style={styles(theme).tipItem}>
            <Icon name="check" size={16} color={theme.success} />
            <Text style={styles(theme).tipText}>Mix letters, numbers, and symbols</Text>
          </View>
          <View style={styles(theme).tipItem}>
            <Icon name="check" size={16} color={theme.success} />
            <Text style={styles(theme).tipText}>Don't use common words or patterns</Text>
          </View>
        </View>
      </ScrollView>
      
      <Snackbar {...snackbar} />
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      backgroundColor: theme.background,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      ...TYPOGRAPHY.h3,
      fontWeight: '600',
      color: theme.text,
    },
    content: {
      flex: 1,
      paddingHorizontal: SPACING.lg,
    },
    infoCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: SPACING.xl,
      alignItems: 'center',
      marginTop: SPACING.lg,
      marginBottom: SPACING.lg,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    infoTitle: {
      ...TYPOGRAPHY.h3,
      fontWeight: '600',
      color: theme.text,
      marginTop: SPACING.md,
      marginBottom: SPACING.xs,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    form: {
      marginBottom: SPACING.xl,
    },
    inputContainer: {
      marginBottom: SPACING.lg,
    },
    label: {
      ...TYPOGRAPHY.body,
      fontWeight: '600',
      color: theme.text,
      marginBottom: SPACING.xs,
    },
    required: {
      color: '#FF0000',
      fontWeight: 'bold',
    },
    helperText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
    },
    submitButton: {
      backgroundColor: theme.primaryBlue,
      borderRadius: 8,
      padding: SPACING.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.sm,
      marginTop: SPACING.lg,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...TYPOGRAPHY.body,
      fontWeight: '600',
      color: theme.white,
    },
    tipsCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: SPACING.lg,
      marginBottom: SPACING.xl,
      borderLeftWidth: 4,
      borderLeftColor: theme.warning,
    },
    tipsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.xs,
      marginBottom: SPACING.md,
    },
    tipsTitle: {
      ...TYPOGRAPHY.body,
      fontWeight: '600',
      color: theme.text,
    },
    tipItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.sm,
      marginBottom: SPACING.xs,
    },
    tipText: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      flex: 1,
    },
  });

export default ChangePasswordScreen;

