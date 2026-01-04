import React from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SPACING, RADIUS, SHADOWS } from '../../theme/spacing';
import { TYPOGRAPHY } from '../../theme/typography';
import { COLORS } from '../../theme/colors';
import { useAppTheme } from '../../theme/useAppTheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  required?: boolean;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  required = false,
  style,
  ...props
}) => {
  const theme = useAppTheme();
  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: theme.textMain }] }>
          {label}
          {required && <Text style={[styles.required, { color: theme.errorColor }]}> *</Text>}
        </Text>
      )}
      <View style={[
        styles.inputContainer,
        { backgroundColor: theme.backgroundMain, borderColor: theme.borderColor },
        error && { borderColor: theme.errorColor },
      ]}>
        {leftIcon && (
          <Icon name={leftIcon} size={20} color={theme.textMuted} style={styles.leftIcon} />
        )}
        <TextInput
          style={[styles.input, { color: theme.textMain }, style]}
          placeholderTextColor={theme.textMuted}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIconContainer}>
            <Icon name={rightIcon} size={20} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={[styles.errorText, { color: theme.errorColor }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  required: {},
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.md,
    paddingVertical: SPACING.sm,
  },
  rightIconContainer: {
    padding: SPACING.xs,
  },
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginTop: SPACING.xs,
    marginLeft: SPACING.sm,
  },
});

export default Input;