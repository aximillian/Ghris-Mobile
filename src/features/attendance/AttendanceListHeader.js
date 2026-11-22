import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import DraftCard from "../../presentation/components/common/DraftCard";
import TodayCard from "../../presentation/components/common/TodayCard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  formatWorkDate,
  formatWorkHours,
  formatDuration,
} from "./attendanceFormat";

// Bagian atas daftar laporan kerja.
function AttendanceListHeader(props) {
  const summary = props.summary;
  const drafts = props.drafts;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Kartu bulan ini, contoh "18 days · 142h · 2 waiting".
  function renderMonth() {
    if (!summary) {
      return null;
    }
    const month = summary.month;
    let text = `${month.approvedDays} days · ${formatDuration(
      month.approvedMinutes,
    )}`;
    if (month.waiting > 0) {
      text = `${text} · ${month.waiting} waiting`;
    }
    return (
      <View style={styles.monthCard}>
        <Text style={styles.sectionLabel}>This month</Text>
        <Text style={styles.monthText}>{text}</Text>
      </View>
    );
  }

  // Kartu draf laporan yang belum terkirim.
  function renderDraft() {
    const draft = drafts.draft;
    if (!draft) {
      return null;
    }
    const form = draft.data.form;
    return (
      <DraftCard
        title={formatWorkDate(form.workDate)}
        lines={[
          {
            icon: "clock-outline",
            text: formatWorkHours(form.startTime, form.endTime),
          },
          {icon: "text-short", text: form.activity},
        ]}
        savedAt={draft.savedAt}
        sending={drafts.sending}
        onResend={drafts.resend}
        onDiscard={drafts.confirmDiscard}
      />
    );
  }

  return (
    <View style={styles.headerBlock}>
      <TodayCard
        summary={summary}
        onLogWork={props.onLogWork}
        onOpenLog={props.onOpenLog}
      />
      {renderDraft()}
      {renderMonth()}
      {props.hasLogs && <Text style={styles.sectionLabel}>History</Text>}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    headerBlock: {
      gap: SPACING.smd,
      marginBottom: SPACING.smd,
    },
    sectionLabel: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    monthCard: {
      ...surface.card(theme),
      padding: SPACING.md,
      gap: SPACING.xs,
    },
    monthText: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
  });

export default AttendanceListHeader;
