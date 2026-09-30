/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#8cbf3a",
          "green-light": "#a5d155",
          "green-dark": "#75a832",
          "green-hover": "#94f000",
          dark: "#1a1d23",
          darker: "#0f0f0f",
          card: "#262626",
          tertiary: "#2a2d35",
          border: "#374151",
          "border-dark": "#404040",
          hover: "#333333",
          light: "#e5e7eb",
          muted: "#9ca3af",
          gray: "#9ca3af",
        },
      },
      fontFamily: {
        quicksand: ['Quicksand', 'sans-serif'],
        source: ['"Source Sans 3"', 'sans-serif'],
      },
      animation: {
        'slide-in': 'slideInFromRight 0.8s ease-out forwards',
        'slide-out': 'slideOutToRight 0.8s ease-out forwards',
        'pulse-subtle': 'pulse 2s infinite',
      },
      keyframes: {
        slideInFromRight: {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideOutToRight: {
          '0%': { opacity: '1', transform: 'translateX(0)' },
          '100%': { opacity: '0', transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
}
