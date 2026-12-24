import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-cardo)', 'Georgia', 'serif'],
        incised: ['var(--font-titling)', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#f6f7f9',
        'paper-deep': '#e8ecf2',
        ink: '#15233f',
        'ink-soft': '#45526d',
        vein: '#d2d9e4',
        jasper: '#3a5a98',
        gold: '#a8843f',
      },
    },
  },
  plugins: [],
};

export default config;
