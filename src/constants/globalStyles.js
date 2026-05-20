import { StyleSheet } from "react-native";
import { COLORS, SPACING, FONTS, SHADOWS } from "./theme";

export const globalStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  whiteContainer: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  title: {
    fontSize: FONTS.sizes.title,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: SPACING.xxl,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    marginBottom: SPACING.lg,
    textAlign: "center",
  },

  inputGroup: {
    width: "100%",
    marginBottom: SPACING.xl,
  },
  label: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: COLORS.secondary,
    marginBottom: SPACING.xs,
    marginLeft: 4,
  },
  input: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingHorizontal: SPACING.lg,
    fontSize: FONTS.sizes.lg,
    color: COLORS.secondary,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  primaryButton: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    ...SHADOWS.small,
  },
  primaryButtonText: {
    color: COLORS.secondary,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
  },
  secondaryButton: {
    width: "100%",
    height: 52,
    backgroundColor: COLORS.secondary,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    ...SHADOWS.medium,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
  },
  grayButton: {
    backgroundColor: COLORS.darkGray,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  grayButtonText: {
    color: COLORS.secondary,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.bold,
  },

  link: {
    marginTop: SPACING.xl,
  },
  linkText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  linkHighlight: {
    color: COLORS.secondary,
    fontWeight: FONTS.weights.bold,
    textDecorationLine: "underline",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  spaceBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
