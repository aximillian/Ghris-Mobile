import React, {useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import AppModal from "../../presentation/components/common/AppModal";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";

// Lembar pilihan jenis reimbursement.
function ReimbursementTypeSheet(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <AppModal
      visible={props.visible}
      transparent
      animationType="slide"
      onRequestClose={props.onClose}>
      <View style={styles.sheetOverlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Type</Text>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={props.onClose}
              accessibilityLabel="Close">
              <Icon name="close" size={24} color={theme.textMain} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {props.types.map(type => (
              <TouchableOpacity
                key={type.id}
                style={styles.sheetItem}
                onPress={() => props.onChoose(type)}>
                <Text style={styles.sheetItemText}>{type.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </AppModal>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    iconButton: {
      ...surface.iconButton(),
    },
    sheetOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: theme.white,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      maxHeight: "50%",
      paddingBottom: SPACING.md,
    },
    sheetHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingLeft: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    sheetItem: {
      minHeight: 48,
      justifyContent: "center",
      paddingHorizontal: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetItemText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
  });

export default ReimbursementTypeSheet;
