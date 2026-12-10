import {RADIUS, SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Ubah status jadi huruf kecil.
function lowerStatus(status) {
  if (!status) {
    return "";
  }
  return status.toLowerCase();
}

// Susun satu badge dari nama warna dan teksnya.
function makeBadge(styles, color, text) {
  return {
    style: styles[`badge${color}`],
    textStyle: styles[`badgeText${color}`],
    text: text,
  };
}

// Satu badge untuk semua pengajuan.
export function getStatusBadgeConfig(status, styles, waitingFor, isAttendance) {
  const normalizedStatus = lowerStatus(status);

  if (normalizedStatus === "pending") {
    if (waitingFor === "HR") {
      return makeBadge(styles, "Info", "Pending HR");
    }
    return makeBadge(styles, "Warning", "Pending Lead");
  }

  if (normalizedStatus === "approved_lead") {
    if (isAttendance) {
      return makeBadge(styles, "Success", "Approved");
    }
    return makeBadge(styles, "Info", "Pending HR");
  }

  if (normalizedStatus === "approved_hr") {
    return makeBadge(styles, "Success", "Approved");
  }

  if (normalizedStatus === "rejected") {
    return makeBadge(styles, "Danger", "Rejected");
  }

  if (normalizedStatus === "cancelled") {
    return makeBadge(styles, "Neutral", "Cancelled");
  }

  // Status lain ditampilkan apa adanya dengan warna netral.
  let otherText = "Unknown";
  if (status) {
    otherText = status;
  }
  return makeBadge(styles, "Neutral", otherText);
}

const badgeTextBase = {
  ...TYPOGRAPHY.caption,
  fontWeight: "600",
};

// Style badge solid yang ikut warna tema terang atau gelap.
export const getStatusBadgeStyles = theme => ({
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.badge,
    marginLeft: SPACING.sm,
  },
  badgeWarning: {
    backgroundColor: theme.badgeWarningBg,
  },
  badgeTextWarning: {
    ...badgeTextBase,
    color: theme.badgeWarningText,
  },
  badgeInfo: {
    backgroundColor: theme.badgeInfoBg,
  },
  badgeTextInfo: {
    ...badgeTextBase,
    color: theme.badgeInfoText,
  },
  badgeSuccess: {
    backgroundColor: theme.badgeSuccessBg,
  },
  badgeTextSuccess: {
    ...badgeTextBase,
    color: theme.badgeSuccessText,
  },
  badgeDanger: {
    backgroundColor: theme.badgeDangerBg,
  },
  badgeTextDanger: {
    ...badgeTextBase,
    color: theme.badgeDangerText,
  },
  badgeNeutral: {
    backgroundColor: theme.badgeNeutralBg,
  },
  badgeTextNeutral: {
    ...badgeTextBase,
    color: theme.badgeNeutralText,
  },
});
