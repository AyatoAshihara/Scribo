/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Mint Green accent (baseline-ui single accent principle)
        accent: {
          DEFAULT: '#10B981',
          hover: '#059669',
          muted: 'rgba(16, 185, 129, 0.1)',
          light: '#34D399',
        },
        // Grayscale (dark mode first)
        bg: '#000000',
        surface: {
          1: '#0A0A0A',
          2: '#111111',
          3: '#1A1A1A',
        },
        border: {
          DEFAULT: '#2A2A2A',
          hover: '#3F3F46',
        },
        text: {
          muted: '#71717A',
          secondary: '#A1A1AA',
          primary: '#EDEDED',
          emphasis: '#FAFAFA',
        },
        // Semantic colors
        success: '#22C55E',
        warning: '#EAB308',
        error: '#EF4444',
      },
      fontFamily: {
        sans: ["'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans JP', sans-serif"],
        mono: ["'JetBrains Mono', 'Fira Code', ui-monospace, monospace"],
      },
      fontSize: {
        xs: ['0.75rem', '1.5'],    // 12px
        sm: ['0.875rem', '1.5'],   // 14px
        base: ['1rem', '1.5'],     // 16px
        lg: ['1.125rem', '1.5'],   // 18px
        xl: ['1.25rem', '1.5'],    // 20px
        '2xl': ['1.5rem', '1.5'],  // 24px
        '3xl': ['1.875rem', '1.25'], // 30px - tighter for headings
        '4xl': ['2.25rem', '1.25'],  // 36px - tighter for headings
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.625',
      },
      spacing: {
        0: '0',
        1: '0.25rem',   // 4px
        2: '0.5rem',    // 8px
        3: '0.75rem',   // 12px
        4: '1rem',      // 16px
        5: '1.25rem',   // 20px
        6: '1.5rem',    // 24px
        8: '2rem',      // 32px
        10: '2.5rem',   // 40px
        12: '3rem',     // 48px
        16: '4rem',     // 64px
      },
      borderRadius: {
        sm: '0.125rem',  // 2px
        md: '0.375rem',  // 6px
        lg: '0.5rem',    // 8px
        xl: '0.75rem',   // 12px
        '2xl': '1rem',   // 16px
      },
      transitionDuration: {
        instant: '100ms',
        fast: '150ms',
        normal: '200ms',
      },
      zIndex: {
        base: '0',
        dropdown: '10',
        sticky: '20',
        fixed: '30',
        'modal-backdrop': '40',
        modal: '50',
        toast: '60',
      },
    },
  },
  plugins: [],
}
