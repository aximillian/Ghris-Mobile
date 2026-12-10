import {SPACING, RADIUS, SHADOWS} from "./spacing";
import {TYPOGRAPHY} from "./typography";
import {CONTENT_MAX_WIDTH} from "./responsive";

// Lebar hairline.
const HAIRLINE = 1;

// Style permukaan.
export const surface = {
  // Latar layar.
  screen: theme => ({flex: 1, backgroundColor: theme.background}),

  // Header list dan detail.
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

  // Kartu membulat dengan border; dark mode mengandalkan pemisahan permukaan.
  card: theme => ({
    backgroundColor: theme.white,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: theme.separator,
    ...(theme.isDark ? SHADOWS.none : SHADOWS.sm),
    shadowColor: theme.shadow,
  }),
  cardPressable: (theme, pressed = false) => ({
    backgroundColor: pressed ? theme.backgroundHover : theme.white,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: theme.separator,
    ...(theme.isDark ? SHADOWS.none : SHADOWS.sm),
    shadowColor: theme.shadow,
  }),

  // Ikon dalam kotak tonal (kartu statistik, list item).
  iconTile: (bg, size = 40) => ({
    width: size,
    height: size,
    borderRadius: RADIUS.tile,
    backgroundColor: bg,
    alignItems: "center",
    justifyContent: "center",
  }),

  // Target sentuh ikon 48×48.
  iconButton: () => ({
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  }),

  fab: theme => ({
    position: "absolute",
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: theme.primaryBlue,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.md,
  }),

  // Isi di tengah pada tablet.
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
