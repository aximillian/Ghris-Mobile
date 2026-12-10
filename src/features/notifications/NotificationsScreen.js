import React, {useState, useCallback, useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import {useNavigation, useFocusEffect} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import PagedList from "../../presentation/components/common/PagedList";
import Button from "../../presentation/components/common/Button";
import Snackbar from "../../presentation/components/common/Snackbar";
import {useSnackbar} from "../../presentation/hooks/useSnackbar";
import {usePagedList} from "../../presentation/hooks/usePagedList";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {emitNotificationsChanged} from "../../shared/utils/notificationEvents";
import {targetOf} from "../../services/fcm";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "./notificationsApi";
import NotificationRow from "./NotificationRow";

const PAGE_SIZE = 10;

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
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMarking, setIsMarking] = useState(false);

  // Ambil satu halaman sekaligus jumlah yang belum dibaca.
  async function readNotifications(page) {
    const result = await getNotifications(page, PAGE_SIZE);
    setUnreadCount(result.unreadCount);
    return result;
  }
  const list = usePagedList("mine", readNotifications);
  const reload = list.reload;

  // Muat ulang setiap layar tampil.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  // Tandai dibaca lalu buka tujuannya.
  function openItem(item) {
    if (!item.readAt) {
      const readAt = new Date().toISOString();
      list.updateItems(items => {
        const nextItems = [];
        for (const row of items) {
          if (row.id === item.id) {
            nextItems.push({...row, readAt: readAt});
          } else {
            nextItems.push(row);
          }
        }
        return nextItems;
      });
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
    if (isMarking) {
      return;
    }
    setIsMarking(true);
    try {
      const count = await markAllNotificationsRead();
      setUnreadCount(count);
      const readAt = new Date().toISOString();
      list.updateItems(items =>
        items.map(item => ({...item, readAt: item.readAt || readAt})),
      );
      emitNotificationsChanged();
      reload();
    } catch (error) {
      snackbar.showError(error.message);
    }
    setIsMarking(false);
  }

  // Satu baris notifikasi.
  function renderItem({item}) {
    return <NotificationRow item={item} onPress={() => openItem(item)} />;
  }

  // Judul kelompok Today atau Earlier.
  function renderSectionHeader({section}) {
    return <Text style={styles.sectionTitle}>{section.title}</Text>;
  }

  // Tombol Mark all as read.
  let header = null;
  if (unreadCount > 0) {
    header = (
      <View style={styles.markAllRow}>
        <Button
          title="Mark all as read"
          variant="tertiary"
          size="small"
          loading={isMarking}
          onPress={handleMarkAll}
        />
      </View>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Notifications" onBack={() => navigation.goBack()} />

      <PagedList
        list={list}
        sections={groupByDay(list.items)}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        header={header}
        skeletonCount={5}
        skeletonLines={2}
        emptyIcon="bell-outline"
        emptyTitle="No notifications yet"
      />

      <Snackbar {...snackbar} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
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
  });

export default NotificationsScreen;
