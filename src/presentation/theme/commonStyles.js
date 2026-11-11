// Primitive style bersama (UI-GUIDELINES A §5, B §8). Dipakai dengan spread
// di createStyles(theme) screen: `card: {...surface.card(theme), padding: 20}`.
// Sengaja kecil — komponen jadi tetap di components/common.
import {SPACING, RADIUS, SHADOWS} from "./spacing";
import {TYPOGRAPHY} from "./typography";
import {CONTENT_MAX_WIDTH} from "./responsive";

// Lebar hairline yang tetap terlihat di semua densitas Android.
const HAIRLINE = 1;

export const surface = {
  // Container layar (pattern dipertahankan).
  screen: theme => ({flex: 1, backgroundColor: theme.background}),

  // Header tipe A (list/detail): bar putih + hairline, tanpa bayangan.
  header: theme => ({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    backgroundColor: theme.white,
    borderBottomWidth: HAIRLINE,
    borderBottomColor: theme.separator,
  }),
  headerTitle: theme => ({...TYPOGRAPHY.headline, color: theme.textMain}),

  // Kartu: e0 (hairline). Kartu yang bisa diklik: tambah e1.
  card: theme => ({
    backgroundColor: theme.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: theme.separator,
  }),
  cardPressable: theme => ({
    backgroundColor: theme.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: theme.separator,
    ...SHADOWS.sm,
  }),

  // Ikon dalam kotak tonal (kartu statistik, list item).
  iconTile: (bg, size = 40) => ({
    width: size,
    height: size,
    borderRadius: RADIUS.md,
    backgroundColor: bg,
    alignItems: "center",
    justifyContent: "center",
  }),

  // Tombol ikon 44×44 (A P7).
  iconButton: () => ({
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  }),

  fab: theme => ({
    position: "absolute",
    right: SPACING.mlg,
    bottom: SPACING.mlg,
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: theme.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.md,
  }),

  // Konten dikunci lebar maksimal + center di tablet (A P5).
  content: (maxWidth = CONTENT_MAX_WIDTH) => ({
    width: "100%",
    maxWidth,
    alignSelf: "center",
  }),
};

export const text = {
  title: theme => ({...TYPOGRAPHY.title3, color: theme.textMain}),
  headline: theme => ({...TYPOGRAPHY.headline, color: theme.textMain}),
  body: theme => ({...TYPOGRAPHY.body, color: theme.textBody}),
  secondary: theme => ({...TYPOGRAPHY.footnote, color: theme.textSecondary}),
  label: theme => ({...TYPOGRAPHY.subheadline, color: theme.textBody}),
};
