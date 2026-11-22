import React, {useState, useCallback, useMemo, useEffect} from "react";
import {
  AppState,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {
  promptNotification,
  notificationReason,
} from "../../presentation/hooks/useNotificationPrompt";
import {
  checkNotificationPermission,
  openAppSettings,
} from "../../infrastructure/permissions/permissions";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {logout} from "../auth/authApi";
import {Logger} from "../../infrastructure/logger/Logger";
import {APP_CONSTANTS} from "../../shared/constants/AppConstants";
import {readCachedUser} from "../../shared/utils/userCache";
import {getMyProfile} from "./settingsApi";
import ProfileSummaryCard from "./ProfileSummaryCard";

// Subjudul baris Notifications per status izin.
const NOTIFICATION_STATUS_TEXT = {
  granted: "On",
  undetermined: "Not enabled yet",
  denied: "Off",
};

// Halaman Settings.
function SettingsScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState(null);

  // Baca status izin notifikasi.
  const loadNotificationStatus = useCallback(async () => {
    setNotificationStatus(await checkNotificationPermission());
  }, []);

  // Baca ulang saat app aktif lagi.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") {
        loadNotificationStatus();
      }
    });
    return () => subscription.remove();
  }, [loadNotificationStatus]);

  // Tampilkan profil lalu perbarui.
  useFocusEffect(
    useCallback(() => {
      async function loadProfile() {
        const cached = await readCachedUser();
        if (cached) {
          setUser(cached);
        }
        try {
          const fresh = await getMyProfile();
          setUser(fresh);
        } catch (error) {
          Logger.error("Failed to refresh profile:", error);
        }
      }
      loadProfile();
      loadNotificationStatus();
    }, [loadNotificationStatus]),
  );

  // Minta izin atau buka Settings HP.
  function handleNotificationsPress() {
    if (notificationStatus === "undetermined") {
      let roleName = "";
      if (user) {
        roleName = user.roleName;
      }
      promptNotification(
        show,
        notificationReason(roleName),
        loadNotificationStatus,
      );
    } else {
      openAppSettings();
    }
  }

  // Keluar akun.
  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      Logger.error("Logout failed:", error);
    }
    navigation.reset({index: 0, routes: [{name: "Login"}]});
  }

  // Tanya dulu sebelum keluar akun.
  function handleLogoutPress() {
    show({
      type: "confirm",
      variant: "warning",
      title: "Log out?",
      message: "You'll need to log in again to use GHRIS.",
      confirmText: "Log out",
      confirmVariant: "destructive",
      onConfirm: handleLogout,
    });
  }

  // Satu baris menu yang membuka layar lain.
  function renderRow(icon, title, subtitle, screenName) {
    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate(screenName)}>
        <View style={styles.rowIcon}>
          <Icon name={icon} size={20} color={theme.primaryBlue} />
        </View>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowSubtitle}>{subtitle}</Text>
        </View>
        <Icon name="chevron-right" size={22} color={theme.textTertiary} />
      </TouchableOpacity>
    );
  }

  if (isLoggingOut) {
    return (
      <Screen style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.primaryBlue} />
        <Text style={styles.loadingText}>Logging out...</Text>
      </Screen>
    );
  }

  // Menu Documents hanya untuk Talent.
  let isTalent = false;
  if (user) {
    isTalent = user.roleName === "Tenaga Kerja";
  }
  // Jaga tinggi baris status izin.
  let notificationSubtitle = " ";
  if (notificationStatus) {
    notificationSubtitle = NOTIFICATION_STATUS_TEXT[notificationStatus];
  }

  return (
    <Screen style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileSummaryCard user={user} />

        <Text style={styles.groupTitle}>Account</Text>
        <View style={styles.group}>
          {renderRow(
            "account-edit-outline",
            "Edit profile",
            "Photo, phone, and address",
            "EditProfile",
          )}
          {renderRow(
            "draw",
            "Signature",
            "Used on your timesheet",
            "Signature",
          )}
          {renderRow(
            "lock-reset",
            "Change password",
            "You'll log in again after",
            "ChangePassword",
          )}
        </View>

        {isTalent ? (
          <>
            <Text style={styles.groupTitle}>Documents</Text>
            <View style={styles.group}>
              {renderRow(
                "file-document-outline",
                "My documents",
                "Your contracts and personal files",
                "MyDocuments",
              )}
            </View>
          </>
        ) : null}

        <Text style={styles.groupTitle}>Notifications</Text>
        <View style={styles.group}>
          <TouchableOpacity
            style={styles.row}
            onPress={handleNotificationsPress}>
            <View style={styles.rowIcon}>
              <Icon name="bell-outline" size={20} color={theme.primaryBlue} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Notifications</Text>
              <Text style={styles.rowSubtitle}>{notificationSubtitle}</Text>
            </View>
            <Icon name="chevron-right" size={22} color={theme.textTertiary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.groupTitle}>About</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon
                name="information-outline"
                size={20}
                color={theme.primaryBlue}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Version</Text>
              <Text style={styles.rowSubtitle}>{APP_CONSTANTS.VERSION}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogoutPress}>
          <Icon name="logout" size={20} color={theme.error} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmModal {...dialogProps} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.background,
    },
    loadingText: {
      ...TYPOGRAPHY.body,
      color: theme.textSecondary,
      marginTop: SPACING.md,
    },
    content: {
      ...surface.content(),
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.xl,
    },
    groupTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      paddingHorizontal: SPACING.xs,
      marginBottom: SPACING.sm,
    },
    group: {
      ...surface.card(theme),
      overflow: "hidden",
      marginBottom: SPACING.lg,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 60,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.smd,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
      gap: SPACING.smd,
    },
    rowIcon: {
      width: 36,
      height: 36,
      borderRadius: RADIUS.md,
      backgroundColor: theme.primaryBlueLight,
      justifyContent: "center",
      alignItems: "center",
    },
    rowText: {
      flex: 1,
    },
    rowTitle: {
      ...TYPOGRAPHY.body,
      fontWeight: "500",
      color: theme.textMain,
    },
    rowSubtitle: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: 2,
    },
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 52,
      backgroundColor: theme.errorLight,
      borderRadius: RADIUS.lg,
      gap: SPACING.sm,
    },
    logoutText: {
      ...TYPOGRAPHY.headline,
      color: theme.error,
    },
  });

export default SettingsScreen;
