import React, {useCallback, useState} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Pressable,
} from "react-native";
import AppModal from "./AppModal";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {SPACING, RADIUS, SHADOWS, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";
import {useAppTheme} from "../../theme/useAppTheme";

const Picker = ({
  label,
  placeholder = "Select an option",
  value,
  options,
  onValueChange,
  error,
  required = false,
  disabled = false,
}) => {
  const theme = useAppTheme();
  const [modalVisible, setModalVisible] = useState(false);

  const selectedOption = options.find(opt => opt.value === value);

  const handleSelect = useCallback(
    selectedValue => {
      onValueChange(selectedValue);
      setModalVisible(false);
    },
    [onValueChange],
  );

  const renderOption = useCallback(
    ({item, index}) => {
      const selected = item.value === value;
      const isLast = index === options.length - 1;

      return (
        <TouchableOpacity
          style={[
            styles.optionItem,
            {borderBottomColor: theme.borderColor},
            isLast && styles.optionItemLast,
            selected && {
              backgroundColor: theme.primaryBlueLight,
            },
          ]}
          onPress={() => handleSelect(item.value)}>
          <Text
            style={[
              styles.optionText,
              {color: theme.textMain},
              selected && {
                fontWeight: TYPOGRAPHY.fontWeight.semibold,
                color: theme.primaryBlue,
              },
            ]}>
            {item.label}
          </Text>
          {selected && (
            <Icon name="check" size={20} color={theme.primaryBlue} />
          )}
        </TouchableOpacity>
      );
    },
    [handleSelect, options.length, theme, value],
  );

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, {color: theme.textBody}]}>
          {label}
          {required && (
            <Text style={[styles.required, {color: theme.errorColor}]}> *</Text>
          )}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.pickerContainer,
          {
            backgroundColor: disabled ? theme.fill : theme.white,
            borderColor: theme.borderColor,
          },
          error && {borderColor: theme.errorColor},
          disabled && styles.disabled,
        ]}
        onPress={() => !disabled && setModalVisible(true)}
        activeOpacity={0.7}>
        <Icon
          name="account-circle"
          size={20}
          color={theme.textTertiary}
          style={styles.icon}
        />
        <Text
          style={[
            styles.pickerText,
            {color: theme.textMain},
            !selectedOption && {color: theme.textTertiary},
          ]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Icon name="chevron-down" size={20} color={theme.textSecondary} />
      </TouchableOpacity>

      {error && (
        <Text style={[styles.errorText, {color: theme.errorColor}]}>
          {error}
        </Text>
      )}

      <AppModal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}>
          <View
            style={[
              styles.modalContent,
              {backgroundColor: theme.backgroundCard},
            ]}
            onStartShouldSetResponder={() => true}>
            <View
              style={[
                styles.modalHeader,
                {borderBottomColor: theme.borderColor},
              ]}>
              <Text style={[styles.modalTitle, {color: theme.textMain}]}>
                {label || "Select Option"}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={CONTROL.hitSlop}
                style={[
                  styles.closeButton,
                  {backgroundColor: theme.backgroundSecondary},
                ]}>
                <Icon name="close" size={18} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={item => item.value}
              renderItem={renderOption}
            />
          </View>
        </Pressable>
      </AppModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.subheadline,
    marginBottom: SPACING.sm,
  },
  required: {},
  pickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: CONTROL.height,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.smd,
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  pickerText: {
    flex: 1,
    fontSize: TYPOGRAPHY.callout.fontSize,
  },
  errorText: {
    ...TYPOGRAPHY.footnote,
    marginTop: SPACING.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(6,6,6,0.40)",
    paddingHorizontal: SPACING.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    borderRadius: RADIUS.xl,
    width: "100%",
    maxWidth: 420,
    maxHeight: "70%",
    overflow: "hidden",
    ...SHADOWS.xl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.mlg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  modalTitle: {
    ...TYPOGRAPHY.headline,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: {
    ...TYPOGRAPHY.body,
    flex: 1,
  },
  optionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 52,
    paddingHorizontal: SPACING.mlg,
    borderBottomWidth: 1,
  },
  optionItemLast: {
    borderBottomWidth: 0,
  },
});

export default Picker;
