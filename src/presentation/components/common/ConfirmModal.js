import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppTheme} from '../../theme/useAppTheme';
import {SPACING, RADIUS, SHADOWS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';

const ICON_MAP = {
  error: {name: 'alert-circle-outline', colorKey: 'error'},
  success: {name: 'check-circle-outline', colorKey: 'success'},
  warning: {name: 'alert-outline', colorKey: 'warning'},
  info: {name: 'information-outline', colorKey: 'primaryBlue'},
  confirm: {name: 'help-circle-outline', colorKey: 'primaryBlue'},
  logout: {name: 'logout', colorKey: 'error'},
  delete: {name: 'trash-can-outline', colorKey: 'error'},
};

/**
 * ConfirmModal — custom styled dialog to replace React Native Alert.alert
 *
 * Props:
 *   visible      boolean
 *   type         'confirm' | 'info' | 'actions'
 *   variant      'error' | 'success' | 'warning' | 'info' | 'confirm' | 'logout' | 'delete'
 *   title        string
 *   message      string
 *   confirmText  string (default 'OK')
 *   cancelText   string (default 'Cancel')
 *   confirmVariant 'primary' | 'destructive' | 'success'
 *   onConfirm    fn
 *   onCancel     fn   (omit → no cancel button, info mode)
 *   actions      [{ text, onPress, variant? }]  (for type='actions')
 */
const ConfirmModal = ({
  visible = false,
  type = 'confirm',
  variant,
  title,
  message,
  confirmText = 'OK',
  cancelText = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
  onClose,
  actions,
}) => {
  const theme = useAppTheme();
  const s = styles(theme);

  const iconCfg = variant ? ICON_MAP[variant] : null;
  const iconColor = iconCfg ? theme[iconCfg.colorKey] ?? theme.primaryBlue : theme.primaryBlue;

  const confirmBtnStyle = () => {
    switch (confirmVariant) {
      case 'destructive':
        return [s.btn, {backgroundColor: theme.error}];
      case 'success':
        return [s.btn, {backgroundColor: theme.success}];
      default:
        return [s.btn, {backgroundColor: theme.primaryBlue}];
    }
  };

  const dismissOnOverlay = type === 'info' ? onConfirm : undefined;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent>
      <Pressable style={s.overlay} onPress={dismissOnOverlay}>
        <Pressable style={s.card}>
          {/* Icon badge */}
          {iconCfg && (
            <View style={[s.iconCircle, {backgroundColor: iconColor + '18'}]}>
              <Icon name={iconCfg.name} size={30} color={iconColor} />
            </View>
          )}

          {title ? (
            <Text style={[s.title, iconCfg ? {marginTop: SPACING.md} : null]}>
              {title}
            </Text>
          ) : null}

          {message ? <Text style={s.message}>{message}</Text> : null}

          <View style={s.divider} />

          {/* Action-sheet mode: stacked buttons */}
          {type === 'actions' && Array.isArray(actions) ? (
            <View style={s.actionsCol}>
              {actions.map((action, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    s.actionRow,
                    action.variant === 'cancel' && s.actionRowCancel,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => { onClose && onClose(); action.onPress && action.onPress(); }}>
                  {action.icon ? (
                    <Icon
                      name={action.icon}
                      size={20}
                      color={
                        action.variant === 'destructive'
                          ? theme.error
                          : action.variant === 'cancel'
                          ? theme.textSecondary
                          : theme.primaryBlue
                      }
                      style={s.actionIcon}
                    />
                  ) : null}
                  <Text
                    style={[
                      s.actionText,
                      action.variant === 'cancel' && s.actionTextCancel,
                      action.variant === 'destructive' && {color: theme.error},
                    ]}>
                    {action.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : type === 'info' || !onCancel ? (
            /* Info mode: single full-width OK button */
            <TouchableOpacity
              style={[s.btn, s.btnFull, {backgroundColor: theme.primaryBlue}]}
              activeOpacity={0.8}
              onPress={onConfirm}>
              <Text style={s.btnText}>{confirmText}</Text>
            </TouchableOpacity>
          ) : (
            /* Confirm mode: Cancel + Confirm row */
            <View style={s.btnRow}>
              <TouchableOpacity
                style={[s.btn, s.btnCancel]}
                activeOpacity={0.7}
                onPress={onCancel}>
                <Text style={[s.btnText, {color: theme.textMain}]}>
                  {cancelText}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={confirmBtnStyle()}
                activeOpacity={0.8}
                onPress={onConfirm}>
                <Text style={s.btnText}>{confirmText}</Text>
              </TouchableOpacity>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = theme =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.48)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: SPACING.xl,
    },
    card: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: theme.backgroundCard,
      borderRadius: RADIUS.xl,
      paddingHorizontal: SPACING.lg,
      paddingTop: SPACING.xl,
      paddingBottom: SPACING.lg,
      alignItems: 'center',
      ...SHADOWS.lg,
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      ...TYPOGRAPHY.h3,
      color: theme.textMain,
      textAlign: 'center',
      marginTop: SPACING.sm,
    },
    message: {
      ...TYPOGRAPHY.body,
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: SPACING.sm,
      lineHeight: 22,
    },
    divider: {
      width: '100%',
      height: 1,
      backgroundColor: theme.border,
      marginVertical: SPACING.md,
    },
    btnRow: {
      flexDirection: 'row',
      gap: SPACING.sm,
      width: '100%',
    },
    btn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: RADIUS.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnCancel: {
      backgroundColor: theme.backgroundMain,
      borderWidth: 1,
      borderColor: theme.border,
    },
    btnFull: {
      alignSelf: 'stretch',
    },
    btnText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    /* Action-sheet styles */
    actionsCol: {
      width: '100%',
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    actionRowCancel: {
      marginTop: SPACING.xs,
    },
    actionIcon: {
      marginRight: SPACING.sm,
    },
    actionText: {
      ...TYPOGRAPHY.body,
      fontWeight: '500',
      color: theme.primaryBlue,
    },
    actionTextCancel: {
      color: theme.textSecondary,
    },
  });

export default ConfirmModal;
