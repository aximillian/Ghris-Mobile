import { StyleProp, TextStyle, ViewStyle } from 'react-native';

export interface StatusBadgeConfig {
  style: StyleProp<ViewStyle>;
  textStyle: StyleProp<TextStyle>;
  text: string;
}

export const getStatusBadgeConfig = (status: string, styles: any): StatusBadgeConfig => {
  const normalizedStatus = status?.toLowerCase();
  
  if (normalizedStatus === 'pending') {
    return {
      style: styles.statusPending,
      textStyle: styles.statusTextPending,
      text: 'Pending'
    };
  } else if (normalizedStatus === 'rejected' || normalizedStatus === 'reject') {
    return {
      style: styles.statusRejected,
      textStyle: styles.statusTextRejected,
      text: 'Rejected'
    };
  } else if (normalizedStatus === 'approved_lead' || normalizedStatus === 'approval_lead') {
    return {
      style: styles.statusApprovedLead,
      textStyle: styles.statusTextApprovedLead,
      text: 'Approved by Lead'
    };
  } else if (normalizedStatus === 'approved_hr' || normalizedStatus === 'approval_hr' || normalizedStatus === 'approved') {
    return {
      style: styles.statusApprovedHR,
      textStyle: styles.statusTextApprovedHR,
      text: 'Approved by HR'
    };
  }
  
  // Default
  return {
    style: styles.statusPending,
    textStyle: styles.statusTextPending,
    text: status || 'Unknown'
  };
};

export const getStatusBadgeStyles = (theme: any) => ({
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  statusPending: {
    backgroundColor: theme.text === '#FFFFFF' ? '#3D2817' : '#FFE8D6',
  },
  statusTextPending: {
    fontSize: 11,
    fontWeight: '600' as '600',
    color: theme.text === '#FFFFFF' ? '#FF9800' : '#E65100',
  },
  statusRejected: {
    backgroundColor: theme.text === '#FFFFFF' ? '#3D1717' : '#FFEBEE',
  },
  statusTextRejected: {
    fontSize: 11,
    fontWeight: '600' as '600',
    color: theme.text === '#FFFFFF' ? '#EF5350' : '#C62828',
  },
  statusApprovedLead: {
    backgroundColor: theme.text === '#FFFFFF' ? '#3D3617' : '#FFF9C4',
  },
  statusTextApprovedLead: {
    fontSize: 11,
    fontWeight: '600' as '600',
    color: theme.text === '#FFFFFF' ? '#FDD835' : '#F57F17',
  },
  statusApprovedHR: {
    backgroundColor: theme.text === '#FFFFFF' ? '#1A2E1A' : '#E8F5E9',
  },
  statusTextApprovedHR: {
    fontSize: 11,
    fontWeight: '600' as '600',
    color: theme.text === '#FFFFFF' ? '#66BB6A' : '#2E7D32',
  },
});
