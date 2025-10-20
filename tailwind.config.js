// Tailwind CSS configuration for styling
/** @type {import('tailwindcss').Config} */
export default {
  // Specify which files to scan for Tailwind classes
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Custom color palette for the UK investment theme
      colors: {
        'uk-blue': '#012169',
        'uk-red': '#C8102E',
      }
    },
  },
  plugins: [],
}
