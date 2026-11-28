/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { green: "#15803d", dark: "#14532d", orange: "#ea580c", sand: "#fef3c7" },
      },
    },
  },
  plugins: [],
};
