/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#0d1117',
        card: '#161b22',
        muted: '#30363d',
        primary: '#f0f6fc',
        secondary: '#8b949e',
        accent: '#1E3A8A', // Azul marinho
        'accent-hover': '#2563EB',
        'accent-dim': '#172554',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#f0f6fc',
            a: { color: '#1E3A8A' },
            h1: { color: '#f0f6fc' },
            h2: { color: '#f0f6fc' },
            h3: { color: '#f0f6fc' },
            code: { color: '#f0f6fc', backgroundColor: '#161b22' },
            pre: { backgroundColor: '#161b22' },
          },
        },
      },
    },
  },
  plugins: [],
}
