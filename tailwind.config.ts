import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kohi: {
          bg: "#0b0d12",
          card: "#141821",
          border: "#232938",
          accent: "#c89b6e",
          accentHover: "#ddb387",
        },
      },
    },
  },
  plugins: [],
};
export default config;
