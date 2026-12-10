import React, {useEffect, useRef, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS, CONTROL} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import FieldLabel from "../../presentation/components/common/FieldLabel";

export const CODE_LENGTH = 6;

// value isi kode sekarang. editable bawaannya true.
function CodeInput(props) {
  const value = props.value;
  const error = props.error;
  let editable = true;
  if (props.editable === false) {
    editable = false;
  }
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const inputRef = useRef(null);

  // Buka keyboard sesaat setelah layar tampil.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Ketuk kotak mana saja untuk membuka keyboard.
  function focusInput() {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  // Simpan angka saja.
  function handleChange(text) {
    props.onChangeText(text.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH));
  }

  const boxes = [];
  for (let index = 0; index < CODE_LENGTH; index++) {
    let digit = "";
    if (index < value.length) {
      digit = value[index];
    }
    const boxStyles = [styles.box];
    if (digit !== "") {
      boxStyles.push(styles.boxFilled);
    }
    if (index === value.length) {
      boxStyles.push(styles.boxActive);
    }
    if (error) {
      boxStyles.push(styles.boxError);
    }
    boxes.push(
      <View key={index} style={boxStyles}>
        <Text style={styles.digit}>{digit}</Text>
      </View>,
    );
  }

  return (
    <View style={styles.container}>
      <FieldLabel label="Verification code" required />
      <TouchableOpacity activeOpacity={1} onPress={focusInput}>
        <View style={styles.row} pointerEvents="none">
          {boxes}
        </View>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChange}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          caretHidden
          editable={editable}
          style={styles.hiddenInput}
          accessibilityLabel="6-digit code"
        />
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      width: "100%",
      marginBottom: SPACING.lg,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    box: {
      flex: 1,
      maxWidth: 52,
      minHeight: CONTROL.field,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.tile,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.white,
    },
    boxFilled: {
      borderColor: theme.primaryBlue,
    },
    boxActive: {
      borderColor: theme.primaryBlue,
      borderWidth: 2,
      backgroundColor: theme.primaryBlueLight,
    },
    boxError: {
      borderColor: theme.errorColor,
    },
    digit: {
      ...TYPOGRAPHY.title2,
      color: theme.textMain,
    },
    // Input tak terlihat untuk membuka keyboard.
    hiddenInput: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.sm,
    },
  });

export default CodeInput;
