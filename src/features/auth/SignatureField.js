import React, {useMemo} from "react";
import {View, Text, StyleSheet, TouchableOpacity, Image} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

// Kolom tanda tangan: kotak kosong atau pratinjau.
function SignatureField(props) {
  const disabled = props.disabled === true;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (props.signature) {
    return (
      <View style={styles.signaturePreviewBox}>
        <Image
          source={{uri: props.signature}}
          style={styles.signaturePreview}
          resizeMode="contain"
        />
        <View style={styles.signatureActions}>
          <TouchableOpacity
            style={[styles.signatureAction, styles.signatureActionDivider]}
            onPress={props.onSign}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{disabled: disabled}}>
            <Icon name="draw" size={16} color={theme.primaryBlue} />
            <Text style={styles.signatureActionText}>Sign again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.signatureAction}
            onPress={props.onRemove}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{disabled: disabled}}>
            <Icon name="close" size={16} color={theme.errorColor} />
            <Text style={styles.signatureRemoveText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  let errorStyle = null;
  if (props.hasError) {
    errorStyle = styles.signaturePlaceholderError;
  }
  return (
    <TouchableOpacity
      style={[
        styles.signaturePlaceholder,
        errorStyle,
        disabled && {backgroundColor: theme.fill},
      ]}
      onPress={props.onSign}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{disabled: disabled}}
      activeOpacity={0.7}>
      <Icon name="draw" size={28} color={theme.primaryBlue} />
      <Text style={styles.signaturePlaceholderText}>Tap to sign</Text>
    </TouchableOpacity>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    signaturePlaceholder: {
      height: 120,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderStyle: "dashed",
      borderRadius: RADIUS.control,
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
    },
    signaturePlaceholderError: {
      borderColor: theme.errorColor,
    },
    signaturePlaceholderText: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    signaturePreviewBox: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.control,
      overflow: "hidden",
    },
    // Latar pratinjau tetap putih.
    signaturePreview: {
      width: "100%",
      height: 120,
      backgroundColor: "#ffffff",
    },
    signatureActions: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    signatureAction: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SPACING.sm,
      minHeight: CONTROL.field,
    },
    signatureActionDivider: {
      borderRightWidth: 1,
      borderRightColor: theme.border,
    },
    signatureActionText: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.primaryBlue,
    },
    signatureRemoveText: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.errorColor,
    },
  });

export default SignatureField;
