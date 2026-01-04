import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  useColorScheme,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { User } from '../../../core/entities/User';
import { diContainer } from '../../../di/container';
import { AuthRepository } from '../../../data/repositories/AuthRepository';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { RootStackParamList } from '../../navigation/types';
import { GetPendingApprovalsUseCase } from '../../../core/usecases/attendance/GetPendingApprovalsUseCase';
import { GetPendingLeaveApprovalsUseCase } from '../../../core/usecases/leave/GetPendingLeaveApprovalsUseCase';
import { GetPendingReimbursementApprovalsUseCase } from '../../../core/usecases/reimbursement/GetPendingReimbursementApprovalsUseCase';

type HomeNavigationProp = StackNavigationProp<RootStackParamList>;

const LeadHomeScreen: React.FC = () => {
  const theme = useAppTheme();
  const colorScheme = useColorScheme();
  const navigation = useNavigation<HomeNavigationProp>();
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingStats, setPendingStats] = useState({
    attendance: 0,
    leave: 0,
    reimbursement: 0,
  });

  // Get Repositories from DI container
  const authRepository = diContainer.get<AuthRepository>('AuthRepository');
  const getPendingAttendanceUseCase = diContainer.get<GetPendingApprovalsUseCase>('GetPendingApprovalsUseCase');
  const getPendingLeaveUseCase = diContainer.get<GetPendingLeaveApprovalsUseCase>('GetPendingLeaveApprovalsUseCase');
  const getPendingReimbursementUseCase = diContainer.get<GetPendingReimbursementApprovalsUseCase>('GetPendingReimbursementApprovalsUseCase');

  useEffect(() => {
    loadUserData();
  }, []);

  // Refresh pending stats when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadPendingStats();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const currentUser = await authRepository.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPendingStats = async () => {
    try {
      const [attendanceResult, leaveData, reimbursementData] = await Promise.all([
        getPendingAttendanceUseCase.execute().catch(() => ({ data: [] })),
        getPendingLeaveUseCase.execute().catch(() => []),
        getPendingReimbursementUseCase.execute().catch(() => []),
      ]);

      setPendingStats({
        attendance: attendanceResult.data?.length || 0,
        leave: leaveData.length,
        reimbursement: reimbursementData.length,
      });
    } catch (error) {
      console.error('Failed to load pending stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPendingStats();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              await authRepository.logout();
              await new Promise(resolve => setTimeout(resolve, 100));
              navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            } catch (error) {
              setIsLoading(false);
              Alert.alert('Error', 'Logout failed. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles(theme).container}>
        <View style={styles(theme).loadingContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
          <Text style={styles(theme).loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalPending = pendingStats.attendance + pendingStats.leave + pendingStats.reimbursement;

  return (
    <SafeAreaView style={styles(theme).container}>
      <StatusBar 
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={theme.primaryBlue} 
      />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <View style={styles(theme).headerContent}>
          <View style={styles(theme).userInfo}>
            <View style={styles(theme).avatarContainer}>
              <Icon name="account-tie" size={56} color={theme.white} />
            </View>
            <View style={styles(theme).userTextContainer}>
              <Text style={styles(theme).greeting}>Lead Dashboard</Text>
              <Text style={styles(theme).username} numberOfLines={1}>
                {user?.name || 'User'}
              </Text>
              <Text style={styles(theme).email} numberOfLines={1}>
                {user?.email || '-'}
              </Text>
              <View style={styles(theme).roleBadge}>
                <Icon name="shield-account" size={12} color={theme.white} style={{ marginRight: 4 }} />
                <Text style={styles(theme).roleText}>
                  {user?.roleName || 'Lead'}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity 
            onPress={handleLogout} 
            style={styles(theme).settingsButton}
          >
            <Icon name="logout" size={22} color={theme.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView 
        style={styles(theme).content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.primaryBlue]}
            tintColor={theme.primaryBlue}
          />
        }
      >
        {/* Stats Overview */}
        <View style={styles(theme).statsContainer}>
          <Text style={styles(theme).sectionTitle}>Pending Approvals</Text>
          
          <View style={styles(theme).statsGrid}>
            <View style={[styles(theme).statCard, styles(theme).statCardOrange]}>
              <Icon name="calendar-clock" size={32} color={theme.primaryBlue} />
              <Text style={styles(theme).statNumber}>{pendingStats.attendance}</Text>
              <Text style={styles(theme).statLabel}>Attendance</Text>
            </View>

            <View style={[styles(theme).statCard, styles(theme).statCardYellow]}>
              <Icon name="file-document-outline" size={32} color={theme.warning} />
              <Text style={styles(theme).statNumber}>{pendingStats.leave}</Text>
              <Text style={styles(theme).statLabel}>Leave</Text>
            </View>

            <View style={[styles(theme).statCard, styles(theme).statCardGreen]}>
              <Icon name="receipt" size={32} color={theme.success} />
              <Text style={styles(theme).statNumber}>{pendingStats.reimbursement}</Text>
              <Text style={styles(theme).statLabel}>Reimburse</Text>
            </View>
          </View>

          {totalPending > 0 && (
            <View style={styles(theme).alertBanner}>
              <Icon name="alert-circle" size={20} color={theme.warning} />
              <Text style={styles(theme).alertText}>
                You have {totalPending} pending approval{totalPending > 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Lead Quick Actions */}
        <View style={styles(theme).quickAccessContainer}>
          <Text style={styles(theme).sectionTitle}>Lead Actions</Text>
          
          {/* Approval Management */}
          <TouchableOpacity 
            style={styles(theme).leadActionCard}
            onPress={() => navigation.navigate('Approval')}
          >
            <View style={[styles(theme).actionIcon, styles(theme).actionIconBlue]}>
              <Icon name="check-decagram" size={32} color={theme.primaryBlue} />
            </View>
            <View style={styles(theme).actionContent}>
              <Text style={styles(theme).actionTitle}>Approval Center</Text>
              <Text style={styles(theme).actionDescription}>
                Review and approve attendance, leave, and reimbursements
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={theme.textSecondary} />
          </TouchableOpacity>

          {/* Team Feedback */}
          <TouchableOpacity 
            style={styles(theme).leadActionCard}
            onPress={() => navigation.navigate('Feedback')}
          >
            <View style={[styles(theme).actionIcon, styles(theme).actionIconPurple]}>
              <Icon name="comment-text-multiple" size={32} color="#9C27B0" />
            </View>
            <View style={styles(theme).actionContent}>
              <Text style={styles(theme).actionTitle}>Team Feedback</Text>
              <Text style={styles(theme).actionDescription}>
                Provide feedback and assessments for team members
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) => 
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    header: {
      backgroundColor: theme.primaryBlue,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.lg,
      paddingHorizontal: SPACING.lg,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
    },
    headerContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: SPACING.sm,
    },
    avatarContainer: {
      marginRight: SPACING.sm,
    },
    userTextContainer: {
      flex: 1,
    },
    greeting: {
      fontSize: 12,
      color: 'rgba(255, 255, 255, 0.8)',
      fontWeight: '600',
      marginBottom: 2,
    },
    username: {
      ...TYPOGRAPHY.h3,
      color: theme.white,
      fontWeight: '700',
      marginBottom: 2,
    },
    email: {
      fontSize: 12,
      color: 'rgba(255, 255, 255, 0.85)',
      fontWeight: '400',
      marginBottom: 4,
    },
    roleBadge: {
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
      paddingHorizontal: SPACING.sm,
      paddingVertical: 3,
      borderRadius: 12,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
    },
    roleText: {
      fontSize: 11,
      color: theme.white,
      fontWeight: '600',
    },
    settingsButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      flex: 1,
    },
    statsContainer: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.xl,
      paddingBottom: SPACING.md,
    },
    sectionTitle: {
      ...TYPOGRAPHY.h2,
      fontWeight: '700',
      color: theme.text,
      marginBottom: SPACING.md,
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: SPACING.sm,
    },
    statCard: {
      flex: 1,
      borderRadius: 16,
      padding: SPACING.md,
      alignItems: 'center',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    statNumber: {
      ...TYPOGRAPHY.h1,
      fontWeight: '700',
      color: theme.text,
      marginTop: SPACING.xs,
    },
    statLabel: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      marginTop: SPACING.xs,
      textAlign: 'center',
    },
    statCardOrange: {
      backgroundColor: theme.text === '#FFFFFF' ? '#3D2817' : '#FFE8D6',
    },
    statCardYellow: {
      backgroundColor: theme.text === '#FFFFFF' ? '#3D3617' : '#FFF9C4',
    },
    statCardGreen: {
      backgroundColor: theme.text === '#FFFFFF' ? '#1A2E1A' : '#E8F5E9',
    },
    alertBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.text === '#FFFFFF' ? '#3D3617' : '#FFF9C4',
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderRadius: 8,
      marginTop: SPACING.md,
      gap: SPACING.sm,
    },
    alertText: {
      ...TYPOGRAPHY.caption,
      color: theme.text === '#FFFFFF' ? '#FFA726' : '#F57F17',
      fontWeight: '600',
      flex: 1,
    },
    quickAccessContainer: {
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.xl,
    },
    leadActionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    actionIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SPACING.md,
    },
    actionIconBlue: {
      backgroundColor: theme.text === '#FFFFFF' ? '#1E3A5F' : '#E3F2FD',
    },
    actionIconPurple: {
      backgroundColor: theme.text === '#FFFFFF' ? '#3D2A4D' : '#F3E5F5',
    },
    actionContent: {
      flex: 1,
    },
    actionTitle: {
      ...TYPOGRAPHY.body,
      fontWeight: '600',
      color: theme.text,
      marginBottom: SPACING.xs,
    },
    actionDescription: {
      ...TYPOGRAPHY.caption,
      color: theme.textSecondary,
      lineHeight: 18,
    },
  });

export default LeadHomeScreen;

