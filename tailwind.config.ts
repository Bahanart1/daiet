import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'daiet-dark': '#333333',
        'daiet-orange': '#F4A261',
        'daiet-green': '#A8D5BA',
        'daiet-cream': '#FAF4EF',
        'daiet-light': '#8E9BAE',
      },
    },
  },
  plugins: [],
}

export default config 