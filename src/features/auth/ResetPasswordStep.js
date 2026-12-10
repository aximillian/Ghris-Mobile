import React, {useMemo} from "react";
import {Text, StyleSheet} from "react-native";
import Input from "../../presentation/components/common/Input";
import Button from "../../presentation/components/common/Button";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {PASSWORD_TOGGLE} from "./AuthLayout";

// Langkah terakhir lupa password: isi password baru.
function ResetPasswordStep(props) {
  const fieldErrors = props.fieldErrors;
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <>
      <Text style={styles.stepLabel}>Step 3 of 3</Text>
      <Text style={styles.title}>Create a new password</Text>
      <Text style={styles.subtitle}>
        You'll be logged out on all your devices.
      </Text>
      <Input
        ref={props.fieldRef("newPassword")}
        required
        label="New password"
        placeholder="At least 8 characters"
        value={props.newPassword}
        onChangeText={props.onChangeNew}
        leftIcon="lock-outline"
        rightIcon={PASSWORD_TOGGLE}
        onRightIconPress={props.onToggleNew}
        error={fieldErrors.newPassword}
        secureTextEntry={!props.showNew}
        editable={!props.isLoading}
      />
      <Input
        ref={props.fieldRef("confirmPassword")}
        required
        label="Confirm new password"
        placeholder="Type it again"
        value={props.confirmPassword}
        onChangeText={props.onChangeConfirm}
        leftIcon="lock-check-outline"
        rightIcon={PASSWORD_TOGGLE}
        onRightIconPress={props.onToggleConfirm}
        error={fieldErrors.confirmPassword}
        secureTextEntry={!props.showConfirm}
        editable={!props.isLoading}
      />
      {props.errorBox}
      <Button
        title="Update password"
        onPress={props.onSubmit}
        loading={props.isLoading}
        size="large"
        fullWidth
        style={styles.action}
      />
    </>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    stepLabel: {
      ...TYPOGRAPHY.footnote,
      fontWeight: "600",
      color: theme.primaryBlue,
      marginBottom: SPACING.sm,
    },
    title: {
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
      marginBottom: SPACING.sm,
    },
    subtitle: {
      ...TYPOGRAPHY.subheadline,
      fontWeight: "400",
      color: theme.textSecondary,
      marginBottom: SPACING.lg,
    },
    action: {
      marginTop: SPACING.sm,
    },
  });

export default ResetPasswordStep;
