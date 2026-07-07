import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {SPACING, RADIUS, SHADOWS} from '../../theme/spacing';
import {TYPOGRAPHY} from '../../theme/typography';
import {useAppTheme} from '../../theme/useAppTheme';

const Picker = ({
  label,
  placeholder = 'Select an option',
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

  const handleSelect = selectedValue => {
    onValueChange(selectedValue);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, {color: theme.textMain}]}>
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
            backgroundColor: theme.backgroundMain,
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
          color={theme.textMuted}
          style={styles.icon}
        />
        <Text
          style={[
            styles.pickerText,
            {color: theme.textMain},
            !selectedOption && {color: theme.textMuted},
          ]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Icon name="chevron-down" size={20} color={theme.textMuted} />
      </TouchableOpacity>

      {error && (
        <Text style={[styles.errorText, {color: theme.errorColor}]}>
          {error}
        </Text>
      )}

      <Modal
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
                {label || 'Select Option'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color={theme.textMain} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={item => item.value}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={[
                    styles.optionItem,
                    item.value === value && {
                      backgroundColor: theme.primaryGreen + '10',
                    },
                  ]}
                  onPress={() => handleSelect(item.value)}>
                  <Text
                    style={[
                      styles.optionText,
                      {color: theme.textMain},
                      item.value === value && {
                        fontWeight: TYPOGRAPHY.fontWeight.semibold,
                        color: theme.primaryGreen,
                      },
                    ]}>
                    {item.label}
                  </Text>
                  {item.value === value && (
                    <Icon name="check" size={20} color={theme.primaryGreen} />
                  )}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => (
                <View
                  style={[
                    styles.separator,
                    {backgroundColor: theme.borderColor},
                  ]}
                />
              )}
            />
          </View>
        </Pressable>
      </Modal>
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
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  pickerText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.md,
  },
  errorText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginTop: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: RADIUS.lg,
    width: '85%',
    maxHeight: '70%',
    ...SHADOWS.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
  },
  separator: {
    height: 1,
  },
});

export default Picker;
