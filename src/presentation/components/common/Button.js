import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {SPACING, RADIUS, SHADOWS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {useAppTheme} from '../../theme/useAppTheme';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
}) => {
  const theme = useAppTheme();

  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return {backgroundColor: theme.primaryGreen};
      case 'secondary':
        return {backgroundColor: theme.primaryBlue};
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: theme.primaryGreen,
        };
      case 'danger':
        return {backgroundColor: theme.errorColor};
      default:
        return {backgroundColor: theme.primaryGreen};
    }
  };

  const getTextVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return {color: theme.iconOnPrimary};
      case 'secondary':
        return {color: theme.iconOnPrimary};
      case 'outline':
        return {color: theme.primaryGreen};
      case 'danger':
        return {color: theme.iconOnPrimary};
      default:
        return {color: theme.iconOnPrimary};
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return {paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md};
      case 'medium':
        return {paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg};
      case 'large':
        return {paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl};
      default:
        return {paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg};
    }
  };

  const getTextSizeStyle = () => {
    switch (size) {
      case 'small':
        return {fontSize: TYPOGRAPHY.fontSize.sm};
      case 'medium':
        return {fontSize: TYPOGRAPHY.fontSize.md};
      case 'large':
        return {fontSize: TYPOGRAPHY.fontSize.lg};
      default:
        return {fontSize: TYPOGRAPHY.fontSize.md};
    }
  };

  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getVariantStyle(),
        getSizeStyle(),
        isDisabled && styles.disabledButton,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'outline' ? theme.primaryGreen : theme.iconOnPrimary
          }
        />
      ) : (
        <>
          {leftIcon && (
            <Icon
              name={leftIcon}
              size={20}
              color={
                variant === 'outline' ? theme.primaryGreen : theme.iconOnPrimary
              }
              style={styles.leftIcon}
            />
          )}
          <Text
            style={[
              styles.text,
              getTextVariantStyle(),
              getTextSizeStyle(),
              textStyle,
            ]}>
            {title}
          </Text>
          {rightIcon && (
            <Icon
              name={rightIcon}
              size={20}
              color={
                variant === 'outline' ? theme.primaryGreen : theme.iconOnPrimary
              }
              style={styles.rightIcon}
            />
          )}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
    ...SHADOWS.md,
  },
  disabledButton: {
    opacity: 0.5,
  },
  text: {
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  rightIcon: {
    marginLeft: SPACING.sm,
  },
});

export default Button;
