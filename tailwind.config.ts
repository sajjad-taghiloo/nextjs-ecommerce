import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F8F3E8',
          200: '#F0E6D3',
          300: '#E5D4BA',
        },
        brown: {
          100: '#D4B59F',
          300: '#A98F6F',
          500: '#8B6F47',
          700: '#5C4033',
          900: '#3E2723',
        },
        accent: '#C9A961',
        success: '#7A9B6E',
        error: '#B85C4F',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(94, 64, 51, 0.08)',
        'soft-md': '0 4px 6px rgba(94, 64, 51, 0.1)',
        'soft-lg': '0 10px 15px rgba(94, 64, 51, 0.12)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
}

export default config
