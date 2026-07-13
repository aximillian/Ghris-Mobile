import React, {useState, useRef, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Animated,
  PanResponder,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import AttendanceApprovalScreen from '../approval/AttendanceApprovalScreen';
import ReimbursementApprovalScreen from '../approval/ReimbursementApprovalScreen';
import LeaveApprovalScreen from '../approval/LeaveApprovalScreen';

const ApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const layout = useWindowDimensions();
  const route = useRoute();
  const tabs = [
    {key: 'attendance', label: 'Attendance'},
    {key: 'reimbursement', label: 'Reimbursement'},
    {key: 'leave', label: 'Leave'},
  ];
  // Dibuka lewat push notification (mis. "Presensi Baru") bisa membawa
  // initialTabKey supaya langsung terbuka di tab yang relevan.
  const initialTabIndex = Math.max(
    0,
    tabs.findIndex(tab => tab.key === route?.params?.initialTabKey),
  );
  const [activeTab, setActiveTab] = useState(initialTabIndex);
  const scrollX = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dx > 50 && activeTab > 0) {
          setActiveTab(activeTab - 1);
        } else if (gestureState.dx < -50 && activeTab < tabs.length - 1) {
          setActiveTab(activeTab + 1);
        }
      },
    }),
  ).current;

  const renderContent = () => {
    switch (activeTab) {
      case 0:
        return <AttendanceApprovalScreen />;
      case 1:
        return <ReimbursementApprovalScreen />;
      case 2:
        return <LeaveApprovalScreen />;
      default:
        return <AttendanceApprovalScreen />;
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.white}
      />

      {/* Header */}
      <View style={s.header}>
        <View style={s.backButton} />
        <Text style={s.headerTitle}>Approvals</Text>
        <View style={s.backButton} />
      </View>

      {/* Custom Tab Bar */}
      <View style={s.tabBar}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              s.tabButton,
              activeTab === index && s.activeTabButton,
            ]}
            onPress={() => setActiveTab(index)}>
            <Text
              style={[
                s.tabLabel,
                activeTab === index && s.activeTabLabel,
              ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content with Swipe */}
      <View style={s.content} {...panResponder.panHandlers}>
        {renderContent()}
      </View>
    </SafeAreaView>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.white,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.md,
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      ...TYPOGRAPHY.h2,
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
    },
    tabBar: {
      flexDirection: 'row',
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    tabButton: {
      flex: 1,
      paddingVertical: SPACING.md,
      alignItems: 'center',
      borderBottomWidth: 3,
      borderBottomColor: 'transparent',
    },
    activeTabButton: {
      borderBottomColor: theme.primaryBlue,
    },
    tabLabel: {
      ...TYPOGRAPHY.body,
      fontSize: 13,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    activeTabLabel: {
      color: theme.primaryBlue,
    },
    content: {
      flex: 1,
    },
  });

export default ApprovalScreen;
