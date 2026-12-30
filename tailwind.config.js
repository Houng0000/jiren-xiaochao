/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F6F3',
        ink: '#2B2B28',
        sub: '#77766F',
        line: '#E8E7E1',
        alert: { fg: '#B93838', bg: '#FDF2F2' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"PingFang TC"', '"Noto Sans TC"', '"Microsoft JhengHei"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(40,40,30,0.04), 0 4px 14px rgba(40,40,30,0.05)',
      },
    },
  },
  plugins: [],
};
