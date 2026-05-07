// Centralized design tokens for NurseConnect
// Source of truth: /app/design_guidelines.json

export const Colors = {
  // Brand
  primary: '#1E88E5',
  primaryDark: '#0D47A1',
  teal: '#00BCD4',
  tealDark: '#0097A7',
  accent: '#F59E0B',
  accentDark: '#D97706',

  // Backgrounds
  bgApp: '#F9FAFB',
  surface: '#FFFFFF',
  surfaceAlt: '#F3F4F6',

  // Text
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Semantic
  success: '#10B981',
  successBg: '#D1FAE5',
  warning: '#F59E0B',
  warningBg: '#FEF3C7',
  error: '#EF4444',
  errorBg: '#FEE2E2',
  info: '#3B82F6',
  infoBg: '#DBEAFE',

  // Borders / dividers
  border: '#E5E7EB',
  divider: '#F3F4F6',
} as const;

export const Gradients = {
  primary: ['#1E88E5', '#0D47A1'] as const,
  teal: ['#00BCD4', '#0097A7'] as const,
  softBanner: ['#F0F9FF', '#E0F2FE'] as const,
  splash: ['#1E88E5', '#0D47A1', '#0097A7'] as const,
  successCard: ['#10B981', '#059669'] as const,
  accent: ['#F59E0B', '#D97706'] as const,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  screen: 24,
  card: 20,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  floating: {
    shadowColor: '#1E88E5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 8,
  },
  header: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
} as const;

export const Typography = {
  h1: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.6, lineHeight: 38 },
  h2: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.3, lineHeight: 32 },
  h3: { fontSize: 18, fontWeight: '700' as const, lineHeight: 26 },
  h4: { fontSize: 16, fontWeight: '600' as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '600' as const, lineHeight: 22 },
  small: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  caption: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 0.6,
    lineHeight: 14,
    textTransform: 'uppercase' as const,
  },
};

export const StatusStyles = {
  scheduled: { bg: '#FEF3C7', text: '#D97706', label: 'Scheduled' },
  pending: { bg: '#FEF3C7', text: '#D97706', label: 'Pending' },
  confirmed: { bg: '#DBEAFE', text: '#1D4ED8', label: 'Confirmed' },
  active: { bg: '#DBEAFE', text: '#1D4ED8', label: 'In Progress' },
  enroute: { bg: '#E0E7FF', text: '#4338CA', label: 'En-route' },
  completed: { bg: '#D1FAE5', text: '#047857', label: 'Completed' },
  cancelled: { bg: '#FEE2E2', text: '#B91C1C', label: 'Cancelled' },
  paid: { bg: '#D1FAE5', text: '#047857', label: 'Paid' },
  failed: { bg: '#FEE2E2', text: '#B91C1C', label: 'Failed' },
} as const;

export type StatusKey = keyof typeof StatusStyles;
