import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

/**
 * Wryterio Chakra system: petrol brand palette, cream paper semantics,
 * soft radii and the three container widths (prose / page / wide).
 */
const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: 'var(--wr-canvas)',
      color: 'var(--wr-text)',
    },
  },
  theme: {
    tokens: {
      colors: {
        petrol: {
          50: { value: '#EAF4F5' },
          100: { value: '#D3E8EA' },
          200: { value: '#A7D1D6' },
          300: { value: '#7CC4CE' },
          400: { value: '#5FB3BF' },
          500: { value: '#2B8494' },
          600: { value: '#0F5F6E' },
          700: { value: '#0B4D59' },
          800: { value: '#093C45' },
          900: { value: '#062A31' },
          950: { value: '#0E1A1D' },
        },
        caramel: {
          300: { value: '#E2BE96' },
          400: { value: '#D4A373' },
          600: { value: '#8A5A2B' },
        },
      },
      fonts: {
        heading: { value: 'var(--font-ui), system-ui, sans-serif' },
        body: { value: 'var(--font-ui), system-ui, sans-serif' },
        manuscript: { value: 'var(--font-manuscript), Georgia, serif' },
      },
      sizes: {
        prose: { value: '720px' },
        page: { value: '960px' },
        wide: { value: '1200px' },
      },
      radii: {
        card: { value: '14px' },
        panel: { value: '16px' },
        control: { value: '10px' },
      },
    },
    semanticTokens: {
      colors: {
        canvas: { value: 'var(--wr-canvas)' },
        surface: { value: 'var(--wr-surface)' },
        surfaceMuted: { value: 'var(--wr-surface-2)' },
        elevated: { value: 'var(--wr-elevated)' },
        line: { value: 'var(--wr-border)' },
        lineStrong: { value: 'var(--wr-border-strong)' },
        ink: { value: 'var(--wr-text)' },
        inkHeading: { value: 'var(--wr-heading)' },
        inkMuted: { value: 'var(--wr-text-muted)' },
        accent: { value: 'var(--wr-accent)' },
        accentHover: { value: 'var(--wr-accent-hover)' },
        accentFg: { value: 'var(--wr-accent-fg)' },
        accentSubtle: { value: 'var(--wr-accent-subtle)' },
        caramelAccent: { value: 'var(--wr-caramel)' },
        dangerFg: { value: 'var(--wr-danger)' },
        dangerSubtle: { value: 'var(--wr-danger-subtle)' },
        successFg: { value: 'var(--wr-success)' },
        successSubtle: { value: 'var(--wr-success-subtle)' },
        warningFg: { value: 'var(--wr-warning)' },
        warningSubtle: { value: 'var(--wr-warning-subtle)' },
        petrol: {
          solid: { value: 'var(--wr-accent)' },
          contrast: { value: 'var(--wr-accent-fg)' },
          fg: { value: 'var(--wr-accent)' },
          muted: { value: 'var(--wr-accent-subtle-hover)' },
          subtle: { value: 'var(--wr-accent-subtle)' },
          emphasized: { value: 'var(--wr-accent-subtle-hover)' },
          focusRing: { value: 'var(--wr-accent)' },
        },
      },
      shadows: {
        soft: { value: 'var(--wr-shadow-sm)' },
        card: { value: 'var(--wr-shadow-md)' },
        raised: { value: 'var(--wr-shadow-lg)' },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
