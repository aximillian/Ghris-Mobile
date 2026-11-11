import React from "react";
import {StyleSheet, Text, View} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";

/**
 * Pengajuan TK nonaktif ditahan: tetap tampil di antrean, tetapi tidak bisa
 * disetujui/ditolak sampai TK diaktifkan lagi oleh HR-nya. Menggantikan tombol
 * Approve/Reject.
 */
const OnHoldNote = ({style}) => {
  const theme = useAppTheme();
  return (
    <View
      style={[
        styles.box,
        {backgroundColor: theme.warningLight, borderColor: theme.border},
        style,
      ]}>
      <Icon name="pause-circle-outline" size={18} color={theme.warning} />
      <Text style={[styles.text, {color: theme.textSecondary}]}>
        On hold · Talent inactive. This request can be decided once the talent
        is reactivated.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    fontSize: 12,
  },
});

export default OnHoldNote;
