// Kolom kode 6 digit dari email: enam kotak tampilan di atas satu TextInput tersembunyi yang menerima ketikan dan tempel.
import React, {useEffect, useRef, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";

export const CODE_LENGTH = 6;

const CodeInput = ({value, onChangeText, error, editable = true}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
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

  function focusInput() {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  // Simpan angka saja.
  function handleChange(text) {
    onChangeText(text.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH));
  }

  const boxes = [];
  for (let index = 0; index < CODE_LENGTH; index++) {
    let digit = "";
    if (index < value.length) {
      digit = value[index];
    }
    const boxStyles = [s.box];
    if (digit !== "") {
      boxStyles.push(s.boxFilled);
    }
    if (index === value.length) {
      boxStyles.push(s.boxActive);
    }
    if (error) {
      boxStyles.push(s.boxError);
    }
    boxes.push(
      <View key={index} style={boxStyles}>
        <Text style={s.digit}>{digit}</Text>
      </View>,
    );
  }

  return (
    <View style={s.container}>
      <TouchableOpacity activeOpacity={1} onPress={focusInput}>
        <View style={s.row} pointerEvents="none">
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
          style={s.hiddenInput}
          accessibilityLabel="6-digit code"
        />
      </TouchableOpacity>
      {error ? <Text style={s.errorText}>{error}</Text> : null}
    </View>
  );
};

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
      height: 56,
      borderWidth: 1.5,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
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
    // Input sebenarnya menutupi kotak tapi tidak terlihat, jadi ketukan di mana pun membuka keyboard.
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
