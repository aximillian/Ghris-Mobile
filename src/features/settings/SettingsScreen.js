import React, {useState, useCallback, useMemo, useEffect} from "react";
import {
  AppState,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import OptionSheet from "../../presentation/components/common/OptionSheet";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import Button from "../../presentation/components/common/Button";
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
import {useThemeMode} from "../../presentation/theme/ThemeContext";
import {SPACING, RADIUS, SCREEN_MARGIN} from "../../presentation/theme/spacing";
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

// Pilihan tampilan terang, gelap, atau ikut HP.
const APPEARANCE_OPTIONS = [
  {key: "system", label: "System"},
  {key: "light", label: "Light"},
  {key: "dark", label: "Dark"},
];

// Halaman Settings.
function SettingsScreen() {
  const theme = useAppTheme();
  const themeMode = useThemeMode();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const {dialogProps, show} = useDialog();
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState(null);
  const [showAppearance, setShowAppearance] = useState(false);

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
  let appearanceLabel = "";
  for (const option of APPEARANCE_OPTIONS) {
    if (option.key === themeMode.preference) {
      appearanceLabel = option.label;
    }
  }

  return (
    <Screen style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Settings" style={styles.header} />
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

        <Text style={styles.groupTitle}>Appearance</Text>
        <View style={styles.group}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => setShowAppearance(true)}
            accessibilityRole="button">
            <View style={styles.rowIcon}>
              <Icon
                name="theme-light-dark"
                size={20}
                color={theme.primaryBlue}
              />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Theme</Text>
              <Text style={styles.rowSubtitle}>{appearanceLabel}</Text>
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

        <Button
          title="Log out"
          variant="dangerTonal"
          leftIcon="logout"
          fullWidth
          loading={isLoggingOut}
          onPress={handleLogoutPress}
        />
      </ScrollView>

      <OptionSheet
        visible={showAppearance}
        searchable={false}
        title="Theme"
        options={APPEARANCE_OPTIONS}
        selected={themeMode.preference}
        onSelect={themeMode.setPreference}
        onClose={() => setShowAppearance(false)}
      />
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
    content: {
      ...surface.content(),
      paddingHorizontal: SCREEN_MARGIN,
      paddingBottom: SPACING.lg,
    },
    header: {
      paddingHorizontal: 0,
    },
    groupTitle: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.textSecondary,
      paddingHorizontal: SPACING.sm,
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
      paddingVertical: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.separator,
      gap: SPACING.md,
    },
    rowIcon: {
      width: 36,
      height: 36,
      borderRadius: RADIUS.control,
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
    },
  });

export default SettingsScreen;
