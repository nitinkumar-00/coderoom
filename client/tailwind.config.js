/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        workspace: {
          bg: '#0f172a',        // slate-900
          card: '#1e293b',      // slate-800
          border: '#334155',    // slate-700
          header: '#1e293b',    // slate-800
          sidebar: '#0f172a',   // slate-900
          editor: '#0d1117'     // dark editor background
        }
      }
    },
  },
  plugins: [],
}
