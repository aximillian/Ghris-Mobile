// Kartu draf di atas daftar: pengajuan yang belum terkirim, hanya bisa dikirim ulang atau dibuang.
import React, {useMemo} from "react";
import {View, Text, StyleSheet} from "react-native";
import Button from "./Button";
import MetaLine from "./MetaLine";
import {useAppTheme} from "../../theme/useAppTheme";
import {SPACING, RADIUS} from "../../theme/spacing";
import {TYPOGRAPHY} from "../../theme/typography";

// Ubah waktu simpan jadi teks, contoh "Saved 30 Aug, 14:05".
function formatSavedAt(value) {
  const date = new Date(value);
  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `Saved ${day}, ${time}`;
}

// lines berisi baris ringkasan {icon, text}.
const DraftCard = ({title, lines, savedAt, sending, onResend, onDiscard}) => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <Text style={s.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={s.badge}>
          <Text style={s.badgeText}>Not sent</Text>
        </View>
      </View>
      {lines.map(line => (
        <MetaLine key={line.text} icon={line.icon} text={line.text} />
      ))}
      <MetaLine icon="content-save-outline" text={formatSavedAt(savedAt)} />
      <View style={s.actions}>
        <Button
          title="Discard"
          variant="dangerTertiary"
          onPress={onDiscard}
          disabled={sending}
          style={s.action}
        />
        <Button
          title="Resend"
          onPress={onResend}
          loading={sending}
          style={s.action}
        />
      </View>
    </View>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    card: {
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderColor: theme.border,
      borderRadius: RADIUS.lg,
      backgroundColor: theme.white,
      padding: SPACING.md,
      gap: SPACING.xs,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: SPACING.sm,
    },
    title: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
      flex: 1,
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: theme.statusNeutralBg,
    },
    badgeText: {
      fontSize: TYPOGRAPHY.fontSize.caption2,
      fontWeight: "600",
      color: theme.statusNeutralText,
    },
    actions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: SPACING.sm,
      marginTop: SPACING.sm,
    },
    action: {
      minWidth: 104,
    },
  });

export default DraftCard;
