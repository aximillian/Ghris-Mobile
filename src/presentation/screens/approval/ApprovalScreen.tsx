import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, SafeAreaView, StatusBar, useWindowDimensions, Animated, PanResponder } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '../../theme/useAppTheme';
import { SPACING } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import AttendanceApprovalScreen from '../approval/AttendanceApprovalScreen';
import ReimbursementApprovalScreen from '../approval/ReimbursementApprovalScreen';
import LeaveApprovalScreen from '../approval/LeaveApprovalScreen';

type TabType = 'attendance' | 'reimbursement' | 'leave';

const ApprovalScreen: React.FC = () => {
  const theme = useAppTheme();
  const layout = useWindowDimensions();
  
  const [activeTab, setActiveTab] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  
  const tabs = [
    { key: 'attendance', label: 'Attendance' },
    { key: 'reimbursement', label: 'Reimbursement' },
    { key: 'leave', label: 'Leave' },
  ];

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
    })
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
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.white} />
      
      {/* Header */}
      <View style={styles(theme).header}>
        <View style={styles(theme).backButton} />
        <Text style={styles(theme).headerTitle}>Approvals</Text>
        <View style={styles(theme).backButton} />
      </View>

      {/* Custom Tab Bar */}
      <View style={styles(theme).tabBar}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles(theme).tabButton,
              activeTab === index && styles(theme).activeTabButton,
            ]}
            onPress={() => setActiveTab(index)}
          >
            <Text
              style={[
                styles(theme).tabLabel,
                activeTab === index && styles(theme).activeTabLabel,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content with Swipe */}
      <View style={styles(theme).content} {...panResponder.panHandlers}>
        {renderContent()}
      </View>
    </SafeAreaView>
  );
};

const styles = (theme: ColorScheme) => StyleSheet.create({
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

