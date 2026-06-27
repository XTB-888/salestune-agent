/** @type {import('tailwindcss').Config} */
export default {
  // 暗色主题基于 class 控制
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 背景色
        bg: '#0a0e1a',
        // 卡片背景
        bg2: '#111827',
        // 文字主色
        ink: '#f1f5f9',
        // 文字次色
        muted: '#94a3b8',
        // 边框
        rule: '#1e293b',
        // 主色（强调蓝）
        accent: '#3b82f6',
        // 次要色（琥珀）
        accent2: '#f59e0b',
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(0,0,0,0.3), 0 1px 3px 0 rgba(0,0,0,0.2)',
        glow: '0 0 0 1px rgba(59,130,246,0.4), 0 8px 24px -8px rgba(59,130,246,0.45)',
      },
    },
  },
  plugins: [],
}
