// Kartu "Today": laporan kerja hari ini, hari terlewat yang masih bisa dilaporkan, atau pesan bila belum bisa melapor.
import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import Button from "./Button";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {surface} from "../../theme/commonStyles";
import {
  getAttendanceStatusBadgeConfig,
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

// Dipakai tab Attendance dan Home Talent. summary dari attendanceApi.getAttendanceSummary().
// onLogWork(workDateKey) membuka form; workDateKey null berarti hari ini. onOpenLog(id) membuka detail.
const TodayCard = ({summary, onLogWork, onOpenLog}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);

  if (!summary) {
    return null;
  }

  // Laporan hari ini yang ditolak dianggap belum ada, jadi Talent bisa melapor lagi.
  let todayLog = summary.todayLog;
  if (todayLog && todayLog.approvalStatus === "rejected") {
    todayLog = null;
  }

  function renderToday() {
    if (summary.onLeaveToday) {
      return (
        <View style={s.row}>
          <Icon name="beach" size={22} color={theme.primaryBlue} />
          <Text style={s.mainText}>You're on leave today</Text>
        </View>
      );
    }
    if (todayLog) {
      const badge = getAttendanceStatusBadgeConfig(
        todayLog.approvalStatus,
        s,
        todayLog.rejectionLevel,
      );
      return (
        <TouchableOpacity
          style={s.logRow}
          activeOpacity={0.7}
          onPress={() => onOpenLog(todayLog.id)}>
          <View style={s.flex}>
            <Text style={s.mainText}>
              {formatWorkHours(
                todayLog.attendanceStartTime,
                todayLog.attendanceEndTime,
              )}
            </Text>
          </View>
          <View style={[s.statusBadge, badge.style]}>
            <Text style={badge.textStyle}>{badge.text}</Text>
          </View>
        </TouchableOpacity>
      );
    }
    // Talent Available: info tonal tanpa tombol, karena belum bekerja (POC-16).
    if (summary.teamMessage) {
      return (
        <View style={s.infoBox}>
          <Icon
            name="information-outline"
            size={22}
            color={theme.primaryBlue}
          />
          <Text style={s.infoText}>{summary.teamMessage}</Text>
        </View>
      );
    }
    return (
      <View style={s.emptyToday}>
        <Text style={s.mainText}>You haven't logged today's work</Text>
        <Button
          title="Log work"
          leftIcon="camera"
          onPress={() => onLogWork(null)}
        />
      </View>
    );
  }

  return (
    <View style={s.card}>
      <Text style={s.title}>Today</Text>
      {renderToday()}

      {summary.missedDays.length > 0 && (
        <View style={s.missedBox}>
          {summary.missedDays.map(day => (
            <TouchableOpacity
              key={day}
              style={s.missedRow}
              onPress={() => onLogWork(day)}
              accessibilityLabel={`Log work for ${formatShortDay(day)}`}>
              <Icon name="calendar-alert" size={18} color={theme.warning} />
              <Text style={s.missedText}>Missed: {formatShortDay(day)}</Text>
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
};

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
      gap: SPACING.smd,
    },
    mainText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    infoBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      padding: SPACING.smd,
      borderRadius: RADIUS.md,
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
      paddingTop: SPACING.xs,
    },
    missedRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      minHeight: 44,
      borderRadius: RADIUS.md,
    },
    missedText: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textMain,
      flex: 1,
    },
  });

export default TodayCard;
