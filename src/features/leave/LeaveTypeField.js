import React, {useState, useMemo} from "react";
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

// Lembar pilihan jenis cuti.
function LeaveTypeField(props) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [showSheet, setShowSheet] = useState(false);

  // Simpan pilihan lalu tutup lembar.
  function handleChoose(type) {
    props.onChoose(type);
    setShowSheet(false);
  }

  let valueStyle = styles.placeholder;
  let valueText = "Choose a leave type";
  if (props.typeName) {
    valueStyle = styles.selectorText;
    valueText = props.typeName;
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Leave type</Text>
      <TouchableOpacity
        style={[styles.selector, props.error && styles.selectorError]}
        onPress={() => setShowSheet(true)}
        disabled={props.isSending}>
        <Text style={valueStyle}>{valueText}</Text>
        <Icon name="chevron-down" size={20} color={theme.textSecondary} />
      </TouchableOpacity>
      {props.error && <Text style={styles.errorText}>{props.error}</Text>}

      <AppModal
        visible={showSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSheet(false)}>
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Leave type</Text>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setShowSheet(false)}
                accessibilityLabel="Close">
                <Icon name="close" size={24} color={theme.textMain} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {props.leaveTypes.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={styles.sheetItem}
                  onPress={() => handleChoose(type)}>
                  <Text style={styles.sheetItemText}>{type.name}</Text>
                  {type.id === props.typeId && (
                    <Icon name="check" size={20} color={theme.primaryBlue} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </AppModal>
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    iconButton: {
      ...surface.iconButton(),
    },
    field: {
      marginBottom: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: SPACING.md,
    },
    selectorError: {
      borderColor: theme.errorColor,
    },
    selectorText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    placeholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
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
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetItemText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
  });

export default LeaveTypeField;
