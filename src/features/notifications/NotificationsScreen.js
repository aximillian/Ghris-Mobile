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
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {emitNotificationsChanged} from "../../shared/utils/notificationEvents";
import {targetOf} from "../../services/fcm";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "./notificationsApi";
import NotificationRow from "./NotificationRow";

// Kelompokkan jadi Today dan Earlier.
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

// Kirim tanda dibaca tanpa ditunggu.
async function sendMarkRead(notificationId) {
  try {
    await markNotificationRead(notificationId);
    emitNotificationsChanged();
  } catch (err) {
    // Tanda dibaca di layar tetap dipakai.
  }
}

// Halaman Notifications.
function NotificationsScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const snackbar = useSnackbar();

  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Muat daftar notifikasi.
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
    setIsLoading(false);
    setIsRefreshing(false);
    return failMessage;
  }, []);

  // Muat ulang setiap layar tampil.
  useFocusEffect(
    useCallback(() => {
      loadList();
    }, [loadList]),
  );

  // Tarik untuk refresh.
  async function handleRefresh() {
    setIsRefreshing(true);
    const failMessage = await loadList();
    if (failMessage && items.length > 0) {
      snackbar.showError(failMessage);
    }
  }

  // Tombol Try again setelah gagal memuat.
  function handleRetry() {
    setIsLoading(true);
    loadList();
  }

  // Tandai dibaca lalu buka tujuannya.
  function openItem(item) {
    if (!item.readAt) {
      const nextItems = [];
      for (const row of items) {
        if (row.id === item.id) {
          nextItems.push({...row, readAt: new Date().toISOString()});
        } else {
          nextItems.push(row);
        }
      }
      setItems(nextItems);
      setUnreadCount(Math.max(unreadCount - 1, 0));
      sendMarkRead(item.id);
    }
    const target = targetOf(item);
    if (target) {
      navigation.navigate(target.name, target.params);
    }
  }

  // Tandai semua dibaca lalu muat ulang daftar.
  async function handleMarkAll() {
    try {
      await markAllNotificationsRead();
      emitNotificationsChanged();
      await loadList();
    } catch (error) {
      snackbar.showError(error.message);
    }
  }

  // Satu baris notifikasi.
  function renderItem({item}) {
    return <NotificationRow item={item} onPress={() => openItem(item)} />;
  }

  // Judul kelompok Today atau Earlier.
  function renderSectionHeader({section}) {
    return <Text style={styles.sectionTitle}>{section.title}</Text>;
  }

  // Pesan gagal dengan Try again, atau pesan daftar kosong.
  function renderEmpty() {
    if (loadError) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="cloud-alert" size={48} color={theme.textMuted} />
          <Text style={styles.emptyText}>{loadError}</Text>
          <Button title="Try again" variant="tonal" onPress={handleRetry} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Icon name="bell-outline" size={48} color={theme.textMuted} />
        <Text style={styles.emptyText}>No notifications yet</Text>
      </View>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
  }
  // Tombol Mark all as read.
  let listHeader = null;
  if (unreadCount > 0) {
    listHeader = (
      <View style={styles.markAllRow}>
        <Button
          title="Mark all as read"
          variant="tertiary"
          size="small"
          onPress={handleMarkAll}
        />
      </View>
    );
  }

  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.iconButton} />
      </View>

      {isLoading ? (
        <SkeletonCards count={5} lines={2} />
      ) : (
        <SectionList
          sections={groupByDay(items)}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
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
}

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
