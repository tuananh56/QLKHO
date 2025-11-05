/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",       // nếu bạn dùng pages router
    "./app/**/*.{js,ts,jsx,tsx}",         // nếu bạn dùng app router
    "./components/**/*.{js,ts,jsx,tsx}",  // component chung
    "./src/**/*.{js,ts,jsx,tsx}",         // nếu mã nguồn nằm trong src/
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
