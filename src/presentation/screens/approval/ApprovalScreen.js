import React, {useState, useRef, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  PanResponder,
} from "react-native";
import Screen from "../../components/common/Screen";
import {useRoute} from "@react-navigation/native";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS, SHADOWS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import AttendanceApprovalScreen from "../approval/AttendanceApprovalScreen";
import ReimbursementApprovalScreen from "../approval/ReimbursementApprovalScreen";
import LeaveApprovalScreen from "../approval/LeaveApprovalScreen";
import {surface} from "../../theme/commonStyles";

const ApprovalScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => styles(theme), [theme]);
  const route = useRoute();
  const tabs = [
    {key: "attendance", label: "Attendance"},
    {key: "reimbursement", label: "Reimburse"},
    {key: "leave", label: "Leave"},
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
    <Screen style={s.container}>
      <StatusBar
        barStyle={theme.isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.white}
      />

      {/* Header */}
      <View style={s.header}>
        <View style={s.backButton} />
        <Text style={s.headerTitle}>Approvals</Text>
        <View style={s.backButton} />
      </View>

      {/* Segmented control (B §8: 2–3 pilihan setara) */}
      <View style={s.tabBar}>
        <View style={s.segmented}>
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{selected: activeTab === index}}
              style={[s.tabButton, activeTab === index && s.activeTabButton]}
              onPress={() => setActiveTab(index)}>
              <Text
                numberOfLines={1}
                style={[s.tabLabel, activeTab === index && s.activeTabLabel]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tab Content with Swipe */}
      <View style={s.content} {...panResponder.panHandlers}>
        {renderContent()}
      </View>
    </Screen>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
      borderBottomWidth: 0,
    },
    backButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    tabBar: {
      backgroundColor: theme.white,
      paddingHorizontal: SPACING.md,
      paddingBottom: SPACING.smd,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
    },
    segmented: {
      ...surface.content(),
      flexDirection: "row",
      backgroundColor: theme.backgroundSecondary,
      borderRadius: RADIUS.md,
      padding: 3,
    },
    tabButton: {
      flex: 1,
      minHeight: 38,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: RADIUS.sm + 1,
      paddingHorizontal: SPACING.xs,
    },
    activeTabButton: {
      backgroundColor: theme.white,
      ...SHADOWS.sm,
    },
    tabLabel: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
    },
    activeTabLabel: {
      color: theme.textMain,
    },
    content: {
      flex: 1,
    },
  });

export default ApprovalScreen;
