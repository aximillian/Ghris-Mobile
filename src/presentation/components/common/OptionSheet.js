import React, {useEffect, useRef, useState} from "react";
import {View, Text, Pressable, FlatList, StyleSheet} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import BottomSheet from "./BottomSheet";
import Input from "./Input";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, CONTROL} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Rapikan teks untuk pencarian pilihan.
function normalizeQuery(value) {
  if (value === undefined || value === null) {
    return "";
  }
  return String(value).toLowerCase().replace(/\s+/g, " ").trim();
}

// Pilihan yang cocok dengan kata pencarian.
function filterOptions(options, query) {
  const normalized = normalizeQuery(query);
  if (!normalized) {
    return options;
  }
  const result = [];
  for (const option of options) {
    const inLabel = normalizeQuery(option.label).includes(normalized);
    const inHint = normalizeQuery(option.hint).includes(normalized);
    if (inLabel || inHint) {
      result.push(option);
    }
  }
  return result;
}

// Lembar pilihan yang naik dari bawah layar.
function OptionSheet(props) {
  const theme = useAppTheme();
  const styles = createStyles(theme);
  const [query, setQuery] = useState("");
  const pendingKey = useRef(null);

  const searchable = props.searchable !== false;

  // Kosongkan pencarian setiap lembar dibuka.
  useEffect(() => {
    if (props.visible) {
      setQuery("");
    }
  }, [props.visible]);

  // Jalankan pilihan yang ditunda sampai lembar tertutup.
  function applyPendingChoice() {
    if (pendingKey.current !== null) {
      const key = pendingKey.current;
      pendingKey.current = null;
      props.onSelect(key);
    }
  }

  // Simpan pilihan lalu tutup lembar.
  function choose(key) {
    pendingKey.current = key;
    props.onClose();
  }

  // Satu baris pilihan.
  function renderOption({item}) {
    const active =
      props.selected !== null &&
      props.selected !== undefined &&
      String(item.key) === String(props.selected);
    const locked = props.disabled === true || item.disabled === true;

    let textColor = theme.textMain;
    if (active) {
      textColor = theme.primaryBlue;
    }
    if (locked) {
      textColor = theme.textSecondary;
    }
    let hint = item.hint;
    if (locked && item.disabledReason) {
      hint = item.disabledReason;
    }

    return (
      <Pressable
        disabled={locked}
        accessibilityRole="radio"
        accessibilityLabel={item.label}
        accessibilityHint={hint}
        accessibilityState={{selected: active, disabled: locked}}
        onPress={() => choose(item.key)}
        style={({pressed}) => [
          styles.option,
          active && {backgroundColor: theme.primaryBlueLight},
          locked && {backgroundColor: theme.fill},
          pressed && !locked && {backgroundColor: theme.primaryTonalPressed},
        ]}>
        <View style={styles.optionCopy}>
          <Text style={[styles.optionText, {color: textColor}]}>
            {item.label}
          </Text>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
        {active && !locked ? (
          <Icon name="check" size={20} color={theme.primaryBlue} />
        ) : null}
        {locked ? (
          <Icon name="lock-outline" size={20} color={theme.textSecondary} />
        ) : null}
      </Pressable>
    );
  }

  let options = props.options;
  if (searchable) {
    options = filterOptions(props.options, query);
  }
  let emptyText = "No choices available";
  if (query) {
    emptyText = "No matching choices";
  }

  return (
    <BottomSheet
      visible={props.visible}
      title={props.title}
      onClose={props.onClose}
      onHidden={applyPendingChoice}>
      {searchable ? (
        <View style={styles.search}>
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Search choices…"
            accessibilityLabel={`Search ${props.title}`}
            leftIcon="magnify"
            autoCapitalize="none"
            autoCorrect={false}
            containerStyle={styles.searchInput}
            controlStyle={styles.searchControl}
          />
        </View>
      ) : null}
      <FlatList
        style={styles.list}
        data={options}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        keyExtractor={option => String(option.key)}
        renderItem={renderOption}
        ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
      />
    </BottomSheet>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    search: {paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm},
    searchInput: {marginBottom: 0},
    searchControl: {minHeight: CONTROL.sheetSearch},
    list: {flexGrow: 0, flexShrink: 1},
    option: {
      minHeight: CONTROL.sheetRow,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
    },
    optionCopy: {flex: 1, minWidth: 0},
    optionText: {...TYPOGRAPHY.callout, textAlign: "left"},
    hint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      marginTop: SPACING.sm,
    },
    empty: {
      ...TYPOGRAPHY.callout,
      color: theme.textSecondary,
      padding: SPACING.lg,
      textAlign: "center",
    },
  });

export default OptionSheet;
