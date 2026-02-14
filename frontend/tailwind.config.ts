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
        "status-checking": "#3B82F6",
        "status-candidate": "#22C55E",
        "status-excluded": "#9CA3AF",
      },
    },
  },
  plugins: [],
};

export default config;
