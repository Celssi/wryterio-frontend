import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

/**
 * Wryterio Chakra system: petrol brand palette, cream paper semantics,
 * soft radii and the three container widths (prose / page / wide).
 */
/**
 * One field recipe shared by Input, Textarea, NativeSelect and Select so every
 * form control has the same surface, border, radius, height, type and focus ring.
 */
const fieldSurface = {
  bg: 'var(--wr-elevated)',
  color: 'var(--wr-text)',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'var(--wr-border-strong)',
  borderRadius: 'control',
  fontSize: 'md',
  fontWeight: 'normal',
  boxShadow: 'none',
  transition: 'background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease',
  _placeholder: { color: 'var(--wr-text-subtle)', opacity: 1 },
  _hover: { bg: 'var(--wr-surface-2)' },
  _focusVisible: {
    outline: 'none',
    bg: 'var(--wr-surface-2)',
    borderColor: 'var(--wr-accent)',
    boxShadow: '0 0 0 2px var(--wr-focus)',
  },
  _invalid: { borderColor: 'var(--wr-danger)' },
} as const;
const fieldSize = { h: '42px', minH: '42px', px: '3', fontSize: 'md', textStyle: 'md' } as const;
const fieldVariants = { outline: fieldSurface, subtle: fieldSurface, flushed: fieldSurface };
const fieldSizes = { xs: fieldSize, sm: fieldSize, md: fieldSize, lg: fieldSize };

const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: 'var(--wr-canvas)',
      color: 'var(--wr-text)',
    },
  },
  theme: {
    recipes: {
      input: { base: fieldSurface, variants: { variant: fieldVariants, size: fieldSizes } },
      textarea: {
        base: fieldSurface,
        variants: {
          variant: fieldVariants,
          size: Object.fromEntries(
            Object.keys(fieldSizes).map(k => [k, { px: '3', py: '2.5', fontSize: 'md' }])
          ),
        },
      },
    },
    slotRecipes: {
      menu: {
        slots: ['content', 'item'],
        base: {
          content: {
            p: '1',
            bg: 'var(--wr-elevated)',
            borderWidth: '1px',
            borderColor: 'var(--wr-border)',
            borderRadius: 'control',
            boxShadow: 'var(--wr-shadow-md)',
          },
          item: {
            px: '3',
            py: '2',
            borderRadius: '6px',
            _highlighted: { bg: 'var(--wr-accent-subtle)' },
          },
        },
      },
      nativeSelect: {
        slots: ['root', 'field', 'indicator'],
        base: {
          field: { ...fieldSurface, pe: '10', cursor: 'pointer' },
          indicator: {
            color: 'var(--wr-text-muted)',
            position: 'absolute',
            insetEnd: '13px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '16px',
            height: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            '& svg': { width: '16px', height: '16px' },
          },
        },
        variants: {
          variant: Object.fromEntries(
            Object.keys(fieldVariants).map(k => [k, { field: fieldSurface }])
          ),
          size: Object.fromEntries(
            Object.keys(fieldSizes).map(k => [
              k,
              {
                field: { ...fieldSize, pe: '40px' },
                indicator: {
                  color: 'var(--wr-text-muted)',
                  position: 'absolute',
                  insetEnd: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  '& svg': { width: '16px', height: '16px' },
                },
              },
            ])
          ),
        },
      },
      select: {
        slots: [
          'trigger',
          'indicator',
          'indicatorGroup',
          'valueText',
          'content',
          'item',
          'itemIndicator',
        ],
        base: {
          trigger: {
            ...fieldSurface,
            w: 'full',
            cursor: 'pointer',
            _focusVisible: fieldSurface._focusVisible,
            _open: fieldSurface._focusVisible,
            _placeholderShown: { color: 'var(--wr-text-subtle)' },
          },
          indicator: {
            color: 'var(--wr-text-muted)',
            width: '16px',
            height: '16px',
            '& svg': { width: '16px', height: '16px' },
          },
          indicatorGroup: {
            position: 'absolute',
            insetEnd: '13px',
            top: 0,
            bottom: 0,
            px: 0,
            display: 'flex',
            alignItems: 'center',
            pointerEvents: 'none',
          },
          content: {
            bg: 'var(--wr-elevated)',
            borderWidth: '1px',
            borderColor: 'var(--wr-border)',
            borderRadius: 'control',
            boxShadow: 'var(--wr-shadow-md)',
            zIndex: 2000,
            p: '1',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          },
          item: {
            minH: '40px',
            fontSize: 'md',
            px: '3',
            py: '2',
            gap: '3',
            borderRadius: '6px',
            cursor: 'pointer',
            color: 'var(--wr-text)',
            _highlighted: { bg: 'var(--wr-accent-subtle)', color: 'var(--wr-heading)' },
            _checked: {
              bg: 'var(--wr-accent-subtle)',
              color: 'var(--wr-accent)',
              fontWeight: '600',
            },
            '&[data-state=checked][data-highlighted]': { bg: 'var(--wr-accent-subtle-hover)' },
          },
          itemIndicator: {
            color: 'var(--wr-accent)',
            ms: 'auto',
            '& svg': { width: '16px', height: '16px' },
          },
        },
        variants: {
          variant: Object.fromEntries(
            Object.keys(fieldVariants).map(k => [k, { trigger: fieldSurface }])
          ),
          size: Object.fromEntries(
            Object.keys(fieldSizes).map(k => [
              k,
              {
                trigger: { ...fieldSize, pe: '40px' },
                item: { px: '3', py: '2', fontSize: 'md' },
                indicatorGroup: { insetEnd: '13px', px: 0 },
              },
            ])
          ),
        },
      },
    },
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
