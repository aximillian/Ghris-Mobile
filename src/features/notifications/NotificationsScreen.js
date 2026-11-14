// Kotak notifikasi: notifikasi terbaru dikelompokkan Today dan Earlier. Ketuk untuk menandai dibaca dan membuka tujuannya.
import React, {useState, useCallback, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  SectionList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Screen from "../../presentation/components/common/Screen";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import Button from "../../presentation/components/common/Button";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {emitNotificationsChanged} from "../../shared/utils/notificationEvents";
import {targetOf} from "../../services/fcm";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "./notificationsApi";

// Ikon tile per jenis notifikasi.
const ICON_OF = {
  attendance: "clipboard-text-outline",
  leave: "calendar-blank-outline",
  reimbursement: "receipt",
  team: "account-group-outline",
  approval: "inbox-arrow-down-outline",
  document: "file-document-outline",
  account: "account-outline",
};

function iconOf(type) {
  if (ICON_OF[type]) {
    return ICON_OF[type];
  }
  return "bell-outline";
}

// Waktu relatif, contoh "Just now", "5m ago", "2h ago", "3d ago", atau "30 Aug" kalau lebih dari seminggu.
function timeAgo(value) {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) {
    return "Just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

// Bagi daftar jadi kelompok Today dan Earlier. Kelompok kosong tidak ditampilkan.
function groupByDay(items) {
  const today = [];
  const earlier = [];
  const todayText = new Date().toDateString();
  for (const item of items) {
    if (new Date(item.createdAt).toDateString() === todayText) {
      today.push(item);
    } else {
      earlier.push(item);
    }
  }
  const sections = [];
  if (today.length > 0) {
    sections.push({title: "Today", data: today});
  }
  if (earlier.length > 0) {
    sections.push({title: "Earlier", data: earlier});
  }
  return sections;
}

const NotificationsScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();

  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat daftar. Isi lama tetap tampil kalau gagal. Hasilnya pesan gagal, atau null.
  const loadList = useCallback(async () => {
    let failMessage = null;
    try {
      const result = await getNotifications();
      setItems(result.items);
      setUnreadCount(result.unreadCount);
    } catch (error) {
      failMessage = error.message;
    }
    setLoadError(failMessage);
    setLoading(false);
    setRefreshing(false);
    return failMessage;
  }, []);

  // Muat ulang setiap kali layar tampil, misalnya setelah kembali dari detail.
  useFocusEffect(
    useCallback(() => {
      loadList();
    }, [loadList]),
  );

  async function handleRefresh() {
    setRefreshing(true);
    const failMessage = await loadList();
    if (failMessage && items.length > 0) {
      snackbar.showError(failMessage);
    }
  }

  // Tandai dibaca di layar dulu supaya terasa cepat, lalu kirim ke Service dan buka tujuannya.
  function openItem(item) {
    if (!item.readAt) {
      const next = [];
      for (const row of items) {
        if (row.id === item.id) {
          next.push({...row, readAt: new Date().toISOString()});
        } else {
          next.push(row);
        }
      }
      setItems(next);
      setUnreadCount(Math.max(unreadCount - 1, 0));
      markNotificationRead(item.id)
        .then(() => emitNotificationsChanged())
        .catch(() => {});
    }
    const target = targetOf(item);
    if (target) {
      navigation.navigate(target.name, target.params);
    }
  }

  async function handleMarkAll() {
    try {
      await markAllNotificationsRead();
      emitNotificationsChanged();
      await loadList();
    } catch (error) {
      snackbar.showError(error.message);
    }
  }

  function renderItem({item}) {
    const unread = !item.readAt;
    return (
      <TouchableOpacity
        style={[s.row, unread && s.rowUnread]}
        activeOpacity={0.7}
        onPress={() => openItem(item)}
        accessibilityLabel={`${unread ? "Unread. " : ""}${item.title}. ${
          item.body
        }`}>
        <View style={s.dotSlot}>{unread ? <View style={s.dot} /> : null}</View>
        <View style={s.iconTile}>
          <Icon name={iconOf(item.type)} size={20} color={theme.primaryBlue} />
        </View>
        <View style={s.flex}>
          <Text style={s.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={s.body} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={s.time}>{timeAgo(item.createdAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  function renderSectionHeader({section}) {
    return <Text style={s.sectionTitle}>{section.title}</Text>;
  }

  function renderEmpty() {
    if (loadError) {
      return (
        <View style={s.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={s.emptyText}>{loadError}</Text>
          <Button
            title="Try again"
            variant="tonal"
            onPress={() => {
              setLoading(true);
              loadList();
            }}
          />
        </View>
      );
    }
    return (
      <View style={s.emptyContainer}>
        <Icon name="bell-outline" size={48} color={theme.textMuted} />
        <Text style={s.emptyText}>No notifications yet</Text>
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          style={s.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Notifications</Text>
        <View style={s.iconButton} />
      </View>

      {loading ? (
        <SkeletonCards count={5} lines={2} />
      ) : (
        <SectionList
          sections={groupByDay(items)}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={s.listContent}
          ListHeaderComponent={
            unreadCount > 0 ? (
              <View style={s.markAllRow}>
                <Button
                  title="Mark all as read"
                  variant="tertiary"
                  size="small"
                  onPress={handleMarkAll}
                />
              </View>
            ) : null
          }
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.primaryBlue]}
              tintColor={theme.primaryBlue}
            />
          }
        />
      )}

      <Snackbar {...snackbar} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    listContent: {
      ...surface.content(),
      padding: SPACING.md,
      flexGrow: 1,
    },
    markAllRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
    },
    sectionTitle: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
      marginBottom: SPACING.sm,
    },
    row: {
      ...surface.card(theme),
      flexDirection: "row",
      alignItems: "flex-start",
      gap: SPACING.smd,
      padding: SPACING.smd,
      marginBottom: SPACING.sm,
    },
    rowUnread: {
      backgroundColor: theme.primaryBlueLight,
    },
    dotSlot: {
      width: 8,
      paddingTop: 16,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.primaryBlue,
    },
    iconTile: {
      width: 40,
      height: 40,
      borderRadius: RADIUS.md,
      backgroundColor: theme.backgroundSecondary,
      alignItems: "center",
      justifyContent: "center",
    },
    flex: {
      flex: 1,
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    body: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
      marginTop: 2,
    },
    time: {
      ...TYPOGRAPHY.footnote,
      color: theme.textMuted,
      marginTop: SPACING.xs,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: SPACING.xl,
      gap: SPACING.md,
    },
    emptyText: {
      ...TYPOGRAPHY.headline,
      color: theme.textSecondary,
      textAlign: "center",
    },
  });

export default NotificationsScreen;
