import React from "react";
import {ActivityIndicator} from "react-native";
import {useAppTheme} from "../../theme/useAppTheme";

// Indikator proses untuk tombol atau footer daftar.
function CircularLoading(props) {
  const theme = useAppTheme();
  let color = theme.primaryBlue;
  if (props.color) {
    color = props.color;
  }
  let label = "Loading";
  if (props.label) {
    label = props.label;
  }
  let size = "small";
  if (props.size) {
    size = props.size;
  }

  return (
    <ActivityIndicator
      color={color}
      size={size}
      style={props.style}
      accessible={props.accessible !== false}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{busy: true}}
    />
  );
}

export default CircularLoading;
