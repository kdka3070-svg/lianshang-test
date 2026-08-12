/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // 品牌色：偏女生审美的桃粉系，避免刺眼
        brand: {
          50:  "#FFF5F7",
          100: "#FFE4EC",
          200: "#FFC9D8",
          300: "#FFA1BD",
          400: "#FF7AA0",
          500: "#F85F87",
          600: "#E64A6F",
          700: "#C03A5A",
          800: "#962E47",
          900: "#6B2336",
        },
        accent: {
          // 薄荷绿 / 奶黄点缀
          mint:  "#9FE2C0",
          cream: "#FFF1D6",
          lilac: "#E6D7FF",
        },
        ink: {
          900: "#1F1B23",
          700: "#3E3742",
          500: "#6B6373",
          300: "#A8A1B0",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system", "BlinkMacSystemFont", "PingFang SC",
          "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", "Arial", "sans-serif",
        ],
        display: [
          "-apple-system", "BlinkMacSystemFont", "PingFang SC", "serif",
        ],
      },
      boxShadow: {
        soft: "0 8px 24px -8px rgba(232, 95, 135, 0.25)",
        card: "0 4px 16px -4px rgba(31, 27, 35, 0.08)",
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [],
};
