import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Button from "./Button";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
import {
  getStatusBadgeConfig,
  getStatusBadgeStyles,
} from "../../../shared/utils/StatusBadgeHelper";

// Ubah "2025-08-11" jadi "Mon, 11 Aug".
function formatShortDay(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Teks jam kerja, contoh "08:00–17:30 · 9h 30m".
function formatWorkHours(start, end) {
  const startParts = String(start).split(":");
  const endParts = String(end).split(":");
  let minutes =
    Number(endParts[0]) * 60 +
    Number(endParts[1]) -
    (Number(startParts[0]) * 60 + Number(startParts[1]));
  if (minutes < 0) {
    minutes = 0;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  let duration = `${hours}h`;
  if (rest > 0) {
    duration = `${hours}h ${rest}m`;
  }
  return `${start}–${end} · ${duration}`;
}

// Kartu Today.
function TodayCard(props) {
  const {summary, onLogWork, onOpenLog} = props;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!summary) {
    return null;
  }

  // Laporan ditolak dianggap belum ada.
  let todayLog = summary.todayLog;
  if (todayLog && todayLog.approvalStatus === "rejected") {
    todayLog = null;
  }

  // Isi kartu Today.
  function renderToday() {
    if (summary.onLeaveToday) {
      return (
        <View style={styles.row}>
          <Icon name="beach" size={22} color={theme.primaryBlue} />
          <Text style={styles.mainText}>You're on leave today</Text>
        </View>
      );
    }
    if (todayLog) {
      const badge = getStatusBadgeConfig(
        todayLog.approvalStatus,
        styles,
        null,
        true,
      );
      return (
        <TouchableOpacity
          style={styles.logRow}
          activeOpacity={0.7}
          onPress={() => onOpenLog(todayLog.id)}>
          <View style={styles.flex}>
            <Text style={styles.mainText}>
              {formatWorkHours(
                todayLog.attendanceStartTime,
                todayLog.attendanceEndTime,
              )}
            </Text>
          </View>
          <View style={[styles.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
        </TouchableOpacity>
      );
    }
    // Talent Available hanya melihat info.
    if (summary.teamMessage) {
      return (
        <View style={styles.infoBox}>
          <Icon
            name="information-outline"
            size={22}
            color={theme.primaryBlue}
          />
          <Text style={styles.infoText}>{summary.teamMessage}</Text>
        </View>
      );
    }
    return (
      <View style={styles.emptyToday}>
        <Text style={styles.mainText}>You haven't logged today's work</Text>
        <Button
          title="Log work"
          leftIcon="camera"
          onPress={() => onLogWork(null)}
        />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Today</Text>
      {renderToday()}

      {/* Hari terlewat yang masih bisa dilaporkan */}
      {summary.missedDays.length > 0 && (
        <View style={styles.missedBox}>
          {summary.missedDays.map(day => (
            <TouchableOpacity
              key={day}
              style={styles.missedRow}
              onPress={() => onLogWork(day)}
              accessibilityLabel={`Log work for ${formatShortDay(day)}`}>
              <Icon name="calendar-alert" size={18} color={theme.warning} />
              <Text style={styles.missedText}>
                Missed: {formatShortDay(day)}
              </Text>
              <Icon
                name="chevron-right"
                size={20}
                color={theme.textSecondary}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    card: {
      ...surface.card(theme),
      padding: SPACING.md,
      gap: SPACING.sm,
    },
    flex: {
      flex: 1,
    },
    title: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    logRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      minHeight: 44,
    },
    emptyToday: {
      gap: SPACING.md,
    },
    mainText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    infoBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      padding: SPACING.md,
      borderRadius: RADIUS.tile,
      backgroundColor: theme.primaryBlueLight,
    },
    infoText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
      flex: 1,
    },
    ...getStatusBadgeStyles(theme),
    missedBox: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.border,
      paddingTop: SPACING.sm,
    },
    missedRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      minHeight: 44,
      borderRadius: RADIUS.tile,
    },
    missedText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
  });

export default TodayCard;
