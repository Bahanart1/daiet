/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "daiet-orange": "#FF6B35",
        "daiet-green": "#4CAF50",
        "daiet-dark": "#2D3748",
        "daiet-cream": "#F7F7F7",
        purple: {
          300: "#D8B4FE",
          400: "#C084FC",
          500: "#A855F7",
          600: "#9333EA",
        },
      },
    },
  },
  plugins: [],
};
