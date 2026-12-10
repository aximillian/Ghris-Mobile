import React, {useState} from "react";
import {View, Text, StyleSheet, TouchableOpacity} from "react-native";
import SignatureCanvas from "react-native-signature-canvas";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {COLORS} from "../../theme/colors";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Gaya halaman kanvas di dalam WebView.
const webStyle = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body { border: none; width: 100%; height: 100%; touch-action: none; }
  .m-signature-pad--body canvas { touch-action: none; }
  .m-signature-pad--footer { display: none; }
  body, html { width: 100%; height: 100%; margin: 0; padding: 0; touch-action: none; overscroll-behavior: none; }
`;

// Tombol ikon bulat di pojok kanvas.
function ToolButton(props) {
  return (
    <TouchableOpacity
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
      style={styles.tool}>
      <Icon name={props.icon} size={20} color={COLORS.textPrimary} />
    </TouchableOpacity>
  );
}

// Kanvas tanda tangan putih dengan Undo dan Clear di pojok.
function SignaturePad(props) {
  const canvasRef = props.canvasRef;
  const [hasInk, setHasInk] = useState(false);

  // Hapus coretan terakhir.
  function handleUndo() {
    if (canvasRef.current) {
      canvasRef.current.undo();
    }
  }

  // Kosongkan kanvas.
  function handleClear() {
    if (canvasRef.current) {
      canvasRef.current.clearSignature();
    }
    setHasInk(false);
  }

  return (
    <View style={[styles.pad, props.style]}>
      <SignatureCanvas
        ref={canvasRef}
        onOK={props.onOK}
        onEmpty={props.onEmpty}
        onBegin={() => setHasInk(true)}
        descriptionText=""
        autoClear={false}
        backgroundColor="#ffffff"
        penColor="#000000"
        webStyle={webStyle}
        androidLayerType="software"
        androidHardwareAccelerationDisabled
      />

      {hasInk ? null : (
        <View pointerEvents="none" style={styles.placeholder}>
          <Icon name="gesture" size={24} color={COLORS.textLight} />
          <Text style={styles.placeholderText}>Sign here</Text>
        </View>
      )}

      {hasInk ? (
        <View style={styles.tools}>
          <ToolButton icon="undo-variant" label="Undo" onPress={handleUndo} />
          <ToolButton
            icon="eraser"
            label="Clear signature"
            onPress={handleClear}
          />
        </View>
      ) : null}
    </View>
  );
}

// Kanvas selalu putih, jadi warnanya memakai tema terang.
const styles = StyleSheet.create({
  pad: {
    backgroundColor: "#ffffff",
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
  placeholderText: {
    ...TYPOGRAPHY.subheadline,
    color: COLORS.textLight,
  },
  tools: {
    position: "absolute",
    top: SPACING.sm,
    right: SPACING.sm,
    flexDirection: "row",
    gap: SPACING.sm,
  },
  tool: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default SignaturePad;
