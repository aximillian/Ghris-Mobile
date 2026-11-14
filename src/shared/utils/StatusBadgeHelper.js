import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Badge status pengajuan. Peran penolak (Lead/HR) dibaca lewat shared/utils/approvalState.js.
export const getStatusBadgeConfig = (status, styles, rejectionLevel) => {
  const normalizedStatus = status?.toLowerCase();
  if (normalizedStatus === "pending") {
    return {
      style: styles.statusPending,
      textStyle: styles.statusTextPending,
      text: "Pending",
    };
  } else if (normalizedStatus === "rejected" || normalizedStatus === "reject") {
    return {
      style: styles.statusRejected,
      textStyle: styles.statusTextRejected,
      text:
        rejectionLevel === "hr"
          ? "Rejected by HR"
          : rejectionLevel === "lead"
          ? "Rejected by Lead"
          : "Rejected",
    };
  } else if (
    normalizedStatus === "approved_lead" ||
    normalizedStatus === "approval_lead"
  ) {
    return {
      style: styles.statusApprovedLead,
      textStyle: styles.statusTextApprovedLead,
      text: "Approved by Lead",
    };
  } else if (
    normalizedStatus === "approved_hr" ||
    normalizedStatus === "approval_hr" ||
    normalizedStatus === "approved"
  ) {
    return {
      style: styles.statusApprovedHR,
      textStyle: styles.statusTextApprovedHR,
      text: "Approved by HR",
    };
  } else if (normalizedStatus === "cancelled") {
    return {
      style: styles.statusCancelled,
      textStyle: styles.statusTextCancelled,
      text: "Cancelled",
    };
  }
  // Default
  return {
    style: styles.statusPending,
    textStyle: styles.statusTextPending,
    text: status || "Unknown",
  };
};

// Attendance cuma 1 level approval (Lead = final), jadi skema warnanya beda
// dari Leave/Reimbursement: Pending=kuning, Approved by Lead=hijau (final),
// Rejected=merah (token sama dengan modul lain, sudah cocok).
export const getAttendanceStatusBadgeConfig = (
  status,
  styles,
  rejectionLevel,
) => {
  const normalizedStatus = status?.toLowerCase();
  if (normalizedStatus === "pending") {
    return {
      style: styles.statusAttendancePending,
      textStyle: styles.statusTextAttendancePending,
      text: "Pending",
    };
  } else if (normalizedStatus === "rejected" || normalizedStatus === "reject") {
    return {
      style: styles.statusRejected,
      textStyle: styles.statusTextRejected,
      text: rejectionLevel === "hr" ? "Rejected by HR" : "Rejected by Lead",
    };
  } else if (
    normalizedStatus === "approved_lead" ||
    normalizedStatus === "approval_lead"
  ) {
    return {
      style: styles.statusAttendanceApproved,
      textStyle: styles.statusTextAttendanceApproved,
      text: "Approved by Lead",
    };
  }
  // Default
  return {
    style: styles.statusAttendancePending,
    textStyle: styles.statusTextAttendancePending,
    text: status || "Unknown",
  };
};

const statusTextBase = {
  fontSize: TYPOGRAPHY.fontSize.caption2,
  fontWeight: "600",
};

export const getStatusBadgeStyles = theme => ({
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  statusPending: {
    backgroundColor: theme.statusPendingBg,
  },
  statusTextPending: {
    ...statusTextBase,
    color: theme.statusPendingText,
  },
  statusRejected: {
    backgroundColor: theme.statusRejectedBg,
  },
  statusTextRejected: {
    ...statusTextBase,
    color: theme.statusRejectedText,
  },
  statusApprovedLead: {
    backgroundColor: theme.statusLeadBg,
  },
  statusTextApprovedLead: {
    ...statusTextBase,
    color: theme.statusLeadText,
  },
  statusApprovedHR: {
    backgroundColor: theme.statusHrBg,
  },
  statusTextApprovedHR: {
    ...statusTextBase,
    color: theme.statusHrText,
  },
  statusCancelled: {
    backgroundColor: theme.statusNeutralBg,
  },
  statusTextCancelled: {
    ...statusTextBase,
    color: theme.statusNeutralText,
  },
  statusAttendancePending: {
    backgroundColor: theme.statusAttendancePendingBg,
  },
  statusTextAttendancePending: {
    ...statusTextBase,
    color: theme.statusAttendancePendingText,
  },
  statusAttendanceApproved: {
    backgroundColor: theme.statusAttendanceApprovedBg,
  },
  statusTextAttendanceApproved: {
    ...statusTextBase,
    color: theme.statusAttendanceApprovedText,
  },
});
