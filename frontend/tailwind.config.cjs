module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1d1c1a",
        sandstone: "#f5efe6",
        clay: "#f0dfc8",
        moss: "#2e4a3a",
        ember: "#c85b3a",
        haze: "#f7f4ef",
        border: "#e2d8cb",
      },
      boxShadow: {
        lift: "0 18px 40px -28px rgba(27, 25, 22, 0.5)",
      },
    },
    fontFamily: {
      sans: ["Space Grotesk", "system-ui", "Segoe UI", "sans-serif"],
      display: ["Space Grotesk", "system-ui", "Segoe UI", "sans-serif"],
      mono: ["IBM Plex Mono", "ui-monospace", "Consolas", "monospace"],
    },
  },
  plugins: [],
};
