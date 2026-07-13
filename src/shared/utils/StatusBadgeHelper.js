export const getStatusBadgeConfig = (status, styles) => {
  const normalizedStatus = status?.toLowerCase();
  if (normalizedStatus === 'pending') {
    return {
      style: styles.statusPending,
      textStyle: styles.statusTextPending,
      text: 'Pending',
    };
  } else if (normalizedStatus === 'rejected' || normalizedStatus === 'reject') {
    return {
      style: styles.statusRejected,
      textStyle: styles.statusTextRejected,
      text: 'Rejected',
    };
  } else if (
    normalizedStatus === 'approved_lead' ||
    normalizedStatus === 'approval_lead'
  ) {
    return {
      style: styles.statusApprovedLead,
      textStyle: styles.statusTextApprovedLead,
      text: 'Approved by Lead',
    };
  } else if (
    normalizedStatus === 'approved_hr' ||
    normalizedStatus === 'approval_hr' ||
    normalizedStatus === 'approved'
  ) {
    return {
      style: styles.statusApprovedHR,
      textStyle: styles.statusTextApprovedHR,
      text: 'Approved by HR',
    };
  }
  // Default
  return {
    style: styles.statusPending,
    textStyle: styles.statusTextPending,
    text: status || 'Unknown',
  };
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
    fontSize: 11,
    fontWeight: '600',
    color: theme.statusPendingText,
  },
  statusRejected: {
    backgroundColor: theme.statusRejectedBg,
  },
  statusTextRejected: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.statusRejectedText,
  },
  statusApprovedLead: {
    backgroundColor: theme.statusLeadBg,
  },
  statusTextApprovedLead: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.statusLeadText,
  },
  statusApprovedHR: {
    backgroundColor: theme.statusHrBg,
  },
  statusTextApprovedHR: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.statusHrText,
  },
});
